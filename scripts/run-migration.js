/**
 * Run Database Migration Script
 * Usage: node scripts/run-migration.js <migration-file>
 * Example: node scripts/run-migration.js 003_add_deleted_at_to_files.sql
 */

const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');

async function runMigration() {
  const migrationFile = process.argv[2];

  if (!migrationFile) {
    console.error('❌ Error: Please provide migration file name');
    console.log('Usage: node scripts/run-migration.js <migration-file>');
    console.log('Example: node scripts/run-migration.js 003_add_deleted_at_to_files.sql');
    process.exit(1);
  }

  const migrationPath = path.join(__dirname, '..', 'database', 'migrations', migrationFile);

  try {
    // Read migration file
    console.log(`📖 Reading migration file: ${migrationFile}`);
    const sql = await fs.readFile(migrationPath, 'utf8');

    // Create database connection
    console.log('🔌 Connecting to database...');
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '', // Laragon default
      database: 'super_lawyer',
      multipleStatements: true
    });

    console.log('✅ Connected to database');

    // Execute migration
    console.log('🚀 Running migration...');
    await connection.query(sql);

    console.log('✅ Migration executed successfully!');
    console.log(`✨ ${migrationFile} has been applied to the database`);

    // Close connection
    await connection.end();
    process.exit(0);

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();
