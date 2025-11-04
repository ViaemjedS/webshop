# 会员购物网站 (Membership Shopping Website)

基于会员制的购物网站，采用 React + TypeScript + Vite 构建，使用 Supabase 作为后端服务。

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **UI 组件库**: React Vant
- **状态管理**: Zustand
- **路由**: React Router v6
- **HTTP 客户端**: Axios
- **数据库 ORM**: Prisma
- **后端服务**: Supabase (PostgreSQL + Auth)
- **代码质量**: ESLint + Prettier

## 项目结构

```
src/
├── components/          # 共享组件
├── pages/              # 页面组件
│   ├── member/         # 会员页面
│   ├── admin/          # 管理员页面
│   └── auth/           # 认证页面
├── hooks/              # 自定义 Hooks
├── services/           # API 服务
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数
├── stores/             # Zustand 状态管理
├── interceptors/       # Axios 请求拦截器
└── lib/                # 第三方库配置
```

## 开发环境设置

### 1. 安装依赖

```bash
npm install
```

### 2. 环境变量配置

复制 `.env.example` 到 `.env` 并填入实际的配置信息：

```bash
cp .env.example .env
```

需要配置的环境变量：
- `VITE_SUPABASE_URL`: Supabase 项目 URL
- `VITE_SUPABASE_ANON_KEY`: Supabase 匿名密钥
- `DATABASE_URL`: PostgreSQL 数据库连接字符串

### 3. 数据库设置

```bash
# 生成 Prisma 客户端
npm run db:generate

# 推送数据库模式（开发环境）
npm run db:push

# 或者运行迁移（生产环境）
npm run db:migrate
```

### 4. 启动开发服务器

```bash
npm run dev
```

## 可用脚本

- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run preview` - 预览生产构建
- `npm run lint` - 运行 ESLint 检查
- `npm run lint:fix` - 自动修复 ESLint 错误
- `npm run format` - 格式化代码
- `npm run format:check` - 检查代码格式
- `npm run db:generate` - 生成 Prisma 客户端
- `npm run db:push` - 推送数据库模式
- `npm run db:migrate` - 运行数据库迁移
- `npm run db:studio` - 打开 Prisma Studio

## 功能模块

### 会员功能
- 用户注册和登录
- 商品浏览和搜索
- 购物车管理
- 订单管理
- 留言板

### 管理员功能
- 用户管理
- 商品管理
- 订单管理
- 留言板管理

## 开发规范

- 使用 TypeScript 进行类型安全开发
- 遵循 ESLint 和 Prettier 代码规范
- 组件采用函数式组件 + Hooks
- 状态管理使用 Zustand
- API 调用统一使用 Axios 服务层

## 部署

1. 配置生产环境变量
2. 运行 `npm run build` 构建项目
3. 将 `dist` 目录部署到静态文件服务器
4. 配置 Supabase 生产数据库