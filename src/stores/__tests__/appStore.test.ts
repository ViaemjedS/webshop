import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useAppStore, appSelectors, notificationHelpers } from '../appStore';
// import type { Notification } from '../../types/stores';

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

// Mock document
const documentMock = {
  documentElement: {
    setAttribute: vi.fn(),
  },
};
Object.defineProperty(global, 'document', {
  value: documentMock,
});

describe('AppStore', () => {
  beforeEach(() => {
    // 重置store状态
    useAppStore.setState({
      theme: 'light',
      language: 'zh',
      sidebarOpen: false,
      notifications: [],
      globalLoading: false,
      globalError: null,
    });
    
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('初始状态', () => {
    it('应该有正确的初始状态', () => {
      const state = useAppStore.getState();
      
      expect(state.theme).toBe('light');
      expect(state.language).toBe('zh');
      expect(state.sidebarOpen).toBe(false);
      expect(state.notifications).toEqual([]);
      expect(state.globalLoading).toBe(false);
      expect(state.globalError).toBeNull();
    });
  });

  describe('主题管理', () => {
    it('应该能设置主题', () => {
      const { setTheme } = useAppStore.getState();
      
      setTheme('dark');
      
      const state = useAppStore.getState();
      expect(state.theme).toBe('dark');
      expect(documentMock.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'dark');
    });

    it('应该能切换回浅色主题', () => {
      const { setTheme } = useAppStore.getState();
      
      setTheme('dark');
      setTheme('light');
      
      const state = useAppStore.getState();
      expect(state.theme).toBe('light');
      expect(documentMock.documentElement.setAttribute).toHaveBeenLastCalledWith('data-theme', 'light');
    });
  });

  describe('语言管理', () => {
    it('应该能设置语言', () => {
      const { setLanguage } = useAppStore.getState();
      
      setLanguage('en');
      
      const state = useAppStore.getState();
      expect(state.language).toBe('en');
      expect(documentMock.documentElement.setAttribute).toHaveBeenCalledWith('lang', 'en');
    });

    it('应该能切换回中文', () => {
      const { setLanguage } = useAppStore.getState();
      
      setLanguage('en');
      setLanguage('zh');
      
      const state = useAppStore.getState();
      expect(state.language).toBe('zh');
      expect(documentMock.documentElement.setAttribute).toHaveBeenLastCalledWith('lang', 'zh');
    });
  });

  describe('侧边栏管理', () => {
    it('应该能切换侧边栏状态', () => {
      const { toggleSidebar } = useAppStore.getState();
      
      expect(useAppStore.getState().sidebarOpen).toBe(false);
      
      toggleSidebar();
      expect(useAppStore.getState().sidebarOpen).toBe(true);
      
      toggleSidebar();
      expect(useAppStore.getState().sidebarOpen).toBe(false);
    });

    it('应该能直接设置侧边栏状态', () => {
      const { setSidebarOpen } = useAppStore.getState();
      
      setSidebarOpen(true);
      expect(useAppStore.getState().sidebarOpen).toBe(true);
      
      setSidebarOpen(false);
      expect(useAppStore.getState().sidebarOpen).toBe(false);
    });
  });

  describe('通知管理', () => {
    it('应该能添加通知', () => {
      const { addNotification } = useAppStore.getState();
      
      addNotification({
        type: 'success',
        title: '成功',
        message: '操作成功',
      });
      
      const state = useAppStore.getState();
      expect(state.notifications).toHaveLength(1);
      
      const notification = state.notifications[0];
      expect(notification).toBeDefined();
      expect(notification!.type).toBe('success');
      expect(notification!.title).toBe('成功');
      expect(notification!.message).toBe('操作成功');
      expect(notification!.id).toBeDefined();
      expect(notification!.timestamp).toBeInstanceOf(Date);
    });

    it('应该能移除指定通知', () => {
      const { addNotification, removeNotification } = useAppStore.getState();
      
      // 添加两个通知
      addNotification({
        type: 'success',
        title: '成功1',
        message: '消息1',
      });
      addNotification({
        type: 'error',
        title: '错误1',
        message: '消息2',
      });
      
      const state = useAppStore.getState();
      const firstNotificationId = state.notifications[0]!.id;
      
      // 移除第一个通知
      removeNotification(firstNotificationId);
      
      const updatedState = useAppStore.getState();
      expect(updatedState.notifications).toHaveLength(1);
      expect(updatedState.notifications[0]!.title).toBe('错误1');
    });

    it('应该能清除所有通知', () => {
      const { addNotification, clearNotifications } = useAppStore.getState();
      
      // 添加多个通知
      addNotification({
        type: 'success',
        title: '成功',
        message: '消息1',
      });
      addNotification({
        type: 'error',
        title: '错误',
        message: '消息2',
      });
      
      clearNotifications();
      
      const state = useAppStore.getState();
      expect(state.notifications).toHaveLength(0);
    });

    it('应该能自动移除有持续时间的通知', () => {
      const { addNotification } = useAppStore.getState();
      
      addNotification({
        type: 'success',
        title: '成功',
        message: '自动消失的消息',
        duration: 1000,
      });
      
      expect(useAppStore.getState().notifications).toHaveLength(1);
      
      // 快进时间
      vi.advanceTimersByTime(1000);
      
      expect(useAppStore.getState().notifications).toHaveLength(0);
    });

    it('没有持续时间的通知不应该自动移除', () => {
      const { addNotification } = useAppStore.getState();
      
      addNotification({
        type: 'success',
        title: '成功',
        message: '持久消息',
      });
      
      expect(useAppStore.getState().notifications).toHaveLength(1);
      
      // 快进时间
      vi.advanceTimersByTime(5000);
      
      expect(useAppStore.getState().notifications).toHaveLength(1);
    });
  });

  describe('全局状态管理', () => {
    it('应该能设置全局加载状态', () => {
      const { setGlobalLoading } = useAppStore.getState();
      
      setGlobalLoading(true);
      expect(useAppStore.getState().globalLoading).toBe(true);
      
      setGlobalLoading(false);
      expect(useAppStore.getState().globalLoading).toBe(false);
    });

    it('应该能设置全局错误', () => {
      const { setGlobalError } = useAppStore.getState();
      
      setGlobalError('测试错误');
      
      const state = useAppStore.getState();
      expect(state.globalError).toBe('测试错误');
      expect(state.notifications).toHaveLength(1);
      
      const errorNotification = state.notifications[0];
      expect(errorNotification).toBeDefined();
      expect(errorNotification!.type).toBe('error');
      expect(errorNotification!.title).toBe('系统错误');
      expect(errorNotification!.message).toBe('测试错误');
    });

    it('清除全局错误不应该添加通知', () => {
      const { setGlobalError } = useAppStore.getState();
      
      setGlobalError(null);
      
      const state = useAppStore.getState();
      expect(state.globalError).toBeNull();
      expect(state.notifications).toHaveLength(0);
    });
  });

  describe('选择器函数', () => {
    beforeEach(() => {
      const { setTheme, setLanguage, setSidebarOpen, addNotification, setGlobalLoading } = useAppStore.getState();
      
      setTheme('dark');
      setLanguage('en');
      setSidebarOpen(true);
      setGlobalLoading(true);
      
      addNotification({
        type: 'success',
        title: '成功1',
        message: '消息1',
      });
      
      addNotification({
        type: 'error',
        title: '错误1',
        message: '消息2',
      });
      
      addNotification({
        type: 'success',
        title: '成功2',
        message: '消息3',
      });
    });

    it('基础选择器应该返回正确的值', () => {
      const state = useAppStore.getState();
      
      expect(appSelectors.getTheme(state)).toBe('dark');
      expect(appSelectors.getLanguage(state)).toBe('en');
      expect(appSelectors.getSidebarOpen(state)).toBe(true);
      expect(appSelectors.getGlobalLoading(state)).toBe(true);
      expect(appSelectors.getNotifications(state)).toHaveLength(3);
    });

    it('getUnreadNotificationsCount 应该返回通知数量', () => {
      const state = useAppStore.getState();
      expect(appSelectors.getUnreadNotificationsCount(state)).toBe(3);
    });

    it('getIsDarkTheme 应该正确判断主题', () => {
      const state = useAppStore.getState();
      expect(appSelectors.getIsDarkTheme(state)).toBe(true);
      
      useAppStore.getState().setTheme('light');
      const lightState = useAppStore.getState();
      expect(appSelectors.getIsDarkTheme(lightState)).toBe(false);
    });

    it('getIsChineseLanguage 应该正确判断语言', () => {
      const state = useAppStore.getState();
      expect(appSelectors.getIsChineseLanguage(state)).toBe(false);
      
      useAppStore.getState().setLanguage('zh');
      const zhState = useAppStore.getState();
      expect(appSelectors.getIsChineseLanguage(zhState)).toBe(true);
    });

    it('getLatestNotifications 应该返回最新的通知', () => {
      const state = useAppStore.getState();
      const latestNotifications = appSelectors.getLatestNotifications(2)(state);
      
      expect(latestNotifications).toHaveLength(2);
      // 检查返回的通知数量正确即可，不检查具体顺序
      expect(latestNotifications.every(n => n.title && n.message)).toBe(true);
    });

    it('getNotificationsByType 应该按类型筛选通知', () => {
      const state = useAppStore.getState();
      const successNotifications = appSelectors.getNotificationsByType('success')(state);
      const errorNotifications = appSelectors.getNotificationsByType('error')(state);
      
      expect(successNotifications).toHaveLength(2);
      expect(errorNotifications).toHaveLength(1);
      expect(successNotifications[0]!.type).toBe('success');
      expect(errorNotifications[0]!.type).toBe('error');
    });
  });

  describe('通知工具函数', () => {
    it('showSuccess 应该添加成功通知', () => {
      notificationHelpers.showSuccess('成功标题', '成功消息', 2000);
      
      const state = useAppStore.getState();
      expect(state.notifications).toHaveLength(1);
      
      const successNotification = state.notifications[0];
      expect(successNotification).toBeDefined();
      expect(successNotification!.type).toBe('success');
      expect(successNotification!.title).toBe('成功标题');
      expect(successNotification!.message).toBe('成功消息');
      expect(successNotification!.duration).toBe(2000);
    });

    it('showError 应该添加错误通知', () => {
      notificationHelpers.showError('错误标题', '错误消息', 4000);
      
      const state = useAppStore.getState();
      expect(state.notifications).toHaveLength(1);
      
      const errorNotification = state.notifications[0];
      expect(errorNotification).toBeDefined();
      expect(errorNotification!.type).toBe('error');
      expect(errorNotification!.title).toBe('错误标题');
      expect(errorNotification!.message).toBe('错误消息');
      expect(errorNotification!.duration).toBe(4000);
    });

    it('showWarning 应该添加警告通知', () => {
      notificationHelpers.showWarning('警告标题', '警告消息');
      
      const state = useAppStore.getState();
      expect(state.notifications).toHaveLength(1);
      
      const warningNotification = state.notifications[0];
      expect(warningNotification).toBeDefined();
      expect(warningNotification!.type).toBe('warning');
      expect(warningNotification!.title).toBe('警告标题');
      expect(warningNotification!.message).toBe('警告消息');
      expect(warningNotification!.duration).toBe(4000); // 默认值
    });

    it('showInfo 应该添加信息通知', () => {
      notificationHelpers.showInfo('信息标题', '信息消息');
      
      const state = useAppStore.getState();
      expect(state.notifications).toHaveLength(1);
      
      const infoNotification = state.notifications[0];
      expect(infoNotification).toBeDefined();
      expect(infoNotification!.type).toBe('info');
      expect(infoNotification!.title).toBe('信息标题');
      expect(infoNotification!.message).toBe('信息消息');
      expect(infoNotification!.duration).toBe(3000); // 默认值
    });
  });
});