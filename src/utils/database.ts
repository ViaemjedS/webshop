import { UserLevel } from '@prisma/client';

/**
 * 根据积分计算用户等级
 * @param points 用户积分
 * @returns 用户等级
 */
export function calculateUserLevel(points: number): UserLevel {
  if (points >= 5000) return 'PLATINUM';
  if (points >= 3000) return 'GOLD';
  if (points >= 1000) return 'SILVER';
  return 'BRONZE';
}

/**
 * 获取等级对应的积分范围
 * @param level 用户等级
 * @returns 积分范围 [最小值, 最大值]
 */
export function getLevelPointsRange(level: UserLevel): [number, number] {
  switch (level) {
    case 'BRONZE':
      return [0, 999];
    case 'SILVER':
      return [1000, 2999];
    case 'GOLD':
      return [3000, 4999];
    case 'PLATINUM':
      return [5000, Infinity];
    default:
      return [0, 999];
  }
}

/**
 * 获取等级显示名称
 * @param level 用户等级
 * @returns 等级中文名称
 */
export function getLevelDisplayName(level: UserLevel): string {
  const levelNames = {
    BRONZE: '青铜会员',
    SILVER: '白银会员',
    GOLD: '黄金会员',
    PLATINUM: '白金会员',
  };
  return levelNames[level];
}

/**
 * 计算商品购买获得的积分
 * @param price 商品价格
 * @param baseRate 基础积分比例 (默认 1%)
 * @returns 获得的积分数
 */
export function calculatePointsReward(price: number, baseRate: number = 0.01): number {
  return Math.floor(price * baseRate);
}

/**
 * 格式化价格显示
 * @param price 价格
 * @returns 格式化后的价格字符串
 */
export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`;
}

/**
 * 格式化日期显示
 * @param date 日期
 * @returns 格式化后的日期字符串
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * 生成订单号
 * @returns 唯一订单号
 */
export function generateOrderNumber(): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD${timestamp}${random}`;
}

/**
 * 验证邮箱格式
 * @param email 邮箱地址
 * @returns 是否有效
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 验证手机号格式
 * @param phone 手机号
 * @returns 是否有效
 */
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/**
 * 验证密码强度
 * @param password 密码
 * @returns 验证结果
 */
export function validatePassword(password: string): {
  isValid: boolean;
  message: string;
} {
  if (password.length < 6) {
    return { isValid: false, message: '密码长度至少6位' };
  }
  if (password.length > 20) {
    return { isValid: false, message: '密码长度不能超过20位' };
  }
  if (!/[a-zA-Z]/.test(password)) {
    return { isValid: false, message: '密码必须包含字母' };
  }
  if (!/\d/.test(password)) {
    return { isValid: false, message: '密码必须包含数字' };
  }
  return { isValid: true, message: '密码强度合格' };
}