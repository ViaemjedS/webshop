// Export all services
export { AuthService, authService } from './AuthService';

// Re-export commonly used types
export type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  UpdateUserPasswordRequest,
} from '../types/api';

export type { User } from '../types/database';