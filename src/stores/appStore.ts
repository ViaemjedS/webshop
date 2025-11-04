import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AppStore, AppState, Notification } from '../types/stores';

// 初始状态
const initialState: AppState = {
  theme: 'light',
  language: 'zh',
  sidebarOpen: false,
  notifications: [],
  globalLoading: false,
  globalError: null,
};

// 创建全局应用状态管理store
export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // 设置主题
      setTheme: (theme: 'light' | 'dark') => {
        set({ theme });
        // 更新HTML根元素的主题类
        document.documentElement.setAttribute('data-theme', theme);
      },

      // 设置语言
      setLanguage: (language: 'zh' | 'en') => {
        set({ language });
        // 更新HTML根元素的语言属性
        document.documentElement.setAttribute('lang', language);
      },

      // 切换侧边栏状态
      toggleSidebar: () => {
        set({ sidebarOpen: !get().sidebarOpen });
      },

      // 设置侧边栏状态
      setSidebarOpen: (open: boolean) => {
        set({ sidebarOpen: open });
      },

      // 添加通知
      addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => {
        const newNotification: Notification = {
          ...notification,
          id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date(),
        };

        const notifications = get().notifications;
        set({
          notifications: [...notifications, newNotification],
        });

        // 如果设置了持续时间，自动移除通知
        if (notification.duration && notification.duration > 0) {
          setTimeout(() => {
            get().removeNotification(newNotification.id);
          }, notification.duration);
        }
      },

      // 移除通知
      removeNotification: (id: string) => {
        const notifications = get().notifications;
        set({
          notifications: notifications.filter(notification => notification.id !== id),
        });
      },

      // 清除所有通知
      clearNotifications: () => {
        set({ notifications: [] });
      },

      // 设置全局加载状态
      setGlobalLoading: (loading: boolean) => {
        set({ globalLoading: loading });
      },

      // 设置全局错误
      setGlobalError: (error: string | null) => {
        set({ globalError: error });
        
        // 如果有错误，自动添加错误通知
        if (error) {
          get().addNotification({
            type: 'error',
            title: '系统错误',
            message: error,
            duration: 5000,
          });
        }
      },
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => localStorage),
      // 只持久化用户偏好设置
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
      }),
      // 恢复状态时应用主题和语言设置
      onRehydrateStorage: () => (state) => {
        if (state) {
          // 应用主题设置
          document.documentElement.setAttribute('data-theme', state.theme);
          // 应用语言设置
          document.documentElement.setAttribute('lang', state.language);
        }
      },
    }
  )
);

// 选择器函数
export const appSelectors = {
  // 获取主题
  getTheme: (state: AppStore) => state.theme,
  
  // 获取语言
  getLanguage: (state: AppStore) => state.language,
  
  // 获取侧边栏状态
  getSidebarOpen: (state: AppStore) => state.sidebarOpen,
  
  // 获取通知列表
  getNotifications: (state: AppStore) => state.notifications,
  
  // 获取全局加载状态
  getGlobalLoading: (state: AppStore) => state.globalLoading,
  
  // 获取全局错误
  getGlobalError: (state: AppStore) => state.globalError,
  
  // 获取未读通知数量
  getUnreadNotificationsCount: (state: AppStore) => state.notifications.length,
  
  // 检查是否为暗色主题
  getIsDarkTheme: (state: AppStore) => state.theme === 'dark',
  
  // 检查是否为中文
  getIsChineseLanguage: (state: AppStore) => state.language === 'zh',
  
  // 获取最新通知
  getLatestNotifications: (limit: number = 5) => (state: AppStore) => {
    return state.notifications
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  },
  
  // 按类型获取通知
  getNotificationsByType: (type: Notification['type']) => (state: AppStore) => {
    return state.notifications.filter(notification => notification.type === type);
  },
};

// 通知工具函数
export const notificationHelpers = {
  // 显示成功通知
  showSuccess: (title: string, message: string, duration = 3000) => {
    useAppStore.getState().addNotification({
      type: 'success',
      title,
      message,
      duration,
    });
  },

  // 显示错误通知
  showError: (title: string, message: string, duration = 5000) => {
    useAppStore.getState().addNotification({
      type: 'error',
      title,
      message,
      duration,
    });
  },

  // 显示警告通知
  showWarning: (title: string, message: string, duration = 4000) => {
    useAppStore.getState().addNotification({
      type: 'warning',
      title,
      message,
      duration,
    });
  },

  // 显示信息通知
  showInfo: (title: string, message: string, duration = 3000) => {
    useAppStore.getState().addNotification({
      type: 'info',
      title,
      message,
      duration,
    });
  },
};