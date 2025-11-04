import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始种子数据创建...');

  // 清理现有商品数据（保留用户数据，因为它们通过注册创建）
  await prisma.message.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  console.log('已清理现有商品、订单和留言数据');

  // 创建商品数据
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: 'iPhone 15 Pro',
        quantity: 50,
        price: 7999.0,
        category: '电子产品',
        description: '最新款iPhone，配备A17 Pro芯片，钛金属设计',
        is_recommended: true,
        points_reward: 80,
        image_url: 'https://example.com/iphone15pro.jpg',
      },
    }),
    prisma.product.create({
      data: {
        name: 'MacBook Air M3',
        quantity: 30,
        price: 8999.0,
        category: '电子产品',
        description: '轻薄便携的笔记本电脑，搭载M3芯片',
        is_recommended: true,
        points_reward: 90,
        image_url: 'https://example.com/macbook-air-m3.jpg',
      },
    }),
    prisma.product.create({
      data: {
        name: 'AirPods Pro 2',
        quantity: 100,
        price: 1899.0,
        category: '电子产品',
        description: '主动降噪无线耳机，支持空间音频',
        is_recommended: false,
        points_reward: 19,
        image_url: 'https://example.com/airpods-pro-2.jpg',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Nike Air Max 270',
        quantity: 80,
        price: 899.0,
        category: '运动鞋',
        description: '舒适透气的运动鞋，适合日常穿着',
        is_recommended: false,
        points_reward: 9,
        image_url: 'https://example.com/nike-air-max-270.jpg',
      },
    }),
    prisma.product.create({
      data: {
        name: '小米13 Ultra',
        quantity: 60,
        price: 5999.0,
        category: '电子产品',
        description: '专业摄影手机，徕卡镜头加持',
        is_recommended: true,
        points_reward: 60,
        image_url: 'https://example.com/xiaomi-13-ultra.jpg',
      },
    }),
    prisma.product.create({
      data: {
        name: '戴森V15吸尘器',
        quantity: 25,
        price: 4990.0,
        category: '家电',
        description: '强力吸尘器，激光显尘技术',
        is_recommended: false,
        points_reward: 50,
        image_url: 'https://example.com/dyson-v15.jpg',
      },
    }),
  ]);

  console.log('种子数据创建完成！');
  console.log(`创建了 ${await prisma.product.count()} 个商品`);
  console.log('');
  console.log('注意：用户数据将通过注册流程创建');
  console.log('订单和留言数据将在用户注册后通过应用功能创建');
}

main()
  .catch(e => {
    console.error('种子数据创建失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
