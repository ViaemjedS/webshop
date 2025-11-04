import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    metadata?: {
      startTime: Date;
      requestId: string;
    };
    _retry?: boolean;
  }

  export interface InternalAxiosRequestConfig {
    metadata?: {
      startTime: Date;
      requestId: string;
    };
    _retry?: boolean;
  }
}

// 扩展Error类型以支持自定义属性
declare global {
  interface Error {
    status?: number;
    response?: any;
  }
}