// Drop and recreate database
const mysql = require('mysql2/promise');

async function resetDatabase() {
  console.log('🗑️  Resetting database...\n');

  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'root'
  });

  try {
    // Drop database if exists
    console.log('⚠️  Dropping super_lawyer database...');
    await connection.query('DROP DATABASE IF EXISTS super_lawyer');
    console.log('✅ Database dropped successfully!\n');

    // Create fresh database
    console.log('📝 Creating fresh super_lawyer database...');
    await connection.query('CREATE DATABASE super_lawyer');
    console.log('✅ Database created successfully!\n');

    await connection.end();

    console.log('🎉 Database reset complete!\n');
    console.log('Next steps:');
    console.log('1. Run: npx prisma db push (to create tables)');
    console.log('2. Run: npm run db:seed (to populate data)');

  } catch (error) {
    console.error('❌ Error:', error.message);
    await connection.end();
    process.exit(1);
  }
}

resetDatabase();
