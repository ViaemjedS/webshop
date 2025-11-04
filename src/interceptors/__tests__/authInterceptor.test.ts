import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import {
  authRequestInterceptor,
  authRequestErrorInterceptor,
  authResponseInterceptor,
  authResponseErrorInterceptor,
  setupAuthInterceptors,
} from '../authInterceptor';
import { tokenManager } from '../../lib/axios';
import type { ApiResponse } from '../../types/api';

// Mock the token manager
vi.mock('../../lib/axios', () => ({
  tokenManager: {
    getToken: vi.fn(),
    setToken: vi.fn(),
    getRefreshToken: vi.fn(),
    setRefreshToken: vi.fn(),
    clearTokens: vi.fn(),
    isTokenExpired: vi.fn(),
  },
}));

// Mock window.location
const mockLocation = {
  pathname: '/dashboard',
  href: '/dashboard',
};
Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

describe('authInterceptor', () => {
  const mockToken = 'mock.jwt.token';
  const mockRefreshToken = 'mock.refresh.token';

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset location
    mockLocation.pathname = '/dashboard';
    mockLocation.href = '/dashboard';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('authRequestInterceptor', () => {
    it('should add authorization header when valid token exists', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(false);

      const config: AxiosRequestConfig = {
        url: '/api/test',
        method: 'GET',
        headers: {},
      };

      const result = authRequestInterceptor(config);

      expect(result.headers?.Authorization).toBe(`Bearer ${mockToken}`);
      expect(result.metadata).toBeDefined();
      expect(result.metadata?.startTime).toBeInstanceOf(Date);
      expect(result.metadata?.requestId).toBeDefined();
    });

    it('should not add authorization header when no token exists', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(null);

      const config: AxiosRequestConfig = {
        url: '/api/test',
        method: 'GET',
        headers: {},
      };

      const result = authRequestInterceptor(config);

      expect(result.headers?.Authorization).toBeUndefined();
      expect(result.metadata).toBeDefined();
    });

    it('should not add authorization header when token is expired', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(true);

      const config: AxiosRequestConfig = {
        url: '/api/test',
        method: 'GET',
        headers: {},
      };

      const result = authRequestInterceptor(config);

      expect(result.headers?.Authorization).toBeUndefined();
    });

    it('should preserve existing headers', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(false);

      const config: AxiosRequestConfig = {
        url: '/api/test',
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Custom-Header': 'custom-value',
        },
      };

      const result = authRequestInterceptor(config);

      expect(result.headers?.Authorization).toBe(`Bearer ${mockToken}`);
      expect(result.headers?.['Content-Type']).toBe('application/json');
      expect(result.headers?.['X-Custom-Header']).toBe('custom-value');
    });
  });

  describe('authRequestErrorInterceptor', () => {
    it('should reject with the same error', async () => {
      const mockError = new Error('Request failed') as AxiosError;

      await expect(authRequestErrorInterceptor(mockError)).rejects.toThrow(
        'Request failed'
      );
    });
  });

  describe('authResponseInterceptor', () => {
    it('should return data when response is successful', () => {
      const mockData = { id: 1, name: 'Test' };
      const mockResponse: AxiosResponse<ApiResponse> = {
        data: {
          success: true,
          data: mockData,
          timestamp: new Date().toISOString(),
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          metadata: {
            startTime: new Date(),
            requestId: 'test-request-id',
          },
        } as any,
      };

      const result = authResponseInterceptor(mockResponse);

      expect(result).toEqual(mockData);
    });

    it('should throw error when API response indicates failure', () => {
      const mockResponse: AxiosResponse<ApiResponse> = {
        data: {
          success: false,
          message: 'API operation failed',
          timestamp: new Date().toISOString(),
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      expect(() => authResponseInterceptor(mockResponse)).toThrow(
        'API operation failed'
      );
    });

    it('should throw default error message when no message provided', () => {
      const mockResponse: AxiosResponse<ApiResponse> = {
        data: {
          success: false,
          timestamp: new Date().toISOString(),
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      expect(() => authResponseInterceptor(mockResponse)).toThrow(
        'API request failed'
      );
    });
  });

  describe('authResponseErrorInterceptor', () => {
    it('should handle 401 error with successful token refresh', async () => {
      const originalRequest: InternalAxiosRequestConfig = {
        url: '/api/test',
        method: 'GET',
        baseURL: 'http://localhost:3000/api',
        headers: {},
      } as InternalAxiosRequestConfig;

      const mockError: AxiosError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' },
          statusText: 'Unauthorized',
          headers: {},
          config: originalRequest,
        },
        config: originalRequest,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Request failed with status code 401',
      };

      vi.mocked(tokenManager.getRefreshToken).mockReturnValue(mockRefreshToken);

      // Mock axios.post for token refresh
      const mockAxios = {
        post: vi.fn().mockResolvedValue({
          data: {
            data: {
              token: 'new.jwt.token',
              refreshToken: 'new.refresh.token',
            },
          },
        }),
      };

      // Mock dynamic import
      vi.doMock('axios', () => ({
        default: mockAxios,
      }));

      // Mock apiClient import
      const mockApiClient = vi.fn().mockResolvedValue({ data: 'success' });
      vi.doMock('../../lib/axios', () => ({
        apiClient: mockApiClient,
        tokenManager: {
          getToken: vi.fn(),
          setToken: vi.fn(),
          getRefreshToken: vi.fn().mockReturnValue(mockRefreshToken),
          setRefreshToken: vi.fn(),
          clearTokens: vi.fn(),
          isTokenExpired: vi.fn(),
        },
      }));

      await authResponseErrorInterceptor(mockError);

      expect(tokenManager.setToken).toHaveBeenCalledWith('new.jwt.token');
      expect(tokenManager.setRefreshToken).toHaveBeenCalledWith(
        'new.refresh.token'
      );
    });

    it('should clear tokens and redirect on 401 without refresh token', async () => {
      const originalRequest: InternalAxiosRequestConfig = {
        url: '/api/test',
        method: 'GET',
        headers: {},
      } as InternalAxiosRequestConfig;

      const mockError: AxiosError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' },
          statusText: 'Unauthorized',
          headers: {},
          config: originalRequest,
        },
        config: originalRequest,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Request failed with status code 401',
      };

      vi.mocked(tokenManager.getRefreshToken).mockReturnValue(null);

      await expect(authResponseErrorInterceptor(mockError)).rejects.toThrow();

      expect(tokenManager.clearTokens).toHaveBeenCalled();
      expect(mockLocation.href).toBe('/login');
    });

    it('should handle network errors', async () => {
      const mockError: AxiosError = {
        response: undefined,
        config: { headers: {} } as InternalAxiosRequestConfig,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Network Error',
      };

      await expect(authResponseErrorInterceptor(mockError)).rejects.toThrow(
        '网络连接失败，请检查网络设置'
      );
    });

    it('should handle 400 Bad Request error', async () => {
      const mockError: AxiosError = {
        response: {
          status: 400,
          data: { message: 'Invalid request parameters' },
          statusText: 'Bad Request',
          headers: {},
          config: { headers: {} } as InternalAxiosRequestConfig,
        },
        config: { headers: {} } as InternalAxiosRequestConfig,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Request failed with status code 400',
      };

      await expect(authResponseErrorInterceptor(mockError)).rejects.toThrow(
        'Invalid request parameters'
      );
    });

    it('should handle 403 Forbidden error', async () => {
      const mockError: AxiosError = {
        response: {
          status: 403,
          data: {},
          statusText: 'Forbidden',
          headers: {},
          config: { headers: {} } as InternalAxiosRequestConfig,
        },
        config: { headers: {} } as InternalAxiosRequestConfig,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Request failed with status code 403',
      };

      await expect(authResponseErrorInterceptor(mockError)).rejects.toThrow(
        '没有权限执行此操作'
      );
    });

    it('should handle 404 Not Found error', async () => {
      const mockError: AxiosError = {
        response: {
          status: 404,
          data: {},
          statusText: 'Not Found',
          headers: {},
          config: { headers: {} } as InternalAxiosRequestConfig,
        },
        config: { headers: {} } as InternalAxiosRequestConfig,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Request failed with status code 404',
      };

      await expect(authResponseErrorInterceptor(mockError)).rejects.toThrow(
        '请求的资源不存在'
      );
    });

    it('should handle 500 Internal Server Error', async () => {
      const mockError: AxiosError = {
        response: {
          status: 500,
          data: {},
          statusText: 'Internal Server Error',
          headers: {},
          config: { headers: {} } as InternalAxiosRequestConfig,
        },
        config: { headers: {} } as InternalAxiosRequestConfig,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Request failed with status code 500',
      };

      await expect(authResponseErrorInterceptor(mockError)).rejects.toThrow(
        '服务器内部错误'
      );
    });

    it('should not redirect to login when already on login page', async () => {
      // Set up the mock to simulate being on login page
      mockLocation.pathname = '/login';
      mockLocation.href = '/login';

      const mockError: AxiosError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' },
          statusText: 'Unauthorized',
          headers: {},
          config: { headers: {} } as InternalAxiosRequestConfig,
        },
        config: { headers: {} } as InternalAxiosRequestConfig,
        isAxiosError: true,
        toJSON: () => ({}),
        name: 'AxiosError',
        message: 'Request failed with status code 401',
      };

      vi.mocked(tokenManager.getRefreshToken).mockReturnValue(null);

      await expect(authResponseErrorInterceptor(mockError)).rejects.toThrow();

      expect(tokenManager.clearTokens).toHaveBeenCalled();
      // The href should remain '/login' since we're already on the login page
      expect(mockLocation.href).toBe('/login');
    });
  });

  describe('setupAuthInterceptors', () => {
    it('should setup request and response interceptors', () => {
      const mockAxiosInstance = {
        interceptors: {
          request: {
            use: vi.fn(),
          },
          response: {
            use: vi.fn(),
          },
        },
      };

      setupAuthInterceptors(mockAxiosInstance);

      expect(mockAxiosInstance.interceptors.request.use).toHaveBeenCalledWith(
        authRequestInterceptor,
        authRequestErrorInterceptor
      );
      expect(mockAxiosInstance.interceptors.response.use).toHaveBeenCalledWith(
        authResponseInterceptor,
        authResponseErrorInterceptor
      );
    });
  });
});
