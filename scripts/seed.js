#!/usr/bin/env node
/**
 * Database Seeding Script for Super Lawyer System
 *
 * This script runs the database seed file (database/seed.sql) using native MySQL.
 *
 * Usage:
 *   npm run seed              # Run seed with default settings
 *   npm run seed -- --reset   # Drop, recreate, setup schema, then seed
 *
 * Environment Variables:
 *   DB_HOST     - MySQL host (default: localhost)
 *   DB_PORT     - MySQL port (default: 3306)
 *   DB_USER     - MySQL user (default: root)
 *   DB_PASSWORD - MySQL password (default: empty)
 *   DB_NAME     - Database name (default: super_lawyer)
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Configuration
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || '3306',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'super_lawyer'
};

// Check if --reset flag is passed
const shouldReset = process.argv.includes('--reset');

// Helper function to run MySQL commands
function runMySQL(command, showOutput = true) {
  const mysqlCmd = `mysql -h ${config.host} -P ${config.port} -u ${config.user} ${config.password ? `-p${config.password}` : ''} -e "${command}"`;

  try {
    execSync(mysqlCmd, {
      stdio: showOutput ? 'inherit' : 'pipe',
      cwd: path.join(__dirname, '..')
    });
    return true;
  } catch (error) {
    console.error(`❌ Failed to execute: ${command}`);
    return false;
  }
}

// Helper function to run SQL file
function runSQLFile(filePath, dbName = null) {
  const fullPath = path.join(__dirname, '..', filePath);

  if (!fs.existsSync(fullPath)) {
    console.error(`❌ File not found: ${fullPath}`);
    return false;
  }

  const mysqlCmd = `mysql -h ${config.host} -P ${config.port} -u ${config.user} ${config.password ? `-p${config.password}` : ''} ${dbName ? dbName : ''} < "${fullPath}"`;

  try {
    execSync(mysqlCmd, {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..')
    });
    return true;
  } catch (error) {
    console.error(`❌ Failed to run SQL file: ${filePath}`);
    return false;
  }
}

console.log('🌱 Super Lawyer Database Seeding\n');
console.log(`📍 Host: ${config.host}:${config.port}`);
console.log(`👤 User: ${config.user}`);
console.log(`🗄️  Database: ${config.database}\n`);

if (shouldReset) {
  console.log('🔄 Running FULL RESET (drop, create, schema, seed)...\n');

  // Step 1: Drop database if exists
  console.log('1️⃣  Dropping database if exists...');
  runMySQL(`DROP DATABASE IF EXISTS ${config.database}`);

  // Step 2: Create database
  console.log('2️⃣  Creating database...');
  if (!runMySQL(`CREATE DATABASE ${config.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)) {
    process.exit(1);
  }

  // Step 3: Run schema
  console.log('3️⃣  Running schema.sql...');
  if (!runSQLFile('database/schema.sql', config.database)) {
    process.exit(1);
  }

  // Step 4: Run seed
  console.log('4️⃣  Running seed.sql...');
  if (!runSQLFile('database/seed.sql', config.database)) {
    process.exit(1);
  }

  console.log('\n✅ Database reset and seeding completed successfully!');

} else {
  console.log('🌱 Running seed only (database must exist)...\n');

  // Just run seed
  console.log('📄 Running seed.sql...');
  if (!runSQLFile('database/seed.sql', config.database)) {
    process.exit(1);
  }

  console.log('\n✅ Database seeding completed successfully!');
}

console.log('\n📚 Test Credentials:');
console.log('   SuperAdmin: superadmin@rubix.com');
console.log('   Admin Rubix: admin@rubix.com');
console.log('   Admin Asiah & Hisam: admin@ahs.com');
console.log('   Password (all users): SuperLawyer@2025!');
console.log('\n📖 See database/README.md for more test accounts\n');
