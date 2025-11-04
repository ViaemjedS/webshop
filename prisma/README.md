# 数据库配置指南

## Supabase 数据库设置

### 1. 创建 Supabase 项目

1. 访问 [Supabase](https://supabase.com) 并创建新项目
2. 记录项目的 URL 和 anon key
3. 记录数据库密码

### 2. 配置环境变量

在 `.env` 文件中更新以下配置：

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Database Configuration
DATABASE_URL="postgresql://postgres:your_password@db.your_project_ref.supabase.co:5432/postgres"
```

### 3. 运行数据库迁移

```bash
# 生成 Prisma Client
npm run db:generate

# 推送 schema 到数据库（开发环境）
npm run db:push

# 或者创建迁移文件（生产环境推荐）
npm run db:migrate

# 运行种子数据
npm run db:seed
```

### 4. 查看数据库

```bash
# 打开 Prisma Studio
npm run db:studio
```

## 数据库模型说明

### 用户表 (User)
- 支持会员和管理员两种角色
- 包含积分和等级系统
- 密码使用 bcrypt 加密存储

### 商品表 (Product)
- 支持商品分类和推荐标识
- 包含库存管理和积分奖励
- 支持商品图片 URL

### 订单表 (Order)
- 关联用户和商品
- 支持多种支付方式和配送方式
- 包含订单状态流转

### 留言表 (Message)
- 关联用户信息
- 支持留言可见性控制
- 按时间倒序显示

## 种子数据

种子数据包含：
- 1个管理员账户 (admin/admin123)
- 2个测试会员账户 (testmember1/member123, testmember2/member123)
- 6个测试商品
- 3个测试订单
- 3条测试留言

## 数据库操作命令

```bash
# 重置数据库（谨慎使用）
npx prisma migrate reset

# 查看数据库状态
npx prisma migrate status

# 部署迁移到生产环境
npx prisma migrate deploy

# 生成新的迁移文件
npx prisma migrate dev --name migration_name
```

## 注意事项

1. **生产环境**: 使用 `prisma migrate deploy` 而不是 `prisma db push`
2. **数据备份**: 定期备份生产数据库
3. **环境隔离**: 开发、测试、生产环境使用不同的数据库
4. **安全性**: 不要在代码中硬编码数据库凭据