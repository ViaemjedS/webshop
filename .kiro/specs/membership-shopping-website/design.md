# 设计文档

## 概述

基于会员制的购物网站是一个现代化的电商平台，采用前后端分离架构。前端使用 React + TypeScript 构建响应式用户界面，后端使用 Supabase 提供数据库和认证服务，通过 Prisma ORM 进行类型安全的数据库操作。系统支持会员购物和管理员管理两种角色，提供完整的电商功能。

## 架构

### 整体架构

```mermaid
graph TB
    A[React + TypeScript 前端] --> B[Supabase Auth]
    A --> C[Supabase Database]
    A --> D[Prisma Client]
    D --> C
    B --> C
    
    subgraph "前端层"
        E[会员界面]
        F[管理员界面]
        G[共享组件]
    end
    
    subgraph "数据层"
        H[用户表]
        I[商品表]
        J[订单表]
        K[留言表]
    end
    
    A --> E
    A --> F
    A --> G
    C --> H
    C --> I
    C --> J
    C --> K
```

### 技术栈

- **前端框架**: React 18 + TypeScript
- **状态管理**: Zustand (轻量级状态管理)
- **路由**: React Router v6
- **UI 组件库**: React Vant (移动端优先的组件库)
- **HTTP 客户端**: Axios + 请求拦截器
- **数据库 ORM**: Prisma
- **后端服务**: Supabase (PostgreSQL + Auth + Storage)
- **样式**: CSS Modules + React Vant 主题定制
- **构建工具**: Vite
- **代码质量**: ESLint + Prettier + Husky

## 组件和接口

### 前端组件架构

```
src/
├── components/           # 共享组件
│   ├── Layout/          # 布局组件
│   ├── ProductCard/     # 商品卡片
│   ├── OrderItem/       # 订单项
│   └── MessageItem/     # 留言项
├── pages/               # 页面组件
│   ├── member/          # 会员页面
│   │   ├── Home/
│   │   ├── Products/
│   │   ├── Orders/
│   │   └── Messages/
│   ├── admin/           # 管理员页面
│   │   ├── Dashboard/
│   │   ├── UserManagement/
│   │   ├── ProductManagement/
│   │   ├── OrderManagement/
│   │   └── MessageManagement/
│   └── auth/            # 认证页面
│       ├── Login/
│       └── Register/
├── hooks/               # 自定义 Hooks
├── services/            # API 服务 (Axios 封装)
├── types/               # TypeScript 类型定义
├── utils/               # 工具函数
├── stores/              # Zustand 状态管理
└── interceptors/        # Axios 请求拦截器
```

### 核心接口定义

```typescript
// 用户接口
interface User {
  id: string;
  username: string;
  email: string;
  gender: 'male' | 'female' | 'other';
  phone: string;
  password_hash: string;
  register_time: Date;
  total_points: number;
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  role: 'member' | 'admin';
}

// 商品接口
interface Product {
  id: string;
  name: string;
  quantity: number;
  price: number;
  category: string;
  description: string;
  is_recommended: boolean;
  created_at: Date;
  points_reward: number;
  image_url?: string;
}

// 订单接口
interface Order {
  id: string;
  product_id: string;
  user_id: string;
  username: string;
  order_date: Date;
  delivery_address: string;
  payment_method: 'credit_card' | 'alipay' | 'wechat_pay' | 'cash_on_delivery';
  contact_info: string;
  shipping_method: 'standard' | 'express' | 'same_day';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  notes?: string;
  quantity: number;
  total_amount: number;
}

// 留言接口
interface Message {
  id: string;
  user_id: string;
  username: string;
  content: string;
  created_at: Date;
  is_visible: boolean;
}
```

### API 服务层

```typescript
// Axios 实例配置
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

// 认证服务
class AuthService {
  async login(email: string, password: string): Promise<User> {
    return apiClient.post('/auth/login', { email, password });
  }
  
  async register(userData: RegisterData): Promise<User> {
    return apiClient.post('/auth/register', userData);
  }
  
  async logout(): Promise<void> {
    return apiClient.post('/auth/logout');
  }
  
  async getCurrentUser(): Promise<User | null> {
    return apiClient.get('/auth/me');
  }
}

// 商品服务
class ProductService {
  async getProducts(filters?: ProductFilters): Promise<Product[]> {
    return apiClient.get('/products', { params: filters });
  }
  
  async getProductById(id: string): Promise<Product> {
    return apiClient.get(`/products/${id}`);
  }
  
  async createProduct(productData: CreateProductData): Promise<Product> {
    return apiClient.post('/products', productData);
  }
  
  async updateProduct(id: string, updates: UpdateProductData): Promise<Product> {
    return apiClient.put(`/products/${id}`, updates);
  }
  
  async deleteProduct(id: string): Promise<void> {
    return apiClient.delete(`/products/${id}`);
  }
}

// 订单服务
class OrderService {
  async createOrder(orderData: CreateOrderData): Promise<Order> {
    return apiClient.post('/orders', orderData);
  }
  
  async getUserOrders(userId: string): Promise<Order[]> {
    return apiClient.get(`/orders/user/${userId}`);
  }
  
  async getAllOrders(): Promise<Order[]> {
    return apiClient.get('/orders');
  }
  
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    return apiClient.patch(`/orders/${orderId}/status`, { status });
  }
}

// 留言服务
class MessageService {
  async getMessages(): Promise<Message[]> {
    return apiClient.get('/messages');
  }
  
  async createMessage(messageData: CreateMessageData): Promise<Message> {
    return apiClient.post('/messages', messageData);
  }
  
  async deleteMessage(messageId: string): Promise<void> {
    return apiClient.delete(`/messages/${messageId}`);
  }
}
```

