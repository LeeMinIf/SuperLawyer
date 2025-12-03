// Test PostgreSQL Connection
const { Client } = require('pg');

const passwords = ['', 'root', 'postgres', 'admin'];

async function testConnection(password) {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: password,
    database: 'postgres', // Default database
  });

  try {
    await client.connect();
    console.log(`✅ SUCCESS! Password is: "${password || '(empty)'}"`);

    // List databases
    const result = await client.query('SELECT datname FROM pg_database WHERE datistemplate = false;');
    console.log('\n📁 Existing databases:');
    result.rows.forEach(row => console.log(`   - ${row.datname}`));

    await client.end();
    return true;
  } catch (err) {
    console.log(`❌ Failed with password "${password || '(empty)'}": ${err.message}`);
    return false;
  }
}

async function findPassword() {
  console.log('🔍 Testing PostgreSQL passwords...\n');

  for (const pwd of passwords) {
    const success = await testConnection(pwd);
    if (success) {
      console.log('\n✨ Use this DATABASE_URL:');
      console.log(`DATABASE_URL="postgresql://postgres:${pwd}@localhost:5432/super_lawyer"`);
      return;
    }
  }

  console.log('\n⚠️ None of the common passwords worked.');
  console.log('Please check your Laragon PostgreSQL password in:');
  console.log('Laragon -> PostgreSQL -> Change Password');
}

findPassword();
