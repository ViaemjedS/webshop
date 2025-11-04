// Define our own types based on Prisma schema to avoid runtime library issues
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export type UserLevel = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export type UserRole = 'MEMBER' | 'ADMIN';

export type PaymentMethod =
  | 'CREDIT_CARD'
  | 'ALIPAY'
  | 'WECHAT_PAY'
  | 'CASH_ON_DELIVERY';

export type ShippingMethod = 'STANDARD' | 'EXPRESS' | 'SAME_DAY';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

// Define core entity types
export interface User {
  id: string;
  username: string;
  email: string;
  gender: Gender;
  phone: string;
  register_time: Date | string;
  total_points: number;
  level: UserLevel;
  role: UserRole;
}

export interface Product {
  id: string;
  name: string;
  quantity: number;
  price: number;
  category: string;
  description: string;
  is_recommended: boolean;
  created_at: Date;
  points_reward: number;
  image_url: string | null;
}

export interface Order {
  id: string;
  product_id: string;
  user_id: string;
  username: string;
  order_date: Date;
  delivery_address: string;
  payment_method: PaymentMethod;
  contact_info: string;
  shipping_method: ShippingMethod;
  status: OrderStatus;
  notes: string | null;
  quantity: number;
  total_amount: number;
}

export interface Message {
  id: string;
  user_id: string;
  username: string;
  content: string;
  created_at: Date;
  is_visible: boolean;
}

// Extended User type with computed fields
export interface UserWithStats extends User {
  orderCount: number;
  messageCount: number;
  lastLoginDate?: Date;
}

// Extended Product type with computed fields
export interface ProductWithStats extends Product {
  orderCount: number;
  averageRating?: number;
  totalSold: number;
}

// Extended Order type with relations
export interface OrderWithDetails extends Order {
  product: Product;
  user: User;
}

// Extended Message type with relations
export interface MessageWithUser extends Message {
  user: User;
}

// Shopping cart item type
export interface CartItem {
  product: Product;
  quantity: number;
}

// Filter types for database queries
export interface ProductFilters {
  category?: string;
  search?: string;
  isRecommended?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'name' | 'price' | 'created_at' | 'quantity';
  sortOrder?: 'asc' | 'desc';
}

export interface OrderFilters {
  status?: OrderStatus;
  startDate?: Date;
  endDate?: Date;
  userId?: string;
  search?: string;
  sortBy?: 'order_date' | 'total_amount' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface UserFilters {
  role?: UserRole;
  level?: UserLevel;
  search?: string;
  sortBy?: 'username' | 'register_time' | 'total_points';
  sortOrder?: 'asc' | 'desc';
}

export interface MessageFilters {
  userId?: string;
  isVisible?: boolean;
  search?: string;
  startDate?: Date;
  endDate?: Date;
  sortBy?: 'created_at' | 'username';
  sortOrder?: 'asc' | 'desc';
}

// Statistics types
export interface UserStats {
  totalUsers: number;
  newUsersThisMonth: number;
  activeUsers: number;
  levelDistribution: Record<UserLevel, number>;
  roleDistribution: Record<UserRole, number>;
}

export interface ProductStats {
  totalProducts: number;
  lowStockProducts: number;
  recommendedProducts: number;
  categoryDistribution: Record<string, number>;
  totalValue: number;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  statusDistribution: Record<OrderStatus, number>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
}

export interface MessageStats {
  totalMessages: number;
  visibleMessages: number;
  hiddenMessages: number;
  messagesThisMonth: number;
}

// Dashboard data aggregation type
export interface DashboardData {
  userStats: UserStats;
  productStats: ProductStats;
  orderStats: OrderStats;
  messageStats: MessageStats;
  recentOrders: OrderWithDetails[];
  recentMessages: MessageWithUser[];
  topProducts: ProductWithStats[];
}
