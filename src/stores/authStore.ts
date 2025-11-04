import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AuthStore, AuthState } from '../types/stores';
import type { User } from '../types/database';
import { authService } from '../services';

// 初始状态
const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isInitialized: false,
  loading: false,
  error: null,
};

// 创建认证状态管理store
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // 登录操作
      login: (user: User, token: string, refreshToken: string) => {
        set({
          user,
          token,
          refreshToken,
          isAuthenticated: true,
          error: null,
        });
      },

      // 登出操作
      logout: () => {
        set({
          ...initialState,
          isInitialized: true,
        });
        // 清除本地存储
        localStorage.removeItem('auth-storage');
      },

      // 更新用户信息
      updateUser: (updates: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...updates },
          });
        }
      },

      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ loading });
      },

      // 设置错误信息
      setError: (error: string | null) => {
        set({ error });
      },

      // 初始化认证状态
      initialize: async () => {
        const { token } = get();
        
        if (!token) {
          set({ isInitialized: true });
          return;
        }

        try {
          set({ loading: true, error: null });
          
          // 验证token有效性并获取用户信息
          const user = await authService.getCurrentUser();
          
          if (user) {
            set({
              user,
              isAuthenticated: true,
              isInitialized: true,
              loading: false,
            });
          } else {
            // token无效，清除认证状态
            get().logout();
          }
        } catch (error) {
          console.error('认证初始化失败:', error);
          set({
            error: error instanceof Error ? error.message : '认证初始化失败',
            loading: false,
            isInitialized: true,
          });
          // 清除无效的认证状态
          get().logout();
        }
      },

      // 刷新认证token
      refreshAuth: async () => {
        const { refreshToken } = get();
        
        if (!refreshToken) {
          get().logout();
          return;
        }

        try {
          set({ loading: true, error: null });
          
          // 使用refresh token获取新的access token
          const response = await authService.refreshToken({ refreshToken });
          
          set({
            token: response.token,
            refreshToken: response.refreshToken,
            loading: false,
          });
        } catch (error) {
          console.error('Token刷新失败:', error);
          set({
            error: error instanceof Error ? error.message : 'Token刷新失败',
            loading: false,
          });
          // 刷新失败，清除认证状态
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      // 只持久化必要的认证信息
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      // 恢复状态时的处理
      onRehydrateStorage: () => (state) => {
        if (state) {
          // 恢复后需要重新初始化
          state.isInitialized = false;
        }
      },
    }
  )
);

// 选择器函数，用于组件中获取特定状态
export const authSelectors = {
  // 获取当前用户
  getUser: (state: AuthStore) => state.user,
  
  // 获取认证状态
  getIsAuthenticated: (state: AuthStore) => state.isAuthenticated,
  
  // 获取加载状态
  getLoading: (state: AuthStore) => state.loading,
  
  // 获取错误信息
  getError: (state: AuthStore) => state.error,
  
  // 获取用户角色
  getUserRole: (state: AuthStore) => state.user?.role,
  
  // 检查是否为管理员
  getIsAdmin: (state: AuthStore) => state.user?.role === 'ADMIN',
  
  // 检查是否为会员
  getIsMember: (state: AuthStore) => state.user?.role === 'MEMBER',
  
  // 获取用户等级
  getUserLevel: (state: AuthStore) => state.user?.level,
  
  // 获取用户积分
  getUserPoints: (state: AuthStore) => state.user?.total_points || 0,
};