## 数据模型

### Prisma Schema

```prisma
// schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  username      String   @unique
  email         String   @unique
  gender        Gender
  phone         String
  password_hash String
  register_time DateTime @default(now())
  total_points  Int      @default(0)
  level         UserLevel @default(BRONZE)
  role          UserRole  @default(MEMBER)
  
  orders        Order[]
  messages      Message[]
  
  @@map("users")
}

model Product {
  id             String   @id @default(cuid())
  name           String
  quantity       Int
  price          Decimal  @db.Decimal(10, 2)
  category       String
  description    String
  is_recommended Boolean  @default(false)
  created_at     DateTime @default(now())
  points_reward  Int      @default(0)
  image_url      String?
  
  orders         Order[]
  
  @@map("products")
}

model Order {
  id               String        @id @default(cuid())
  product_id       String
  user_id          String
  username         String
  order_date       DateTime      @default(now())
  delivery_address String
  payment_method   PaymentMethod
  contact_info     String
  shipping_method  ShippingMethod
  status           OrderStatus   @default(PENDING)
  notes            String?
  quantity         Int
  total_amount     Decimal       @db.Decimal(10, 2)
  
  product          Product       @relation(fields: [product_id], references: [id])
  user             User          @relation(fields: [user_id], references: [id])
  
  @@map("orders")
}

model Message {
  id         String   @id @default(cuid())
  user_id    String
  username   String
  content    String
  created_at DateTime @default(now())
  is_visible Boolean  @default(true)
  
  user       User     @relation(fields: [user_id], references: [id])
  
  @@map("messages")
}

enum Gender {
  MALE
  FEMALE
  OTHER
}

enum UserLevel {
  BRONZE
  SILVER
  GOLD
  PLATINUM
}

enum UserRole {
  MEMBER
  ADMIN
}

enum PaymentMethod {
  CREDIT_CARD
  ALIPAY
  WECHAT_PAY
  CASH_ON_DELIVERY
}

enum ShippingMethod {
  STANDARD
  EXPRESS
  SAME_DAY
}

enum OrderStatus {
  PENDING
  CONFIRMED
  SHIPPED
  DELIVERED
  CANCELLED
}
```

### 数据关系

- 用户与订单：一对多关系
- 用户与留言：一对多关系
- 商品与订单：一对多关系
- 用户等级根据积分自动计算：
  - 青铜级：0-999 积分
  - 白银级：1000-2999 积分
  - 黄金级：3000-4999 积分
  - 白金级：5000+ 积分

## 错误处理

### 前端错误处理策略

1. **网络错误**: 使用 React Error Boundary 捕获组件错误
2. **API 错误**: 统一的 HTTP 错误处理中间件
3. **表单验证**: 实时验证和提交时验证
4. **用户友好提示**: Toast 通知和模态框提示

```typescript
// 错误处理 Hook
const useErrorHandler = () => {
  const showError = (error: Error) => {
    if (error.message.includes('Network')) {
      toast.error('网络连接失败，请检查网络设置');
    } else if (error.message.includes('Unauthorized')) {
      toast.error('登录已过期，请重新登录');
      // 重定向到登录页
    } else {
      toast.error(error.message || '操作失败，请稍后重试');
    }
  };
  
  return { showError };
};
```

### 后端错误处理

1. **数据库错误**: Prisma 错误捕获和转换
2. **认证错误**: Supabase Auth 错误处理
3. **业务逻辑错误**: 自定义错误类型
4. **数据验证错误**: Zod 或 Joi 验证库

## 测试策略

### 单元测试

- **组件测试**: React Testing Library + Jest
- **Hook 测试**: @testing-library/react-hooks
- **工具函数测试**: Jest
- **API 服务测试**: Jest + MSW (Mock Service Worker)

### 集成测试

