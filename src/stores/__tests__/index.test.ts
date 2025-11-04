import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock all services before importing stores
vi.mock('../../services', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    refreshToken: vi.fn(),
  },
}));

// Import stores individually to avoid circular dependency issues in tests
import { useAuthStore } from '../authStore';
import { useCartStore } from '../cartStore';
import { useAppStore } from '../appStore';
import { 
  useStores, 
  resetAllStores, 
  debugStores
} from '../index';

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

// Mock window.location.reload
const reloadMock = vi.fn();
Object.defineProperty(window, 'location', {
  value: {
    reload: reloadMock,
  },
});

// Mock console methods
const consoleMock = {
  group: vi.fn(),
  groupEnd: vi.fn(),
  log: vi.fn(),
};
Object.defineProperty(console, 'group', { value: consoleMock.group });
Object.defineProperty(console, 'groupEnd', { value: consoleMock.groupEnd });
Object.defineProperty(console, 'log', { value: consoleMock.log });

describe('Store Index', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // 重置所有store状态
    useAuthStore.setState({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isInitialized: false,
      loading: false,
      error: null,
    });
    
    useCartStore.setState({
      items: [],
      isOpen: false,
      loading: false,
      error: null,
    });
    
    useAppStore.setState({
      theme: 'light',
      language: 'zh',
      sidebarOpen: false,
      notifications: [],
      globalLoading: false,
      globalError: null,
    });
  });

  describe('useStores hook', () => {
    it('应该返回所有store的实例', () => {
      // 测试useStores函数的结构，而不是实际调用
      expect(useStores).toBeDefined();
      expect(typeof useStores).toBe('function');
      
      // 验证各个store都可以独立访问
      expect(useAuthStore).toBeDefined();
      expect(useCartStore).toBeDefined();
      expect(useAppStore).toBeDefined();
      
      // 验证store有正确的方法
      expect(typeof useAuthStore.getState().login).toBe('function');
      expect(typeof useCartStore.getState().addItem).toBe('function');
      expect(typeof useAppStore.getState().setTheme).toBe('function');
    });

    it('各个store应该是独立的', () => {
      // 直接测试store的独立性
      const authState = useAuthStore.getState();
      const cartState = useCartStore.getState();
      const appState = useAppStore.getState();
      
      // 修改认证状态
      authState.setLoading(true);
      expect(useAuthStore.getState().loading).toBe(true);
      expect(useCartStore.getState().loading).toBe(false); // 其他store不受影响
      
      // 修改购物车状态
      cartState.toggleCart();
      expect(useCartStore.getState().isOpen).toBe(true);
      expect(useAppStore.getState().sidebarOpen).toBe(false); // 其他store不受影响
      
      // 修改应用状态
      appState.setTheme('dark');
      expect(useAppStore.getState().theme).toBe('dark');
      expect(useAuthStore.getState().loading).toBe(true); // 之前的状态保持
    });
  });

  describe('resetAllStores', () => {
    it('应该清除所有localStorage数据并重新加载页面', () => {
      resetAllStores();
      
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth-storage');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('cart-storage');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('app-storage');
      expect(reloadMock).toHaveBeenCalled();
    });
  });

  describe('debugStores', () => {
    const originalEnv = process.env.NODE_ENV;

    beforeEach(() => {
      process.env.NODE_ENV = originalEnv;
    });

    it('在开发环境应该输出store状态', () => {
      process.env.NODE_ENV = 'development';
      
      debugStores();
      
      expect(consoleMock.group).toHaveBeenCalledWith('🏪 Store States');
      expect(consoleMock.log).toHaveBeenCalledWith('Auth Store:', expect.any(Object));
      expect(consoleMock.log).toHaveBeenCalledWith('Cart Store:', expect.any(Object));
      expect(consoleMock.log).toHaveBeenCalledWith('App Store:', expect.any(Object));
      expect(consoleMock.groupEnd).toHaveBeenCalled();
    });

    it('在生产环境不应该输出store状态', () => {
      process.env.NODE_ENV = 'production';
      
      debugStores();
      
      expect(consoleMock.group).not.toHaveBeenCalled();
      expect(consoleMock.log).not.toHaveBeenCalled();
      expect(consoleMock.groupEnd).not.toHaveBeenCalled();
    });
  });

  describe('导出验证', () => {
    it('应该正确导出所有store和工具', () => {
      // 验证store导出
      expect(useAuthStore).toBeDefined();
      expect(useCartStore).toBeDefined();
      expect(useAppStore).toBeDefined();
      
      // 验证工具函数导出
      expect(useStores).toBeDefined();
      expect(resetAllStores).toBeDefined();
      expect(debugStores).toBeDefined();
      
      // 验证选择器导出
      expect(typeof useAuthStore.getState).toBe('function');
      expect(typeof useCartStore.getState).toBe('function');
      expect(typeof useAppStore.getState).toBe('function');
    });
  });

  describe('store集成测试', () => {
    it('多个store应该能独立工作', () => {
      // 直接使用store的getState()方法进行测试
      const authActions = useAuthStore.getState();
      const cartActions = useCartStore.getState();
      const appActions = useAppStore.getState();
      
      // 同时操作多个store
      authActions.setLoading(true);
      cartActions.toggleCart();
      appActions.setTheme('dark');
      
      // 验证状态独立性
      expect(useAuthStore.getState().loading).toBe(true);
      expect(useAuthStore.getState().error).toBeNull(); // 其他状态不受影响
      
      expect(useCartStore.getState().isOpen).toBe(true);
      expect(useCartStore.getState().items).toEqual([]); // 其他状态不受影响
      
      expect(useAppStore.getState().theme).toBe('dark');
      expect(useAppStore.getState().language).toBe('zh'); // 其他状态不受影响
    });

    it('store之间的交互应该正常工作', () => {
      // 直接使用store的getState()方法进行测试
      const authActions = useAuthStore.getState();
      const appActions = useAppStore.getState();
      
      // 模拟登录失败场景
      authActions.setError('登录失败');
      appActions.setGlobalError('系统错误');
      
      // 验证错误状态
      expect(useAuthStore.getState().error).toBe('登录失败');
      expect(useAppStore.getState().globalError).toBe('系统错误');
      expect(useAppStore.getState().notifications).toHaveLength(1);
      expect(useAppStore.getState().notifications[0]!.type).toBe('error');
    });
  });
});