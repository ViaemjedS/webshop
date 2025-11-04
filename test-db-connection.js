import { PrismaClient } from '@prisma/client';

async function testConnection() {
  console.log('正在连接到数据库...');
  const prisma = new PrismaClient();
  
  try {
    // 测试连接
    await prisma.$connect();
    console.log('数据库连接成功！');
    
    // 查询数据库信息
    const tables = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
    console.log('数据库表结构:');
    tables.forEach(table => console.log(`- ${table.table_name}`));
    
    console.log('\n数据库连接测试完成！');
  } catch (error) {
    console.error('数据库连接失败:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();