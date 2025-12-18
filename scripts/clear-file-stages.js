/**
 * Clear all file_stages data
 * Run: node scripts/clear-file-stages.js
 */

const mysql = require('mysql2/promise');

async function clearFileStages() {
  let connection;

  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'super_lawyer'
    });

    console.log('🔌 Connected to database');

    // Delete all file_stages
    const [result] = await connection.execute('DELETE FROM file_stages');

    console.log(`✅ Deleted ${result.affectedRows} records from file_stages`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Connection closed');
    }
  }
}

clearFileStages();
