import { createClient } from '@supabase/supabase-js';

// 获取环境变量中的Supabase配置
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// 创建主要的Supabase客户端，确保API密钥正确传递
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    headers: {
      'apikey': supabaseAnonKey,
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  }
});

// 创建专用的只读客户端，确保API密钥正确传递
const readOnlySupabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
  },
  global: {
    headers: {
      'apikey': supabaseAnonKey,
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  }
});
import { tokenManager } from '../lib/axios';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  UpdateUserPasswordRequest,
} from '../types/api';
import type { User } from '../types/database';

/**
 * Authentication service class
 * Handles user authentication, registration, and session management
 */
export class AuthService {
  /**
   * User login
   * @param credentials - Login credentials (email and password)
   * @returns Promise with user data and authentication tokens
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      // Use Supabase auth for login
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.user || !data.session) {
        throw new Error('登录失败：未获取到用户信息');
      }

      // Try to get user profile from database, but don't fail if it doesn't exist
      let userProfile = null;
      try {
        // 使用专用的只读客户端查询用户资料
        const { data: profile, error: profileError } = await readOnlySupabase
          .from('users')
          .select('*')
          .eq('id', data.user.id)
          .single();
        
        // 静默处理错误，不输出日志
        if (!profileError) {
          userProfile = profile;
        }
      } catch (profileError) {
        // 静默捕获异常，继续使用临时资料
      }

      // If no profile exists, create a default one from auth data
      if (!userProfile) {
        const userMetadata = data.user.user_metadata || {};
        userProfile = {
          id: data.user.id,
          email: data.user.email!,
          username: userMetadata.username || data.user.email!.split('@')[0],
          gender: (userMetadata.gender as 'MALE' | 'FEMALE' | 'OTHER') || 'OTHER',
          phone: userMetadata.phone || '',
          register_time: userMetadata.registration_time || new Date().toISOString(),
          total_points: 0,
          level: 'BRONZE' as const,
          role: 'MEMBER' as const,
        };

        // Try to create profile in database, but don't fail if it doesn't work
        try {
          // 静默尝试创建用户资料，不输出错误日志
          const { data: createdProfile } = await readOnlySupabase
            .from('users')
            .insert([userProfile])
            .select()
            .single();
          if (createdProfile) {
            userProfile = createdProfile;
          }
        } catch (createError) {
          // 静默捕获异常，继续使用临时资料
        }
      }

      const loginResponse: LoginResponse = {
        user: userProfile,
        token: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresIn: data.session.expires_in || 3600,
      };

      // Store tokens
      tokenManager.setToken(data.session.access_token);
      if (data.session.refresh_token) {
        tokenManager.setRefreshToken(data.session.refresh_token);
      }

      return loginResponse;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * User registration
   * @param userData - Registration data
   * @returns Promise with user data and authentication tokens
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    try {
      // Use Supabase auth for registration
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          // Set email redirect URL for email confirmation
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          // Store user data in metadata during signup
          data: {
            username: userData.username,
            gender: userData.gender,
            phone: userData.phone,
            registration_completed: false,
            original_email: userData.email,
            registration_time: new Date().toISOString()
          }
        }
      });

      if (error) {
        // Handle specific Supabase errors
        if (error.message.includes('User already registered') || 
            error.message.includes('already been registered') ||
            error.message.includes('email address is already registered')) {
          throw new Error('该邮箱已经注册过了，请直接登录或使用忘记密码功能。');
        }
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('注册失败：未获取到用户信息');
      }

      // If no session (email confirmation required), store user data in metadata
      if (!data.session) {
        // Store complete user registration data in user metadata for later use
        try {
          // Note: We can't use updateUser here because the user isn't authenticated yet
          // The metadata needs to be set during signUp
          console.log('用户注册需要邮箱确认，用户数据将在确认时创建');
        } catch (error) {
          console.error('存储用户metadata异常:', error);
        }

        // Try to create user profile immediately (this might fail due to RLS, but we'll try)
          const userProfile = {
            id: data.user.id,
            username: userData.username,
            email: userData.email,
            gender: userData.gender,
            phone: userData.phone,
            register_time: new Date().toISOString(),
            total_points: 0,
            level: 'BRONZE' as const,
            role: 'MEMBER' as const,
          };

          try {
            // Try to create the profile now (this will likely fail due to RLS, but worth trying)
            const { data: createdProfile, error: profileError } = await supabase
              .from('users')
              .insert([userProfile])
              .select();
            
            if (createdProfile && createdProfile.length > 0) {
              console.log('用户资料已在注册时创建:', createdProfile[0]);
            } else if (profileError) {
              console.log('注册时无法创建用户资料，将在邮箱确认后重试:', {
                code: profileError.code,
                message: profileError.message
              });
            } else {
              console.log('注册时尝试创建用户资料，但未返回数据');
            }
        } catch (profileError) {
          console.log('注册时创建用户资料异常，将在邮箱确认后重试:', profileError);
        }

        // Return a special response indicating email confirmation is needed
        return {
          user: userProfile,
          token: '',
          refreshToken: '',
          expiresIn: 0,
          message: '注册成功！请检查您的邮箱并点击确认链接完成注册。',
          requiresEmailConfirmation: true
        } as RegisterResponse;
      }

      // Create user profile in database
      const userProfile = {
        id: data.user.id,
        username: userData.username,
        email: userData.email,
        gender: userData.gender,
        phone: userData.phone,
        register_time: new Date().toISOString(),
        total_points: 0,
        level: 'BRONZE' as const,
        role: 'MEMBER' as const,
      };

      // 改进用户资料创建逻辑，移除.single()并添加错误处理
      let createdProfile = null;
      
      // 先检查用户是否已存在
      try {
        const { data: existingProfile } = await supabase
          .from('users')
          .select('*')
          .eq('id', userProfile.id)
          .single();
        
        if (existingProfile) {
          console.log('用户资料已存在，直接使用现有资料');
          createdProfile = existingProfile;
        }
      } catch (checkError) {
        // 未找到用户资料是正常的，继续创建
      }
      
      // 如果不存在，尝试创建新的用户资料
      if (!createdProfile) {
        try {
          const { data: insertData, error: profileError } = await supabase
            .from('users')
            .insert([userProfile])
            .select();
          
          if (profileError) {
            console.error('创建用户资料失败:', profileError);
            // 即使插入失败，也不清理auth用户，因为可能是由于RLS或其他临时问题
            // 使用临时资料继续
            createdProfile = userProfile;
          } else if (insertData && insertData.length > 0) {
            createdProfile = insertData[0];
          } else {
            // 没有错误但也没有返回数据，使用临时资料
            createdProfile = userProfile;
          }
        } catch (insertError) {
          console.error('创建用户资料异常:', insertError);
          // 使用临时资料继续
          createdProfile = userProfile;
        }
      }
      
      // 确保总是有用户资料
      if (!createdProfile) {
        createdProfile = userProfile;
      }

      const registerResponse: RegisterResponse = {
        user: createdProfile,
        token: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresIn: data.session.expires_in || 3600,
      };

      // Store tokens
      tokenManager.setToken(data.session.access_token);
      if (data.session.refresh_token) {
        tokenManager.setRefreshToken(data.session.refresh_token);
      }

      return registerResponse;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  /**
   * User logout
   * Clears local tokens and notifies server
   */
  async logout(): Promise<void> {
    try {
      // Use Supabase auth for logout
      await supabase.auth.signOut();
    } catch (error) {
      // Log error but don't throw - logout should always succeed locally
      console.error('Logout request failed:', error);
    } finally {
      // Always clear local tokens
      tokenManager.clearTokens();
    }
  }

