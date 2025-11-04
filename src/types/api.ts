import type { 
  User, 
  Gender, 
  PaymentMethod, 
  ShippingMethod, 
  OrderStatus 
} from './database';

// Base API response structure
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

// Paginated API response
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  message?: string;
}

// Authentication API types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: Gender;
  phone: string;
}

export interface RegisterResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
  message?: string;
  requiresEmailConfirmation?: boolean;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
  expiresIn: number;
}

// User API types
export interface UpdateUserRequest {
  username?: string;
  email?: string;
  gender?: Gender;
  phone?: string;
}

export interface UpdateUserPasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateUserPointsRequest {
  points: number;
  reason: string;
}

// Product API types
export interface CreateProductRequest {
  name: string;
  quantity: number;
  price: number;
  category: string;
  description: string;
  is_recommended?: boolean;
  points_reward?: number;
  image_url?: string;
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {}

export interface ProductSearchRequest {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  isRecommended?: boolean;
  sortBy?: 'name' | 'price' | 'created_at' | 'quantity';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// Order API types
export interface CreateOrderRequest {
  items: Array<{
    product_id: string;
    quantity: number;
  }>;
  delivery_address: string;
  payment_method: PaymentMethod;
  contact_info: string;
  shipping_method: ShippingMethod;
  notes?: string;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  notes?: string;
}

export interface OrderSearchRequest {
  status?: OrderStatus;
  startDate?: string;
  endDate?: string;
  userId?: string;
  search?: string;
  sortBy?: 'order_date' | 'total_amount' | 'status';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// Message API types
export interface CreateMessageRequest {
  content: string;
}

export interface UpdateMessageRequest {
  content?: string;
  is_visible?: boolean;
}

export interface MessageSearchRequest {
  userId?: string;
  isVisible?: boolean;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'created_at' | 'username';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// File upload API types
export interface FileUploadRequest {
  file: File;
  folder?: string;
}

export interface FileUploadResponse {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

// Batch operation types
export interface BatchDeleteRequest {
  ids: string[];
}

export interface BatchUpdateRequest<T> {
  ids: string[];
  updates: Partial<T>;
}

// Error response types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  field?: string;
}

export interface ValidationError extends ApiError {
  field: string;
  value: any;
}

// Statistics API types
export interface StatsRequest {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'week' | 'month' | 'year';
}

// Export API types
export interface ExportRequest {
  format: 'csv' | 'xlsx' | 'json';
  filters?: Record<string, any>;
  fields?: string[];
}

export interface ExportResponse {
  downloadUrl: string;
  filename: string;
  expiresAt: string;
}