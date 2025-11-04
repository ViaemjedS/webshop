# TypeScript 类型定义文档

本目录包含了会员制购物网站项目的所有 TypeScript 类型定义。

## 文件结构

### `index.ts`
- 主要导出文件，重新导出所有其他类型模块
- 提供统一的类型导入入口

### `database.ts`
- 核心数据模型类型定义
- 重新导出 Prisma 生成的类型
- 扩展类型（带统计信息的用户、商品等）
- 数据库查询过滤器类型
- 统计数据类型

### `api.ts`
- API 请求和响应类型定义
- 认证相关 API 类型
- 用户、商品、订单、留言的 CRUD API 类型
- 文件上传、批量操作、导出等 API 类型
- 错误响应类型

### `forms.ts`
- 表单数据类型定义
- 表单验证规则类型
- 预定义的验证规则集合
- 表单字段属性类型
- 下拉选项类型和常用选项数据

### `stores.ts`
- Zustand 状态管理类型定义
- 各个 store 的状态和操作类型
- 全局应用状态类型
- 中间件和持久化配置类型

## 主要类型分类

### 核心数据类型
- `User` - 用户信息
- `Product` - 商品信息
- `Order` - 订单信息
- `Message` - 留言信息
- `CartItem` - 购物车项目

### 扩展类型
- `UserWithStats` - 带统计信息的用户
- `ProductWithStats` - 带统计信息的商品
- `OrderWithDetails` - 带关联信息的订单
- `MessageWithUser` - 带用户信息的留言

### API 类型
- 请求类型：`*Request`
- 响应类型：`*Response`
- 通用响应：`ApiResponse<T>`
- 分页响应：`PaginatedResponse<T>`

### 表单类型
- 表单数据：`*FormData`
- 验证规则：`ValidationRule<T>`
- 表单状态：`FormState<T>`

### Store 类型
- 状态类型：`*State`
- 操作类型：`*Actions`
- 完整 Store：`*Store`

## 使用示例

```typescript
// 导入类型
import type { 
  User, 
  Product, 
  LoginFormData, 
  AuthStore,
  ApiResponse 
} from '@/types';

// 使用 API 响应类型
const handleLogin = async (data: LoginFormData): Promise<ApiResponse<User>> => {
  // 实现登录逻辑
};

// 使用 Store 类型
const useAuthStore = create<AuthStore>((set, get) => ({
  // Store 实现
}));
```

## 验证规则

项目包含了完整的表单验证规则定义：

- 用户注册验证
- 用户登录验证
- 商品信息验证
- 订单信息验证
- 留言内容验证
- 用户资料验证

所有验证规则都支持中文错误消息，并包含常见的验证场景（必填、长度、格式、自定义验证等）。

## 类型安全

所有类型定义都确保了：

1. **编译时类型检查** - 防止类型错误
2. **智能提示** - IDE 自动完成和提示
3. **重构安全** - 类型变更时的自动检测
4. **文档化** - 类型即文档，清晰的接口定义

## 扩展指南

添加新类型时请遵循以下规范：

1. 在相应的模块文件中定义类型
2. 通过 `index.ts` 导出新类型
3. 为复杂类型添加 JSDoc 注释
4. 保持命名一致性（Request/Response、FormData、Store 等后缀）
5. 运行 `npx tsc --noEmit` 确保类型正确