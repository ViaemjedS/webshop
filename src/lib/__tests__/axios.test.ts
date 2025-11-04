import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock the interceptor setup before importing axios
vi.mock('../../interceptors/authInterceptor', () => ({
  setupAuthInterceptors: vi.fn(),
}));

import { apiClient, tokenManager, createApiRequest } from '../axios';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('axios configuration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('apiClient', () => {
    it('should be configured with correct base URL and timeout', () => {
      expect(apiClient.defaults.baseURL).toBeDefined();
      expect(apiClient.defaults.timeout).toBe(10000);
      expect(apiClient.defaults.headers['Content-Type']).toBe('application/json');
    });
  });

  describe('tokenManager', () => {
    const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjk5OTk5OTk5OTl9.Lp-38RKzJl_TP0oFnQVb7Uu6HgLIvW8VAgn7F4w2Oy8';
    const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjJ9.invalid';
    const invalidToken = 'invalid.token.format';

    describe('getToken', () => {
      it('should get token from localStorage', () => {
        localStorageMock.getItem.mockReturnValue(mockToken);

        const result = tokenManager.getToken();

        expect(localStorageMock.getItem).toHaveBeenCalledWith('auth_token');
        expect(result).toBe(mockToken);
      });

      it('should return null when no token exists', () => {
        localStorageMock.getItem.mockReturnValue(null);

        const result = tokenManager.getToken();

        expect(result).toBeNull();
      });
    });

    describe('setToken', () => {
      it('should set token in localStorage', () => {
        tokenManager.setToken(mockToken);

        expect(localStorageMock.setItem).toHaveBeenCalledWith('auth_token', mockToken);
      });
    });

    describe('getRefreshToken', () => {
      it('should get refresh token from localStorage', () => {
        const refreshToken = 'refresh.token.value';
        localStorageMock.getItem.mockReturnValue(refreshToken);

        const result = tokenManager.getRefreshToken();

        expect(localStorageMock.getItem).toHaveBeenCalledWith('refresh_token');
        expect(result).toBe(refreshToken);
      });
    });

    describe('setRefreshToken', () => {
      it('should set refresh token in localStorage', () => {
        const refreshToken = 'refresh.token.value';
        tokenManager.setRefreshToken(refreshToken);

        expect(localStorageMock.setItem).toHaveBeenCalledWith('refresh_token', refreshToken);
      });
    });

    describe('clearTokens', () => {
      it('should remove both tokens from localStorage', () => {
        tokenManager.clearTokens();

        expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth_token');
        expect(localStorageMock.removeItem).toHaveBeenCalledWith('refresh_token');
      });
    });

    describe('isTokenExpired', () => {
      it('should return false for valid non-expired token', () => {
        const result = tokenManager.isTokenExpired(mockToken);
        expect(result).toBe(false);
      });

      it('should return true for expired token', () => {
        const result = tokenManager.isTokenExpired(expiredToken);
        expect(result).toBe(true);
      });

      it('should return true for invalid token format', () => {
        const result = tokenManager.isTokenExpired(invalidToken);
        expect(result).toBe(true);
      });

      it('should return true for token with missing parts', () => {
        const result = tokenManager.isTokenExpired('invalid.token');
        expect(result).toBe(true);
      });

      it('should return true for token with invalid base64 payload', () => {
        const invalidBase64Token = 'header.invalid-base64.signature';
        const result = tokenManager.isTokenExpired(invalidBase64Token);
        expect(result).toBe(true);
      });

      it('should return true for token without exp claim', () => {
        // Token without exp claim
        const noExpToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
        const result = tokenManager.isTokenExpired(noExpToken);
        expect(result).toBe(true);
      });

      it('should handle malformed JSON in token payload', () => {
        // Create a token with malformed JSON payload
        const malformedPayload = btoa('{"invalid": json}');
        const malformedToken = `header.${malformedPayload}.signature`;
        const result = tokenManager.isTokenExpired(malformedToken);
        expect(result).toBe(true);
      });
    });
  });

  describe('createApiRequest', () => {
    it('should create GET request with correct parameters', async () => {
      const mockResponse = { data: { success: true, data: 'test' } };
      vi.spyOn(apiClient, 'request').mockResolvedValue(mockResponse);

      const result = await createApiRequest('GET', '/test');

      expect(apiClient.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/test',
        data: undefined,
      });
      expect(result).toEqual(mockResponse);
    });

    it('should create POST request with data', async () => {
      const mockResponse = { data: { success: true, data: 'created' } };
      const postData = { name: 'test' };
      vi.spyOn(apiClient, 'request').mockResolvedValue(mockResponse);

      const result = await createApiRequest('POST', '/test', postData);

      expect(apiClient.request).toHaveBeenCalledWith({
        method: 'POST',
        url: '/test',
        data: postData,
      });
      expect(result).toEqual(mockResponse);
    });

    it('should create request with custom config', async () => {
      const mockResponse = { data: { success: true, data: 'test' } };
      const customConfig = { timeout: 5000, headers: { 'X-Custom': 'value' } };
      vi.spyOn(apiClient, 'request').mockResolvedValue(mockResponse);

      const result = await createApiRequest('PUT', '/test', null, customConfig);

      expect(apiClient.request).toHaveBeenCalledWith({
        method: 'PUT',
        url: '/test',
        data: null,
        timeout: 5000,
        headers: { 'X-Custom': 'value' },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should handle request errors', async () => {
      const mockError = new Error('Request failed');
      vi.spyOn(apiClient, 'request').mockRejectedValue(mockError);

      await expect(createApiRequest('DELETE', '/test')).rejects.toThrow('Request failed');
    });
  });
});