  /**
   * Get current authenticated user
   * @returns Promise with current user data or null if not authenticated
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      // Get current session from Supabase
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session?.user) {
        tokenManager.clearTokens();
        return null;
      }

      // 确保会话token正确存储
      tokenManager.setToken(session.access_token);

      // Try to get user profile from database
      let userProfile = null;
      try {
        // 尝试从数据库获取用户资料，使用专用的只读客户端确保API密钥正确传递
        const { data: profile, error: profileError } = await readOnlySupabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        // 静默处理错误，不输出任何日志
        if (!profileError) {
          userProfile = profile;
        }
      } catch (dbError) {
        // 捕获并忽略所有数据库查询错误
      }

      // If no profile from database, create temporary profile from session
      if (!userProfile) {
        const userData = session.user.user_metadata || {};
        userProfile = {
          id: session.user.id,
          email: session.user.email!,
          username: userData.username || session.user.email!.split('@')[0],
          gender: (userData.gender as 'MALE' | 'FEMALE' | 'OTHER') || 'OTHER',
          phone: userData.phone || '',
          register_time: userData.registration_time || new Date().toISOString(),
          total_points: 0,
          level: 'BRONZE' as const,
          role: 'MEMBER' as const,
        };
        // 使用临时用户资料
      }

      return userProfile;
    } catch (error) {
      console.error('Failed to get current user:', error);
      // Clear invalid tokens
      tokenManager.clearTokens();
      return null;
    }
  }

  /**
   * Refresh authentication token
   * @param refreshTokenData - Refresh token data
   * @returns Promise with new tokens
   */
  async refreshToken(refreshTokenData: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    try {
      // Use Supabase auth for token refresh
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: refreshTokenData.refreshToken,
      });