- **页面流程测试**: Cypress 或 Playwright
- **API 集成测试**: Supertest + 测试数据库
- **认证流程测试**: 端到端测试

### 测试覆盖率目标

- 组件测试覆盖率：> 80%
- 工具函数测试覆盖率：> 90%
- 关键业务流程测试覆盖率：100%

### 测试数据管理

```typescript
// 测试数据工厂
class TestDataFactory {
  static createUser(overrides?: Partial<User>): User {
    return {
      id: 'test-user-1',
      username: 'testuser',
      email: 'test@example.com',
      gender: 'male',
      phone: '13800138000',
      password_hash: 'hashed_password',
      register_time: new Date(),
      total_points: 100,
      level: 'bronze',
      role: 'member',
      ...overrides
    };
  }
  
  static createProduct(overrides?: Partial<Product>): Product {
    return {
      id: 'test-product-1',
      name: '测试商品',
      quantity: 10,
      price: 99.99,
      category: '电子产品',
      description: '这是一个测试商品',
      is_recommended: false,
      created_at: new Date(),
      points_reward: 10,
      ...overrides
    };
  }
}
```

## 性能优化

### 前端性能优化

1. **代码分割**: React.lazy + Suspense 实现路由级别的代码分割
2. **组件优化**: React.memo + useMemo + useCallback
3. **图片优化**: 懒加载 + WebP 格式 + 响应式图片
4. **缓存策略**: React Query 或 SWR 进行数据缓存
5. **打包优化**: Vite 构建优化 + Tree Shaking

### 后端性能优化

1. **数据库优化**: 
   - 为常用查询字段添加索引
   - 使用 Prisma 的 include 和 select 优化查询
   - 实现分页查询避免大量数据传输

2. **缓存策略**:
   - Redis 缓存热门商品数据
   - 浏览器缓存静态资源
   - CDN 加速图片和静态文件

3. **API 优化**:
   - GraphQL 或 REST API 优化
   - 请求合并和批处理
   - 响应数据压缩

## 安全考虑

### 认证与授权

1. **密码安全**: bcrypt 哈希 + 盐值
2. **会话管理**: JWT Token + Refresh Token
3. **角色权限**: 基于角色的访问控制 (RBAC)
4. **API 保护**: 中间件验证用户权限

### 数据安全

1. **输入验证**: 前后端双重验证
2. **SQL 注入防护**: Prisma ORM 自动防护
3. **XSS 防护**: 内容转义和 CSP 策略
4. **CSRF 防护**: CSRF Token 验证

### 隐私保护

1. **数据脱敏**: 敏感信息脱敏显示
2. **日志安全**: 避免记录敏感信息
3. **HTTPS**: 全站 HTTPS 加密传输
4. **数据备份**: 定期数据备份和恢复测试
##
# Zustand 状态管理

```typescript
// 认证状态管理
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  
  login: (user, token) => {
    localStorage.setItem('token', token);
    set({ user, token, isAuthenticated: true });
  },
  
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
  
  updateUser: (updates) => {
    const currentUser = get().user;
    if (currentUser) {
      set({ user: { ...currentUser, ...updates } });
    }
  },
}));

// 购物车状态管理
interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalAmount: () => number;
}

const useCartStore = create<CartState>((set, get) => ({
  items: [],
  
  addItem: (product, quantity) => {
    const items = get().items;
    const existingItem = items.find(item => item.product.id === product.id);
    
    if (existingItem) {
      set({
        items: items.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      });
    } else {
      set({ items: [...items, { product, quantity }] });
    }
  },
  
  removeItem: (productId) => {
    set({ items: get().items.filter(item => item.product.id !== productId) });
  },
  
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    
    set({
      items: get().items.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    });
  },
  
  clearCart: () => set({ items: [] }),
  
  getTotalAmount: () => {
    return get().items.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);
  },
}));

// 应用全局状态管理
interface AppState {
  loading: boolean;
  error: string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const useAppStore = create<AppState>((set) => ({
  loading: false,
  error: null,
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
```

### React Vant 组件使用

```typescript
// 主要使用的 React Vant 组件
import {
  Button,
  Form,
  Field,
  Card,
  List,
  Cell,
  NavBar,
  Tabbar,
  TabbarItem,
  Search,
  Tag,
  Image,
  Grid,
  GridItem,
  Popup,
  ActionSheet,
  Dialog,
  Toast,
  Loading,
  PullRefresh,
  InfiniteScroll,
  Stepper,
  Checkbox,
  Radio,
  Picker,
  DatetimePicker,
  Uploader,
} from 'react-vant';

// 主题定制
const theme = {
  primaryColor: '#1989fa',
  successColor: '#07c160',
  warningColor: '#ff976a',
  dangerColor: '#ee0a24',
  textColor: '#323233',
  backgroundColor: '#f7f8fa',
};
```