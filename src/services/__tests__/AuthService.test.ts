import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AuthService } from '../AuthService';
import { apiClient, tokenManager } from '../../lib/axios';
import type { LoginRequest, RegisterRequest, User } from '../../types';

// Mock the axios client
vi.mock('../../lib/axios', () => ({
  apiClient: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
  },
  tokenManager: {
    getToken: vi.fn(),
    setToken: vi.fn(),
    getRefreshToken: vi.fn(),
    setRefreshToken: vi.fn(),
    clearTokens: vi.fn(),
    isTokenExpired: vi.fn(),
  },
}));

describe('AuthService', () => {
  let authService: AuthService;
  const mockUser: User = {
    id: 'user-1',
    username: 'testuser',
    email: 'test@example.com',
    gender: 'MALE',
    phone: '13800138000',
    register_time: new Date(),
    total_points: 100,
    level: 'BRONZE',
    role: 'MEMBER',
  };

  const mockToken = 'mock.jwt.token';
  const mockRefreshToken = 'mock.refresh.token';

  beforeEach(() => {
    authService = new AuthService();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('login', () => {
    it('should login successfully and store tokens', async () => {
      const loginData: LoginRequest = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockResponse = {
        user: mockUser,
        token: mockToken,
        refreshToken: mockRefreshToken,
        expiresIn: 3600,
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await authService.login(loginData);

      expect(apiClient.post).toHaveBeenCalledWith('/auth/login', loginData);
      expect(tokenManager.setToken).toHaveBeenCalledWith(mockToken);
      expect(tokenManager.setRefreshToken).toHaveBeenCalledWith(
        mockRefreshToken
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle login failure', async () => {
      const loginData: LoginRequest = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const mockError = new Error('Invalid credentials');
      vi.mocked(apiClient.post).mockRejectedValue(mockError);

      await expect(authService.login(loginData)).rejects.toThrow(
        'Invalid credentials'
      );
      expect(tokenManager.setToken).not.toHaveBeenCalled();
      expect(tokenManager.setRefreshToken).not.toHaveBeenCalled();
    });
  });

  describe('register', () => {
    it('should register successfully and store tokens', async () => {
      const registerData: RegisterRequest = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123',
        gender: 'MALE',
        phone: '13800138000',
      };

      const mockResponse = {
        user: mockUser,
        token: mockToken,
        refreshToken: mockRefreshToken,
        expiresIn: 3600,
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await authService.register(registerData);

      expect(apiClient.post).toHaveBeenCalledWith(
        '/auth/register',
        registerData
      );
      expect(tokenManager.setToken).toHaveBeenCalledWith(mockToken);
      expect(tokenManager.setRefreshToken).toHaveBeenCalledWith(
        mockRefreshToken
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle registration failure', async () => {
      const registerData: RegisterRequest = {
        username: 'testuser',
        email: 'invalid-email',
        password: 'password123',
        confirmPassword: 'password123',
        gender: 'MALE',
        phone: '13800138000',
      };

      const mockError = new Error('Invalid email format');
      vi.mocked(apiClient.post).mockRejectedValue(mockError);

      await expect(authService.register(registerData)).rejects.toThrow(
        'Invalid email format'
      );
      expect(tokenManager.setToken).not.toHaveBeenCalled();
      expect(tokenManager.setRefreshToken).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should logout successfully with refresh token', async () => {
      vi.mocked(tokenManager.getRefreshToken).mockReturnValue(mockRefreshToken);
      vi.mocked(apiClient.post).mockResolvedValue({});

      await authService.logout();

      expect(apiClient.post).toHaveBeenCalledWith('/auth/logout', {
        refreshToken: mockRefreshToken,
      });
      expect(tokenManager.clearTokens).toHaveBeenCalled();
    });

    it('should logout successfully without refresh token', async () => {
      vi.mocked(tokenManager.getRefreshToken).mockReturnValue(null);

      await authService.logout();

      expect(apiClient.post).not.toHaveBeenCalled();
      expect(tokenManager.clearTokens).toHaveBeenCalled();
    });

    it('should clear tokens even if logout request fails', async () => {
      vi.mocked(tokenManager.getRefreshToken).mockReturnValue(mockRefreshToken);
      vi.mocked(apiClient.post).mockRejectedValue(new Error('Network error'));

      await authService.logout();

      expect(tokenManager.clearTokens).toHaveBeenCalled();
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user when token is valid', async () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(false);
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockUser });

      const result = await authService.getCurrentUser();

      expect(apiClient.get).toHaveBeenCalledWith('/auth/me');
      expect(result).toEqual(mockUser);
    });

    it('should return null when no token exists', async () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(null);

      const result = await authService.getCurrentUser();

      expect(apiClient.get).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should return null when token is expired', async () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(true);

      const result = await authService.getCurrentUser();

      expect(apiClient.get).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should clear tokens and return null on API error', async () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(false);
      vi.mocked(apiClient.get).mockRejectedValue(new Error('Unauthorized'));

      const result = await authService.getCurrentUser();

      expect(tokenManager.clearTokens).toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const refreshTokenData = { refreshToken: mockRefreshToken };
      const mockResponse = {
        token: 'new.jwt.token',
        refreshToken: 'new.refresh.token',
        expiresIn: 3600,
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await authService.refreshToken(refreshTokenData);

      expect(apiClient.post).toHaveBeenCalledWith(
        '/auth/refresh',
        refreshTokenData
      );
      expect(tokenManager.setToken).toHaveBeenCalledWith('new.jwt.token');
      expect(tokenManager.setRefreshToken).toHaveBeenCalledWith(
        'new.refresh.token'
      );
      expect(result).toEqual(mockResponse);
    });

    it('should clear tokens on refresh failure', async () => {
      const refreshTokenData = { refreshToken: mockRefreshToken };
      const mockError = new Error('Invalid refresh token');
      vi.mocked(apiClient.post).mockRejectedValue(mockError);

      await expect(authService.refreshToken(refreshTokenData)).rejects.toThrow(
        'Invalid refresh token'
      );
      expect(tokenManager.clearTokens).toHaveBeenCalled();
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const passwordData = {
        currentPassword: 'oldpassword',
        newPassword: 'newpassword',
        confirmPassword: 'newpassword',
      };

      vi.mocked(apiClient.put).mockResolvedValue({});

      await authService.changePassword(passwordData);

      expect(apiClient.put).toHaveBeenCalledWith(
        '/auth/change-password',
        passwordData
      );
    });

    it('should handle password change failure', async () => {
      const passwordData = {
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword',
        confirmPassword: 'newpassword',
      };

      const mockError = new Error('Current password is incorrect');
      vi.mocked(apiClient.put).mockRejectedValue(mockError);

      await expect(authService.changePassword(passwordData)).rejects.toThrow(
        'Current password is incorrect'
      );
    });
  });

  describe('requestPasswordReset', () => {
    it('should request password reset successfully', async () => {
      const email = 'test@example.com';
      vi.mocked(apiClient.post).mockResolvedValue({});

      await authService.requestPasswordReset(email);

      expect(apiClient.post).toHaveBeenCalledWith('/auth/forgot-password', {
        email,
      });
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      const token = 'reset-token';
      const newPassword = 'newpassword';
      vi.mocked(apiClient.post).mockResolvedValue({});

      await authService.resetPassword(token, newPassword);

      expect(apiClient.post).toHaveBeenCalledWith('/auth/reset-password', {
        token,
        password: newPassword,
      });
    });
  });

  describe('verifyEmail', () => {
    it('should verify email successfully', async () => {
      const token = 'verification-token';
      vi.mocked(apiClient.post).mockResolvedValue({});

      await authService.verifyEmail(token);

      expect(apiClient.post).toHaveBeenCalledWith('/auth/verify-email', {
        token,
      });
    });
  });

  describe('resendEmailVerification', () => {
    it('should resend email verification successfully', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await authService.resendEmailVerification();

      expect(apiClient.post).toHaveBeenCalledWith('/auth/resend-verification');
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists and is not expired', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(false);

      const result = authService.isAuthenticated();

      expect(result).toBe(true);
    });

    it('should return false when no token exists', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(null);

      const result = authService.isAuthenticated();

      expect(result).toBe(false);
    });

    it('should return false when token is expired', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(true);

      const result = authService.isAuthenticated();

      expect(result).toBe(false);
    });
  });

  describe('getToken', () => {
    it('should return token when valid', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(false);

      const result = authService.getToken();

      expect(result).toBe(mockToken);
    });

    it('should return null when token is expired', () => {
      vi.mocked(tokenManager.getToken).mockReturnValue(mockToken);
      vi.mocked(tokenManager.isTokenExpired).mockReturnValue(true);

      const result = authService.getToken();

      expect(result).toBeNull();
    });
  });

  describe('hasRole', () => {
    it('should return true when user has the specified role', async () => {
      vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockUser);

      const result = await authService.hasRole('MEMBER');

      expect(result).toBe(true);
    });

    it('should return false when user does not have the specified role', async () => {
      vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockUser);

      const result = await authService.hasRole('ADMIN');

      expect(result).toBe(false);
    });

    it('should return false when getCurrentUser fails', async () => {
      vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
        new Error('Unauthorized')
      );

      const result = await authService.hasRole('MEMBER');

      expect(result).toBe(false);
    });
  });

  describe('isAdmin', () => {
    it('should return true when user is admin', async () => {
      const adminUser = { ...mockUser, role: 'ADMIN' as const };
      vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(adminUser);

      const result = await authService.isAdmin();

      expect(result).toBe(true);
    });

    it('should return false when user is not admin', async () => {
      vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockUser);

      const result = await authService.isAdmin();

      expect(result).toBe(false);
    });
  });

  describe('isMember', () => {
    it('should return true when user is member', async () => {
      vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockUser);

      const result = await authService.isMember();

      expect(result).toBe(true);
    });

    it('should return false when user is not member', async () => {
      const adminUser = { ...mockUser, role: 'ADMIN' as const };
      vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(adminUser);

      const result = await authService.isMember();

      expect(result).toBe(false);
    });
  });
});
