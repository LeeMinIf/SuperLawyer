// Check database schema
const mysql = require('mysql2/promise');

async function checkSchema() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'root',
    database: 'super_lawyer'
  });

  console.log('📋 Checking Properties Table Schema:\n');

  const [columns] = await connection.query(
    'DESCRIBE properties'
  );

  console.log('Current columns in properties table:');
  columns.forEach(col => {
    console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
  });

  console.log('\n📋 Checking Files Table Schema:\n');

  const [fileColumns] = await connection.query(
    'DESCRIBE files'
  );

  console.log('Current columns in files table:');
  fileColumns.forEach(col => {
    console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
  });

  await connection.end();
}

checkSchema().catch(console.error);
