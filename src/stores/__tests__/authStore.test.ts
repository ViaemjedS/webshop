import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import type { User } from '../../types/database';

// Mock authService before importing the store
vi.mock('../../services', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    refreshToken: vi.fn(),
  },
}));

import { useAuthStore, authSelectors } from '../authStore';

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

describe('AuthStore', () => {
  const mockUser: User = {
    id: 'user-1',
    username: 'testuser',
    email: 'test@example.com',
    gender: 'MALE',
    phone: '13800138000',
    register_time: new Date('2024-01-01'),
    total_points: 100,
    level: 'BRONZE',
    role: 'MEMBER',
  };

  beforeEach(() => {
    // 重置store状态
    useAuthStore.setState({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isInitialized: false,
      loading: false,
      error: null,
    });
    
    // 清除所有mock调用
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('初始状态', () => {
    it('应该有正确的初始状态', () => {
      const state = useAuthStore.getState();
      
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isInitialized).toBe(false);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('登录功能', () => {
    it('应该正确处理登录', () => {
      const { login } = useAuthStore.getState();
      
      login(mockUser, 'access-token', 'refresh-token');
      
      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.token).toBe('access-token');
      expect(state.refreshToken).toBe('refresh-token');
      expect(state.isAuthenticated).toBe(true);
      expect(state.error).toBeNull();
    });
  });

  describe('登出功能', () => {
    it('应该正确处理登出', () => {
      const { login, logout } = useAuthStore.getState();
      
      // 先登录
      login(mockUser, 'access-token', 'refresh-token');
      
      // 然后登出
      logout();
      
      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isInitialized).toBe(true);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth-storage');
    });
  });

  describe('更新用户信息', () => {
    it('应该正确更新用户信息', () => {
      const { login, updateUser } = useAuthStore.getState();
      
      // 先登录
      login(mockUser, 'access-token', 'refresh-token');
      
      // 更新用户信息
      const updates = { total_points: 200, level: 'SILVER' as const };
      updateUser(updates);
      
      const state = useAuthStore.getState();
      expect(state.user?.total_points).toBe(200);
      expect(state.user?.level).toBe('SILVER');
      expect(state.user?.username).toBe(mockUser.username); // 其他字段保持不变
    });

    it('当用户未登录时不应该更新用户信息', () => {
      const { updateUser } = useAuthStore.getState();
      
      updateUser({ total_points: 200 });
      
      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
    });
  });

  describe('加载状态管理', () => {
    it('应该正确设置加载状态', () => {
      const { setLoading } = useAuthStore.getState();
      
      setLoading(true);
      expect(useAuthStore.getState().loading).toBe(true);
      
      setLoading(false);
      expect(useAuthStore.getState().loading).toBe(false);
    });
  });

  describe('错误状态管理', () => {
    it('应该正确设置错误信息', () => {
      const { setError } = useAuthStore.getState();
      
      setError('测试错误');
      expect(useAuthStore.getState().error).toBe('测试错误');
      
      setError(null);
      expect(useAuthStore.getState().error).toBeNull();
    });
  });

  describe('选择器函数', () => {
    beforeEach(() => {
      const { login } = useAuthStore.getState();
      login(mockUser, 'access-token', 'refresh-token');
    });

    it('getUser 应该返回当前用户', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getUser(state)).toEqual(mockUser);
    });

    it('getIsAuthenticated 应该返回认证状态', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getIsAuthenticated(state)).toBe(true);
    });

    it('getUserRole 应该返回用户角色', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getUserRole(state)).toBe('MEMBER');
    });

    it('getIsAdmin 应该正确判断管理员身份', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getIsAdmin(state)).toBe(false);
      
      // 更新为管理员
      useAuthStore.getState().updateUser({ role: 'ADMIN' });
      const adminState = useAuthStore.getState();
      expect(authSelectors.getIsAdmin(adminState)).toBe(true);
    });

    it('getIsMember 应该正确判断会员身份', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getIsMember(state)).toBe(true);
    });

    it('getUserLevel 应该返回用户等级', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getUserLevel(state)).toBe('BRONZE');
    });

    it('getUserPoints 应该返回用户积分', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getUserPoints(state)).toBe(100);
    });
  });

  describe('未登录状态的选择器', () => {
    it('getUserPoints 在未登录时应该返回0', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getUserPoints(state)).toBe(0);
    });

    it('其他选择器在未登录时应该返回undefined', () => {
      const state = useAuthStore.getState();
      expect(authSelectors.getUser(state)).toBeNull();
      expect(authSelectors.getUserRole(state)).toBeUndefined();
      expect(authSelectors.getIsAdmin(state)).toBe(false);
      expect(authSelectors.getIsMember(state)).toBe(false);
      expect(authSelectors.getUserLevel(state)).toBeUndefined();
    });
  });

  describe('异步操作', () => {
    it('initialize 应该正确处理token验证成功', async () => {
      const { initialize } = useAuthStore.getState();
      
      // 设置有效token
      useAuthStore.setState({ token: 'valid-token' });
      
      // Mock成功响应
      const { authService } = await import('../../services');
      vi.mocked(authService.getCurrentUser).mockResolvedValue(mockUser);
      
      await initialize();
      
      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isInitialized).toBe(true);
      expect(state.loading).toBe(false);
    });

    it('refreshAuth 应该正确处理token刷新成功', async () => {
      const { refreshAuth } = useAuthStore.getState();
      
      // 设置refresh token
      useAuthStore.setState({ refreshToken: 'valid-refresh-token' });
      
      // Mock成功响应
      const { authService } = await import('../../services');
      vi.mocked(authService.refreshToken).mockResolvedValue({
        token: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresIn: 3600,
      });
      
      await refreshAuth();
      
      const state = useAuthStore.getState();
      expect(state.token).toBe('new-access-token');
      expect(state.refreshToken).toBe('new-refresh-token');
      expect(state.loading).toBe(false);
    });
  });
});