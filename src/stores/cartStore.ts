import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartStore, CartState } from '../types/stores';
import type { Product } from '../types/database';

// 初始状态
const initialState: CartState = {
  items: [],
  isOpen: false,
  loading: false,
  error: null,
};

// 创建购物车状态管理store
export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // 添加商品到购物车
      addItem: (product: Product, quantity: number) => {
        if (quantity <= 0) {
          set({ error: '商品数量必须大于0' });
          return;
        }

        if (quantity > product.quantity) {
          set({ error: '商品库存不足' });
          return;
        }

        const items = get().items;
        const existingItemIndex = items.findIndex(
          item => item.product.id === product.id
        );

        if (existingItemIndex >= 0) {
          // 商品已存在，更新数量
          const existingItem = items[existingItemIndex];
          if (!existingItem) return;
          const newQuantity = existingItem.quantity + quantity;

          if (newQuantity > product.quantity) {
            set({ error: '商品库存不足' });
            return;
          }

          const updatedItems = [...items];
          updatedItems[existingItemIndex] = {
            ...existingItem,
            quantity: newQuantity,
          };

          set({
            items: updatedItems,
            error: null,
          });
        } else {
          // 新商品，添加到购物车
          set({
            items: [...items, { product, quantity }],
            error: null,
          });
        }
      },

      // 从购物车移除商品
      removeItem: (productId: string) => {
        const items = get().items;
        const updatedItems = items.filter(item => item.product.id !== productId);
        
        set({
          items: updatedItems,
          error: null,
        });
      },

      // 更新商品数量
      updateQuantity: (productId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        const items = get().items;
        const itemIndex = items.findIndex(item => item.product.id === productId);

        if (itemIndex >= 0) {
          const item = items[itemIndex];
          if (!item) return;
          
          if (quantity > item.product.quantity) {
            set({ error: '商品库存不足' });
            return;
          }

          const updatedItems = [...items];
          updatedItems[itemIndex] = {
            ...item,
            quantity,
          };

          set({
            items: updatedItems,
            error: null,
          });
        }
      },

      // 清空购物车
      clearCart: () => {
        set({
          items: [],
          error: null,
        });
      },

      // 切换购物车显示状态
      toggleCart: () => {
        set({ isOpen: !get().isOpen });
      },

      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ loading });
      },

      // 设置错误信息
      setError: (error: string | null) => {
        set({ error });
      },

      // 计算购物车总金额
      getTotalAmount: () => {
        const items = get().items;
        return items.reduce((total, item) => {
          return total + (item.product.price * item.quantity);
        }, 0);
      },

      // 计算购物车商品总数量
      getTotalItems: () => {
        const items = get().items;
        return items.reduce((total, item) => total + item.quantity, 0);
      },

      // 获取特定商品在购物车中的数量
      getItemCount: (productId: string) => {
        const items = get().items;
        const item = items.find(item => item.product.id === productId);
        return item ? item.quantity : 0;
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      // 只持久化购物车商品，不持久化UI状态
      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
);

// 选择器函数
export const cartSelectors = {
  // 获取购物车商品列表
  getItems: (state: CartStore) => state.items,
  
  // 获取购物车是否打开
  getIsOpen: (state: CartStore) => state.isOpen,
  
  // 获取加载状态
  getLoading: (state: CartStore) => state.loading,
  
  // 获取错误信息
  getError: (state: CartStore) => state.error,
  
  // 获取购物车是否为空
  getIsEmpty: (state: CartStore) => state.items.length === 0,
  
  // 获取购物车商品数量
  getItemsCount: (state: CartStore) => state.items.length,
  
  // 获取总金额（格式化）
  getFormattedTotal: (state: CartStore) => {
    const total = state.getTotalAmount();
    return `¥${total.toFixed(2)}`;
  },
  
  // 获取总积分奖励
  getTotalPointsReward: (state: CartStore) => {
    return state.items.reduce((total, item) => {
      return total + (item.product.points_reward * item.quantity);
    }, 0);
  },
  
  // 检查特定商品是否在购物车中
  hasProduct: (productId: string) => (state: CartStore) => {
    return state.items.some(item => item.product.id === productId);
  },
  
  // 获取特定商品的购物车项
  getCartItem: (productId: string) => (state: CartStore) => {
    return state.items.find(item => item.product.id === productId);
  },
};