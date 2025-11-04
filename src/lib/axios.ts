import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { setupAuthInterceptors } from '../interceptors/authInterceptor';

// Create Axios instance with base configuration
const createApiClient = (): AxiosInstance => {
  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  
  const instance = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Setup authentication interceptors
  setupAuthInterceptors(instance);

  return instance;
};

// Create the main API client instance
export const apiClient = createApiClient();

// Token management utilities
export const tokenManager = {
  getToken: (): string | null => {
    return localStorage.getItem('auth_token');
  },
  
  setToken: (token: string): void => {
    localStorage.setItem('auth_token', token);
  },
  
  getRefreshToken: (): string | null => {
    return localStorage.getItem('refresh_token');
  },
  
  setRefreshToken: (token: string): void => {
    localStorage.setItem('refresh_token', token);
  },
  
  clearTokens: (): void => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
  },
  
  isTokenExpired: (token: string): boolean => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return true;
      
      const payloadPart = parts[1];
      if (!payloadPart) return true;
      
      const payload = JSON.parse(atob(payloadPart));
      const currentTime = Date.now() / 1000;
      // If exp is not present, consider token expired
      return !payload.exp || payload.exp < currentTime;
    } catch {
      return true;
    }
  }
};

// Interceptors are now configured in setupAuthInterceptors function

// Utility function to create API requests with proper typing
export const createApiRequest = <T = any>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  data?: any,
  config?: AxiosRequestConfig
) => {
  return apiClient.request<T>({
    method,
    url,
    data,
    ...config,
  });
};

export default apiClient;