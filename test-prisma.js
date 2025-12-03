// Test Prisma Client with MySQL
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testPrisma() {
  console.log('🔍 Testing Prisma Client with MySQL...\n');

  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Connected to MySQL via Prisma successfully!\n');

    // Count records in each table
    const companyCount = await prisma.company.count();
    const subscriptionCount = await prisma.subscription.count();
    const userCount = await prisma.user.count();
    const clientCount = await prisma.client.count();
    const fileCount = await prisma.file.count();
    const propertyCount = await prisma.property.count();
    const financialCount = await prisma.financial.count();
    const stageMasterCount = await prisma.stageMaster.count();
    const fileStageCount = await prisma.fileStage.count();

    console.log('📊 Database Record Counts:');
    console.log(`   Companies: ${companyCount}`);
    console.log(`   Subscriptions: ${subscriptionCount}`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Clients: ${clientCount}`);
    console.log(`   Files: ${fileCount}`);
    console.log(`   Properties: ${propertyCount}`);
    console.log(`   Financials: ${financialCount}`);
    console.log(`   Stage Masters: ${stageMasterCount}`);
    console.log(`   File Stages: ${fileStageCount}`);

    console.log('\n✨ Prisma is working perfectly with MySQL!');
    console.log('\nYou can now:');
    console.log('1. Run seed data: npm run db:seed');
    console.log('2. Start the Next.js app: npm run dev');
    console.log('3. Build APIs using Prisma Client');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testPrisma();
