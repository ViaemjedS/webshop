import type { Gender, PaymentMethod, ShippingMethod } from './database';

// Base form field types
export interface FormField<T = any> {
  value: T;
  error?: string;
  touched: boolean;
  required?: boolean;
}

export interface FormState<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isValid: boolean;
  isSubmitting: boolean;
  isDirty: boolean;
}

// Authentication form types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: Gender;
  phone: string;
  agreeToTerms: boolean;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
  token: string;
}

export interface ChangePasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// User profile form types
export interface UserProfileFormData {
  username: string;
  email: string;
  gender: Gender;
  phone: string;
}

export interface UserPointsFormData {
  points: number;
  reason: string;
}

// Product form types
export interface ProductFormData {
  name: string;
  quantity: number;
  price: number;
  category: string;
  description: string;
  is_recommended: boolean;
  points_reward: number;
  image_url?: string;
}

export interface ProductSearchFormData {
  query: string;
  category: string;
  minPrice: number;
  maxPrice: number;
  isRecommended?: boolean;
}

// Order form types
export interface OrderFormData {
  delivery_address: string;
  payment_method: PaymentMethod;
  contact_info: string;
  shipping_method: ShippingMethod;
  notes?: string;
}

export interface OrderSearchFormData {
  search: string;
  status: string;
  startDate: string;
  endDate: string;
  userId: string;
}

// Message form types
export interface MessageFormData {
  content: string;
}

export interface MessageSearchFormData {
  search: string;
  userId: string;
  isVisible?: boolean;
  startDate: string;
  endDate: string;
}

// Validation rule types
export interface ValidationRule<T = any> {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: T, formData?: any) => string | undefined;
  message?: string;
}

export type ValidationRules<T> = Partial<Record<keyof T, ValidationRule[]>>;

// Form validation schemas
export const loginValidationRules: ValidationRules<LoginFormData> = {
  email: [
    { required: true, message: '邮箱不能为空' },
    { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入有效的邮箱地址' },
  ],
  password: [
    { required: true, message: '密码不能为空' },
    { minLength: 6, message: '密码至少需要6个字符' },
  ],
};

export const registerValidationRules: ValidationRules<RegisterFormData> = {
  username: [
    { required: true, message: '用户名不能为空' },
    { minLength: 2, message: '用户名至少需要2个字符' },
    { maxLength: 20, message: '用户名不能超过20个字符' },
    {
      pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/,
      message: '用户名只能包含字母、数字、下划线和中文',
    },
  ],
  email: [
    { required: true, message: '邮箱不能为空' },
    { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入有效的邮箱地址' },
  ],
  password: [
    { required: true, message: '密码不能为空' },
    { minLength: 6, message: '密码至少需要6个字符' },
    { maxLength: 50, message: '密码不能超过50个字符' },
    { pattern: /^(?=.*[a-zA-Z])(?=.*\d)/, message: '密码必须包含字母和数字' },
  ],
  confirmPassword: [
    { required: true, message: '确认密码不能为空' },
    {
      custom: (value: string, formData?: RegisterFormData) => {
        if (value !== formData?.password) {
          return '两次输入的密码不一致';
        }
        return undefined;
      },
    },
  ],
  phone: [
    { required: true, message: '手机号不能为空' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' },
  ],
  gender: [{ required: true, message: '请选择性别' }],
  agreeToTerms: [{ required: true, message: '请同意用户协议' }],
};

export const productValidationRules: ValidationRules<ProductFormData> = {
  name: [
    { required: true, message: '商品名称不能为空' },
    { minLength: 2, message: '商品名称至少需要2个字符' },
    { maxLength: 100, message: '商品名称不能超过100个字符' },
  ],
  quantity: [
    { required: true, message: '库存数量不能为空' },
    { min: 0, message: '库存数量不能为负数' },
    { max: 999999, message: '库存数量不能超过999999' },
  ],
  price: [
    { required: true, message: '商品价格不能为空' },
    { min: 0.01, message: '商品价格必须大于0' },
    { max: 999999.99, message: '商品价格不能超过999999.99' },
  ],
  category: [
    { required: true, message: '商品分类不能为空' },
    { minLength: 2, message: '商品分类至少需要2个字符' },
    { maxLength: 50, message: '商品分类不能超过50个字符' },
  ],
  description: [
    { required: true, message: '商品描述不能为空' },
    { minLength: 10, message: '商品描述至少需要10个字符' },
    { maxLength: 1000, message: '商品描述不能超过1000个字符' },
  ],
  points_reward: [
    { min: 0, message: '积分奖励不能为负数' },
    { max: 9999, message: '积分奖励不能超过9999' },
  ],
};

export const orderValidationRules: ValidationRules<OrderFormData> = {
  delivery_address: [
    { required: true, message: '配送地址不能为空' },
    { minLength: 10, message: '配送地址至少需要10个字符' },
    { maxLength: 200, message: '配送地址不能超过200个字符' },
  ],
  contact_info: [
    { required: true, message: '联系方式不能为空' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' },
  ],
  notes: [{ maxLength: 500, message: '备注不能超过500个字符' }],
};

export const messageValidationRules: ValidationRules<MessageFormData> = {
  content: [
    { required: true, message: '留言内容不能为空' },
    { minLength: 5, message: '留言内容至少需要5个字符' },
    { maxLength: 500, message: '留言内容不能超过500个字符' },
  ],
};

export const userProfileValidationRules: ValidationRules<UserProfileFormData> =
  {
    username: [
      { required: true, message: '用户名不能为空' },
      { minLength: 2, message: '用户名至少需要2个字符' },
      { maxLength: 20, message: '用户名不能超过20个字符' },
      {
        pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/,
        message: '用户名只能包含字母、数字、下划线和中文',
      },
    ],
    email: [
      { required: true, message: '邮箱不能为空' },
      {
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: '请输入有效的邮箱地址',
      },
    ],
    phone: [
      { required: true, message: '手机号不能为空' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' },
    ],
  };

// Form utility types
export interface FormFieldProps<T = any> {
  name: string;
  value: T;
  error?: string;
  touched?: boolean;
  onChange: (value: T) => void;
  onBlur: () => void;
  required?: boolean;
  disabled?: boolean;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

// Common select options
export const genderOptions: SelectOption<Gender>[] = [
  { label: '男', value: 'MALE' },
  { label: '女', value: 'FEMALE' },
  { label: '其他', value: 'OTHER' },
];

export const paymentMethodOptions: SelectOption<PaymentMethod>[] = [
  { label: '信用卡', value: 'CREDIT_CARD' },
  { label: '支付宝', value: 'ALIPAY' },
  { label: '微信支付', value: 'WECHAT_PAY' },
  { label: '货到付款', value: 'CASH_ON_DELIVERY' },
];

export const shippingMethodOptions: SelectOption<ShippingMethod>[] = [
  { label: '标准配送', value: 'STANDARD' },
  { label: '快速配送', value: 'EXPRESS' },
  { label: '当日达', value: 'SAME_DAY' },
];

export const sortOrderOptions: SelectOption<'asc' | 'desc'>[] = [
  { label: '升序', value: 'asc' },
  { label: '降序', value: 'desc' },
];
