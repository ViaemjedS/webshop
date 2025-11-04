import type { 
  User, 
  Product, 
  Order, 
  Message,
  CartItem,
  ProductFilters,
  OrderFilters,
  MessageFilters
} from './database';

// Base store state interface
export interface BaseStoreState {
  loading: boolean;
  error: string | null;
}

// Authentication store types
export interface AuthState extends BaseStoreState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

export interface AuthActions {
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  initialize: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

export interface AuthStore extends AuthState, AuthActions {}

// Shopping cart store types
export interface CartState extends BaseStoreState {
  items: CartItem[];
  isOpen: boolean;
}

export interface CartActions {
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getTotalAmount: () => number;
  getTotalItems: () => number;
  getItemCount: (productId: string) => number;
}

export interface CartStore extends CartState, CartActions {}

// Product store types
export interface ProductState extends BaseStoreState {
  products: Product[];
  currentProduct: Product | null;
  filters: ProductFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  categories: string[];
}

export interface ProductActions {
  setProducts: (products: Product[]) => void;
  setCurrentProduct: (product: Product | null) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  setFilters: (filters: Partial<ProductFilters>) => void;
  clearFilters: () => void;
  setPagination: (pagination: Partial<ProductState['pagination']>) => void;
  setCategories: (categories: string[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchProducts: () => Promise<void>;
  fetchProductById: (id: string) => Promise<void>;
  searchProducts: (query: string) => Promise<void>;
}

export interface ProductStore extends ProductState, ProductActions {}

// Order store types
export interface OrderState extends BaseStoreState {
  orders: Order[];
  currentOrder: Order | null;
  filters: OrderFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface OrderActions {
  setOrders: (orders: Order[]) => void;
  setCurrentOrder: (order: Order | null) => void;
  addOrder: (order: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  removeOrder: (id: string) => void;
  setFilters: (filters: Partial<OrderFilters>) => void;
  clearFilters: () => void;
  setPagination: (pagination: Partial<OrderState['pagination']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchOrders: () => Promise<void>;
  fetchOrderById: (id: string) => Promise<void>;
  createOrder: (orderData: any) => Promise<void>;
}

export interface OrderStore extends OrderState, OrderActions {}

// Message store types
export interface MessageState extends BaseStoreState {
  messages: Message[];
  currentMessage: Message | null;
  filters: MessageFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MessageActions {
  setMessages: (messages: Message[]) => void;
  setCurrentMessage: (message: Message | null) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  removeMessage: (id: string) => void;
  setFilters: (filters: Partial<MessageFilters>) => void;
  clearFilters: () => void;
  setPagination: (pagination: Partial<MessageState['pagination']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchMessages: () => Promise<void>;
  fetchMessageById: (id: string) => Promise<void>;
  createMessage: (content: string) => Promise<void>;
}

export interface MessageStore extends MessageState, MessageActions {}

// User management store types (for admin)
export interface UserManagementState extends BaseStoreState {
  users: User[];
  currentUser: User | null;
  filters: {
    search?: string;
    role?: string;
    level?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserManagementActions {
  setUsers: (users: User[]) => void;
  setCurrentUser: (user: User | null) => void;
  addUser: (user: User) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  removeUser: (id: string) => void;
  setFilters: (filters: Partial<UserManagementState['filters']>) => void;
  clearFilters: () => void;
  setPagination: (pagination: Partial<UserManagementState['pagination']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchUsers: () => Promise<void>;
  fetchUserById: (id: string) => Promise<void>;
  searchUsers: (query: string) => Promise<void>;
}

export interface UserManagementStore extends UserManagementState, UserManagementActions {}

// Global app store types
export interface AppState {
  theme: 'light' | 'dark';
  language: 'zh' | 'en';
  sidebarOpen: boolean;
  notifications: Notification[];
  globalLoading: boolean;
  globalError: string | null;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  timestamp: Date;
}

export interface AppActions {
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (language: 'zh' | 'en') => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  setGlobalLoading: (loading: boolean) => void;
  setGlobalError: (error: string | null) => void;
}

export interface AppStore extends AppState, AppActions {}

// Combined store types for type safety
export interface RootStore {
  auth: AuthStore;
  cart: CartStore;
  product: ProductStore;
  order: OrderStore;
  message: MessageStore;
  userManagement: UserManagementStore;
  app: AppStore;
}

// Store selector types
export type StoreSelector<T, R> = (state: T) => R;
export type AuthSelector<R> = StoreSelector<AuthStore, R>;
export type CartSelector<R> = StoreSelector<CartStore, R>;
export type ProductSelector<R> = StoreSelector<ProductStore, R>;
export type OrderSelector<R> = StoreSelector<OrderStore, R>;
export type MessageSelector<R> = StoreSelector<MessageStore, R>;
export type UserManagementSelector<R> = StoreSelector<UserManagementStore, R>;
export type AppSelector<R> = StoreSelector<AppStore, R>;

// Store action types for middleware
export interface StoreAction {
  type: string;
  payload?: any;
  meta?: {
    timestamp: Date;
    source: string;
  };
}

// Store middleware types
export interface StoreMiddleware<T> {
  (store: T): (next: (action: StoreAction) => void) => (action: StoreAction) => void;
}

// Persistence configuration types
export interface PersistConfig<T> {
  name: string;
  storage: Storage;
  partialize?: (state: T) => Partial<T>;
  onRehydrateStorage?: (state: T) => void;
  version?: number;
  migrate?: (persistedState: any, version: number) => T;
}

// Store devtools configuration
export interface DevtoolsConfig {
  name: string;
  enabled: boolean;
  trace: boolean;
  traceLimit: number;
}