import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useCartStore, cartSelectors } from '../cartStore';
import type { Product } from '../../types/database';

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

describe('CartStore', () => {
  const mockProduct1: Product = {
    id: 'product-1',
    name: '测试商品1',
    quantity: 10,
    price: 99.99,
    category: '电子产品',
    description: '这是测试商品1',
    is_recommended: false,
    created_at: new Date('2024-01-01'),
    points_reward: 10,
    image_url: null,
  };

  const mockProduct2: Product = {
    id: 'product-2',
    name: '测试商品2',
    quantity: 5,
    price: 199.99,
    category: '服装',
    description: '这是测试商品2',
    is_recommended: true,
    created_at: new Date('2024-01-02'),
    points_reward: 20,
    image_url: 'https://example.com/image2.jpg',
  };

  beforeEach(() => {
    // 重置store状态
    useCartStore.setState({
      items: [],
      isOpen: false,
      loading: false,
      error: null,
    });
    
    vi.clearAllMocks();
  });

  describe('初始状态', () => {
    it('应该有正确的初始状态', () => {
      const state = useCartStore.getState();
      
      expect(state.items).toEqual([]);
      expect(state.isOpen).toBe(false);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('添加商品到购物车', () => {
    it('应该能添加新商品到购物车', () => {
      const { addItem } = useCartStore.getState();
      
      addItem(mockProduct1, 2);
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(1);
      expect(state.items[0]?.product).toEqual(mockProduct1);
      expect(state.items[0]?.quantity).toBe(2);
      expect(state.error).toBeNull();
    });

    it('应该能增加已存在商品的数量', () => {
      const { addItem } = useCartStore.getState();
      
      // 先添加商品
      addItem(mockProduct1, 2);
      // 再次添加相同商品
      addItem(mockProduct1, 3);
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(1);
      expect(state.items[0]?.quantity).toBe(5);
    });

    it('当数量小于等于0时应该设置错误', () => {
      const { addItem } = useCartStore.getState();
      
      addItem(mockProduct1, 0);
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(0);
      expect(state.error).toBe('商品数量必须大于0');
    });

    it('当数量超过库存时应该设置错误', () => {
      const { addItem } = useCartStore.getState();
      
      addItem(mockProduct1, 15); // 超过库存10
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(0);
      expect(state.error).toBe('商品库存不足');
    });

    it('当增加数量后超过库存时应该设置错误', () => {
      const { addItem } = useCartStore.getState();
      
      // 先添加8个
      addItem(mockProduct1, 8);
      // 再添加5个，总共13个，超过库存10
      addItem(mockProduct1, 5);
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(1);
      expect(state.items[0]?.quantity).toBe(8); // 数量不变
      expect(state.error).toBe('商品库存不足');
    });
  });

  describe('移除商品', () => {
    it('应该能移除指定商品', () => {
      const { addItem, removeItem } = useCartStore.getState();
      
      // 先添加两个商品
      addItem(mockProduct1, 2);
      addItem(mockProduct2, 1);
      
      // 移除第一个商品
      removeItem(mockProduct1.id);
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(1);
      expect(state.items[0]?.product.id).toBe(mockProduct2.id);
    });

    it('移除不存在的商品不应该报错', () => {
      const { removeItem } = useCartStore.getState();
      
      removeItem('non-existent-id');
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(0);
      expect(state.error).toBeNull();
    });
  });

  describe('更新商品数量', () => {
    beforeEach(() => {
      const { addItem } = useCartStore.getState();
      addItem(mockProduct1, 3);
    });

    it('应该能更新商品数量', () => {
      const { updateQuantity } = useCartStore.getState();
      
      updateQuantity(mockProduct1.id, 5);
      
      const state = useCartStore.getState();
      expect(state.items[0]?.quantity).toBe(5);
      expect(state.error).toBeNull();
    });

    it('当数量小于等于0时应该移除商品', () => {
      const { updateQuantity } = useCartStore.getState();
      
      updateQuantity(mockProduct1.id, 0);
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(0);
    });

    it('当数量超过库存时应该设置错误', () => {
      const { updateQuantity } = useCartStore.getState();
      
      updateQuantity(mockProduct1.id, 15); // 超过库存10
      
      const state = useCartStore.getState();
      expect(state.items[0]?.quantity).toBe(3); // 数量不变
      expect(state.error).toBe('商品库存不足');
    });

    it('更新不存在的商品不应该报错', () => {
      const { updateQuantity } = useCartStore.getState();
      
      updateQuantity('non-existent-id', 5);
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(1); // 原有商品不变
    });
  });

  describe('清空购物车', () => {
    it('应该能清空购物车', () => {
      const { addItem, clearCart } = useCartStore.getState();
      
      // 先添加商品
      addItem(mockProduct1, 2);
      addItem(mockProduct2, 1);
      
      // 清空购物车
      clearCart();
      
      const state = useCartStore.getState();
      expect(state.items).toHaveLength(0);
      expect(state.error).toBeNull();
    });
  });

  describe('购物车显示状态', () => {
    it('应该能切换购物车显示状态', () => {
      const { toggleCart } = useCartStore.getState();
      
      expect(useCartStore.getState().isOpen).toBe(false);
      
      toggleCart();
      expect(useCartStore.getState().isOpen).toBe(true);
      
      toggleCart();
      expect(useCartStore.getState().isOpen).toBe(false);
    });
  });

  describe('计算功能', () => {
    beforeEach(() => {
      const { addItem } = useCartStore.getState();
      addItem(mockProduct1, 2); // 99.99 * 2 = 199.98
      addItem(mockProduct2, 1); // 199.99 * 1 = 199.99
    });

    it('getTotalAmount 应该正确计算总金额', () => {
      const { getTotalAmount } = useCartStore.getState();
      
      const total = getTotalAmount();
      expect(total).toBeCloseTo(399.97, 2);
    });

    it('getTotalItems 应该正确计算商品总数量', () => {
      const { getTotalItems } = useCartStore.getState();
      
      const totalItems = getTotalItems();
      expect(totalItems).toBe(3); // 2 + 1
    });

    it('getItemCount 应该正确返回特定商品数量', () => {
      const { getItemCount } = useCartStore.getState();
      
      expect(getItemCount(mockProduct1.id)).toBe(2);
      expect(getItemCount(mockProduct2.id)).toBe(1);
      expect(getItemCount('non-existent-id')).toBe(0);
    });
  });

  describe('选择器函数', () => {
    beforeEach(() => {
      const { addItem } = useCartStore.getState();
      addItem(mockProduct1, 2);
      addItem(mockProduct2, 1);
    });

    it('getItems 应该返回购物车商品列表', () => {
      const state = useCartStore.getState();
      const items = cartSelectors.getItems(state);
      
      expect(items).toHaveLength(2);
      expect(items[0]?.product.id).toBe(mockProduct1.id);
      expect(items[1]?.product.id).toBe(mockProduct2.id);
    });

    it('getIsEmpty 应该正确判断购物车是否为空', () => {
      const state = useCartStore.getState();
      expect(cartSelectors.getIsEmpty(state)).toBe(false);
      
      // 清空购物车
      useCartStore.getState().clearCart();
      const emptyState = useCartStore.getState();
      expect(cartSelectors.getIsEmpty(emptyState)).toBe(true);
    });

    it('getItemsCount 应该返回购物车商品种类数量', () => {
      const state = useCartStore.getState();
      expect(cartSelectors.getItemsCount(state)).toBe(2);
    });

    it('getFormattedTotal 应该返回格式化的总金额', () => {
      const state = useCartStore.getState();
      const formattedTotal = cartSelectors.getFormattedTotal(state);
      
      expect(formattedTotal).toBe('¥399.97');
    });

    it('getTotalPointsReward 应该正确计算总积分奖励', () => {
      const state = useCartStore.getState();
      const totalPoints = cartSelectors.getTotalPointsReward(state);
      
      expect(totalPoints).toBe(40); // (10 * 2) + (20 * 1)
    });

    it('hasProduct 应该正确判断商品是否在购物车中', () => {
      const state = useCartStore.getState();
      
      expect(cartSelectors.hasProduct(mockProduct1.id)(state)).toBe(true);
      expect(cartSelectors.hasProduct('non-existent-id')(state)).toBe(false);
    });

    it('getCartItem 应该返回指定商品的购物车项', () => {
      const state = useCartStore.getState();
      
      const cartItem = cartSelectors.getCartItem(mockProduct1.id)(state);
      expect(cartItem?.product.id).toBe(mockProduct1.id);
      expect(cartItem?.quantity).toBe(2);
      
      const nonExistentItem = cartSelectors.getCartItem('non-existent-id')(state);
      expect(nonExistentItem).toBeUndefined();
    });
  });
});