      if (error || !data.session) {
        throw new Error(error?.message || 'Token refresh failed');
      }

      const refreshResponse: RefreshTokenResponse = {
        token: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresIn: data.session.expires_in || 3600,
      };

      // Update stored tokens
      tokenManager.setToken(data.session.access_token);
      if (data.session.refresh_token) {
        tokenManager.setRefreshToken(data.session.refresh_token);
      }

      return refreshResponse;
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Clear invalid tokens
      tokenManager.clearTokens();
      throw error;
    }
  }

  /**
   * Change user password
   * @param passwordData - Current and new password data
   * @returns Promise that resolves when password is changed
   */
  async changePassword(passwordData: UpdateUserPasswordRequest): Promise<void> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Password change failed:', error);
      throw error;
    }
  }

  /**
   * Request password reset
   * @param email - User email for password reset
   * @returns Promise that resolves when reset email is sent
   */
  async requestPasswordReset(email: string): Promise<void> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Password reset request failed:', error);
      throw error;
    }
  }

  /**
   * Reset password with token
   * @param _token - Reset token from email (handled by Supabase automatically)
   * @param newPassword - New password
   * @returns Promise that resolves when password is reset
   */
  async resetPassword(_token: string, newPassword: string): Promise<void> {
    try {
      // With Supabase, the token is handled automatically in the session
      // We just need to update the password for the current authenticated user
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Password reset failed:', error);
      throw error;
    }
  }

  /**
   * Verify email address
   * @param token - Email verification token
   * @returns Promise that resolves when email is verified
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: 'email',
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Email verification failed:', error);
      throw error;
    }
  }

  /**
   * Resend email verification
   * @returns Promise that resolves when verification email is sent
   */
  async resendEmailVerification(): Promise<void> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user?.email) {
        throw new Error('No authenticated user found');
      }

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: session.user.email,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Resend verification failed:', error);
      throw error;
    }
  }

  /**
   * Check if user is currently authenticated
   * @returns Boolean indicating authentication status
   */
  isAuthenticated(): boolean {
    // For Supabase, we'll check if there's a valid session
    // This is a synchronous check, for async check use getCurrentUser()
    const token = tokenManager.getToken();
    return token !== null && !tokenManager.isTokenExpired(token);
  }

  /**
   * Get current authentication token
   * @returns Current token or null if not authenticated
   */
  getToken(): string | null {
    const token = tokenManager.getToken();
    return token && !tokenManager.isTokenExpired(token) ? token : null;
  }

  /**
   * Check if current user has specific role
   * @param role - Role to check
   * @returns Promise with boolean indicating if user has role
   */
  async hasRole(role: string): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return user?.role === role;
    } catch {
      return false;
    }
  }

  /**
   * Check if current user is admin
   * @returns Promise with boolean indicating if user is admin
   */
  async isAdmin(): Promise<boolean> {
    return this.hasRole('ADMIN');
  }

  /**
   * Check if current user is member
   * @returns Promise with boolean indicating if user is member
   */
  async isMember(): Promise<boolean> {
    return this.hasRole('MEMBER');
  }
}

// Create and export singleton instance
export const authService = new AuthService();
export default authService;