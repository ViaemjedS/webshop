// 导入所有store
import { useAuthStore } from './authStore';
import { useCartStore } from './cartStore';
import { useAppStore } from './appStore';

// 导出所有store和相关工具
export { useAuthStore, authSelectors } from './authStore';
export { useCartStore, cartSelectors } from './cartStore';
export { useAppStore, appSelectors, notificationHelpers } from './appStore';

// 导出store类型
export type {
  AuthStore,
  CartStore,
  AppStore,
  Notification,
} from '../types/stores';

// Store组合hooks - 用于同时使用多个store
export const useStores = () => {
  const auth = useAuthStore();
  const cart = useCartStore();
  const app = useAppStore();

  return {
    auth,
    cart,
    app,
  };
};

// 重置所有store状态的工具函数
export const resetAllStores = () => {
  // 清除localStorage中的持久化数据
  localStorage.removeItem('auth-storage');
  localStorage.removeItem('cart-storage');
  localStorage.removeItem('app-storage');
  
  // 重新加载页面以重置所有状态
  window.location.reload();
};

// Store状态调试工具（仅在开发环境使用）
export const debugStores = () => {
  if (process.env.NODE_ENV === 'development') {
    console.group('🏪 Store States');
    console.log('Auth Store:', useAuthStore.getState());
    console.log('Cart Store:', useCartStore.getState());
    console.log('App Store:', useAppStore.getState());
    console.groupEnd();
  }
};