import type { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { tokenManager } from '../lib/axios';
import type { ApiResponse } from '../types/api';

/**
 * Request interceptor for adding authentication headers
 */
export const authRequestInterceptor = (config: AxiosRequestConfig) => {
  const token = tokenManager.getToken();
  
  if (token && !tokenManager.isTokenExpired(token)) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  
  // Add request timestamp for performance monitoring
  config.metadata = { 
    startTime: new Date(),
    requestId: Math.random().toString(36).substr(2, 9)
  };
  
  // Log request in development
  if (import.meta.env.DEV) {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
      requestId: config.metadata.requestId,
      data: config.data,
      params: config.params,
    });
  }
  
  return config;
};

/**
 * Request error interceptor
 */
export const authRequestErrorInterceptor = (error: AxiosError) => {
  console.error('Request interceptor error:', error);
  return Promise.reject(error);
};

/**
 * Response success interceptor
 */
export const authResponseInterceptor = (response: AxiosResponse<ApiResponse>) => {
  // Log response time in development
  if (import.meta.env.DEV) {
    const endTime = new Date();
    const startTime = response.config.metadata?.startTime;
    const requestId = response.config.metadata?.requestId;
    
    if (startTime) {
      const duration = endTime.getTime() - startTime.getTime();
      console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
        requestId,
        status: response.status,
        duration: `${duration}ms`,
        success: response.data.success,
      });
    }
  }
  
  // Return the data directly if it's a successful response
  if (response.data && response.data.success) {
    return response.data.data;
  }
  
  // Handle API-level errors
  const errorMessage = response.data?.message || 'API request failed';
  throw new Error(errorMessage);
};

/**
 * Response error interceptor with token refresh logic
 */
export const authResponseErrorInterceptor = async (error: AxiosError) => {
  const originalRequest = error.config;
  
  // Handle 401 Unauthorized errors with token refresh
  if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
    originalRequest._retry = true;
    
    const refreshToken = tokenManager.getRefreshToken();
    
    if (refreshToken) {
      try {
        // Import axios here to avoid circular dependency
        const { default: axios } = await import('axios');
        
        // Attempt to refresh the token
        const response = await axios.post(`${originalRequest.baseURL}/auth/refresh`, {
          refreshToken
        });
        
        const { token, refreshToken: newRefreshToken } = response.data.data;
        
        // Update stored tokens
        tokenManager.setToken(token);
        if (newRefreshToken) {
          tokenManager.setRefreshToken(newRefreshToken);
        }
        
        // Retry the original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
        }
        
        // Import apiClient here to avoid circular dependency
        const { apiClient } = await import('../lib/axios');
        return apiClient(originalRequest as any);
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        console.error('Token refresh failed:', refreshError);
        tokenManager.clearTokens();
        
        // Only redirect if we're not already on the login page
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        
        return Promise.reject(refreshError);
      }
    } else {
      // No refresh token available, clear tokens and redirect to login
      tokenManager.clearTokens();
      
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      
      return Promise.reject(error);
    }
  }
  
  // Handle network errors
  if (!error.response) {
    console.error('Network error:', error.message);
    const networkError = new Error('网络连接失败，请检查网络设置');
    networkError.name = 'NetworkError';
    throw networkError;
  }
  
  // Handle different HTTP status codes
  const { status, data } = error.response;
  let errorMessage = '请求失败，请稍后重试';
  let errorCode = 'UNKNOWN_ERROR';
  
  switch (status) {
    case 400:
      errorMessage = (data as any)?.message || '请求参数错误';
      errorCode = 'BAD_REQUEST';
      break;
    case 401:
      errorMessage = '登录已过期，请重新登录';
      errorCode = 'UNAUTHORIZED';
      break;
    case 403:
      errorMessage = '没有权限执行此操作';
      errorCode = 'FORBIDDEN';
      break;
    case 404:
      errorMessage = '请求的资源不存在';
      errorCode = 'NOT_FOUND';
      break;
    case 409:
      errorMessage = (data as any)?.message || '数据冲突，请刷新后重试';
      errorCode = 'CONFLICT';
      break;
    case 422:
      errorMessage = (data as any)?.message || '数据验证失败';
      errorCode = 'VALIDATION_ERROR';
      break;
    case 429:
      errorMessage = '请求过于频繁，请稍后重试';
      errorCode = 'RATE_LIMIT';
      break;
    case 500:
      errorMessage = '服务器内部错误';
      errorCode = 'INTERNAL_SERVER_ERROR';
      break;
    case 502:
      errorMessage = '服务器网关错误';
      errorCode = 'BAD_GATEWAY';
      break;
    case 503:
      errorMessage = '服务暂时不可用';
      errorCode = 'SERVICE_UNAVAILABLE';
      break;
    default:
      errorMessage = (data as any)?.message || `请求失败 (${status})`;
      errorCode = `HTTP_${status}`;
  }
  
  // Log error details in development
  if (import.meta.env.DEV) {
    console.error('[API Error]', {
      status,
      code: errorCode,
      message: errorMessage,
      url: error.config?.url,
      method: error.config?.method,
      requestId: error.config?.metadata?.requestId,
      data: error.config?.data,
      response: data,
    });
  }
  
  // Create enhanced error object
  const enhancedError = new Error(errorMessage) as Error & {
    name: string;
    status: number;
    response: any;
  };
  enhancedError.name = errorCode;
  enhancedError.status = status;
  enhancedError.response = error.response;
  
  throw enhancedError;
};

/**
 * Setup all authentication interceptors
 */
export const setupAuthInterceptors = (axiosInstance: any) => {
  // Request interceptors
  axiosInstance.interceptors.request.use(
    authRequestInterceptor,
    authRequestErrorInterceptor
  );
  
  // Response interceptors
  axiosInstance.interceptors.response.use(
    authResponseInterceptor,
    authResponseErrorInterceptor
  );
};

export default {
  setupAuthInterceptors,
  authRequestInterceptor,
  authRequestErrorInterceptor,
  authResponseInterceptor,
  authResponseErrorInterceptor,
};