// Test MySQL Connection for Laragon
const mysql = require('mysql2/promise');
require('dotenv').config();

const passwords = ['', 'root', 'mysql', 'admin'];

async function tryConnection(password) {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: password,
    });
    return connection;
  } catch (error) {
    return null;
  }
}

async function testConnection() {
  console.log('🔍 Testing MySQL connection to Laragon...\n');

  let connection = null;
  let correctPassword = null;

  // Try different passwords
  for (const pwd of passwords) {
    console.log(`Trying password: "${pwd || '(empty)'}"`);
    connection = await tryConnection(pwd);
    if (connection) {
      correctPassword = pwd;
      break;
    }
  }

  if (!connection) {
    console.error('\n❌ Could not connect with any common password\n');
    console.log('💡 Troubleshooting:');
    console.log('1. Make sure Laragon is running');
    console.log('2. Start MySQL from Laragon menu');
    console.log('3. Check MySQL password in Laragon -> MySQL -> Password');
    return;
  }

  try {

    console.log('✅ Connected to MySQL successfully!\n');

    // List existing databases
    const [databases] = await connection.query('SHOW DATABASES');
    console.log('📁 Existing databases:');
    databases.forEach(db => console.log(`   - ${db.Database}`));

    // Check if super_lawyer database exists
    const dbExists = databases.some(db => db.Database === 'super_lawyer');

    if (!dbExists) {
      console.log('\n📝 Creating super_lawyer database...');
      await connection.query('CREATE DATABASE super_lawyer');
      console.log('✅ Database created successfully!');
    } else {
      console.log('\n✅ super_lawyer database already exists');
    }

    await connection.end();

    console.log(`\n✨ MySQL is ready for Prisma!`);
    console.log(`\n📝 Update your .env file with:`);
    console.log(`DATABASE_URL="mysql://root:${correctPassword}@localhost:3306/super_lawyer"`);
    console.log('\nNext steps:');
    console.log('1. Run: npx prisma generate');
    console.log('2. Run: npx prisma db push');
    console.log('3. Run: npx prisma db seed (optional)');

  } catch (error) {
    console.error('❌ Error:', error.message);
    await connection.end();
  }
}

testConnection();
