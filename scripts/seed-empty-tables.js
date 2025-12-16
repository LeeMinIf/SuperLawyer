// Seed empty tables automatically
require('dotenv').config({ path: '.env' });
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function seedEmptyTables() {
  let connection;

  try {
    // Parse DATABASE_URL
    const dbUrl = process.env.DATABASE_URL || 'mysql://root:@localhost:3306/super_lawyer';
    const match = dbUrl.match(/mysql:\/\/([^:]+):([^@]*)@([^:]+):(\d+)\/(.+)/);

    const dbConfig = match ? {
      host: match[3],
      user: match[1],
      password: match[2] || '',
      database: match[5],
      port: parseInt(match[4]),
      multipleStatements: true
    } : {
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'super_lawyer',
      multipleStatements: true
    };

    console.log(`🔌 Connecting to database: ${dbConfig.database}@${dbConfig.host}...`);
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database\n');

    // Check table counts
    console.log('📊 Checking table row counts...\n');

    const tablesToCheck = [
      { name: 'subscriptions', seedFile: 'database/seed.sql' },
      { name: 'companies', seedFile: 'database/seed.sql' },
      { name: 'departments', seedFile: 'database/seed.sql' },
      { name: 'users', seedFile: 'database/seed.sql' },
      { name: 'clients', seedFile: 'database/seed.sql' },
      { name: 'stage_masters', seedFile: 'database/seed-stages.sql' },
      { name: 'law_firms', seedFile: 'database/seeds/001_law_firms_branches_safe.sql' },
      { name: 'branches', seedFile: 'database/seeds/001_law_firms_branches_safe.sql' },
      { name: 'ref_number_config', seedFile: 'database/seeds/001_law_firms_branches_safe.sql' },
    ];

    const emptyTables = [];
    const seedFilesNeeded = new Set();

    for (const table of tablesToCheck) {
      try {
        const [rows] = await connection.query(`SELECT COUNT(*) as count FROM ${table.name}`);
        const count = rows[0].count;
        const status = count === 0 ? '❌' : '✅';
        console.log(`${status} ${table.name.padEnd(25)} : ${count} rows`);

        if (count === 0) {
          emptyTables.push(table.name);
          seedFilesNeeded.add(table.seedFile);
        }
      } catch (error) {
        console.log(`⚠️  ${table.name.padEnd(25)} : Error checking - ${error.message}`);
      }
    }

    console.log('\n' + '='.repeat(60));

    if (emptyTables.length === 0) {
      console.log('\n🎉 All tables have data! No seeding needed.\n');
      return;
    }

    console.log(`\n🔍 Found ${emptyTables.length} empty table(s):`);
    emptyTables.forEach(table => console.log(`   - ${table}`));

    const seedFiles = Array.from(seedFilesNeeded);
    console.log(`\n📁 Will run ${seedFiles.length} seed file(s):\n`);
    seedFiles.forEach((file, i) => console.log(`   ${i + 1}. ${file}`));

    console.log('\n🚀 Running seed files...\n');

    // Run seed files
    for (const seedFile of seedFiles) {
      const filePath = path.join(process.cwd(), seedFile);

      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${seedFile}\n`);
        continue;
      }

      console.log(`📝 Running: ${seedFile}...`);

      try {
        const sql = fs.readFileSync(filePath, 'utf8');

        // Execute the entire SQL file at once (handles multi-statement better)
        await connection.query(sql);

        console.log(`✅ Success: ${seedFile}\n`);
      } catch (error) {
        console.log(`❌ Error in ${seedFile}:`);
        console.log(`   ${error.message}\n`);
        // Continue with other files
      }
    }

    // Verify after seeding
    console.log('='.repeat(60));
    console.log('\n🔍 Verifying seeded data...\n');

    for (const table of tablesToCheck) {
      try {
        const [rows] = await connection.query(`SELECT COUNT(*) as count FROM ${table.name}`);
        const count = rows[0].count;
        const wasEmpty = emptyTables.includes(table.name);
        const status = count > 0 ? '✅' : '❌';
        const change = wasEmpty ? ` (was 0, now ${count})` : '';
        console.log(`${status} ${table.name.padEnd(25)} : ${count} rows${change}`);
      } catch (error) {
        console.log(`⚠️  ${table.name.padEnd(25)} : Error checking`);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('🎉 Seeding complete!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed\n');
    }
  }
}

// Run the script
seedEmptyTables();
