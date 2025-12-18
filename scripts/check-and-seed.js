// Check and seed empty tables
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function checkAndSeed() {
  let connection;

  try {
    // Parse DATABASE_URL or use defaults
    const dbUrl = process.env.DATABASE_URL || 'mysql://root:root@localhost:3306/super_lawyer';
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
      password: 'root',
      database: 'super_lawyer',
      multipleStatements: true
    };

    // Create connection
    connection = await mysql.createConnection(dbConfig);

    console.log('✅ Connected to database\n');

    // Check table counts
    console.log('📊 Checking table row counts...\n');

    const tables = [
      'subscriptions',
      'companies',
      'departments',
      'users',
      'clients',
      'properties',
      'financials',
      'files',
      'stage_masters',
      'file_stages',
      'law_firms',
      'branches',
      'ref_number_config',
      'file_metadata',
      'file_type',
      'import_logs',
      'export_logs',
      'activity_logs'
    ];

    const emptyTables = [];

    for (const table of tables) {
      try {
        const [rows] = await connection.query(`SELECT COUNT(*) as count FROM ${table}`);
        const count = rows[0].count;
        const status = count === 0 ? '❌' : '✅';
        console.log(`${status} ${table.padEnd(20)} : ${count} rows`);

        if (count === 0) {
          emptyTables.push(table);
        }
      } catch (error) {
        console.log(`⚠️  ${table.padEnd(20)} : Table not found`);
      }
    }

    console.log('\n' + '='.repeat(50));

    if (emptyTables.length === 0) {
      console.log('🎉 All tables have data! No seeding needed.');
      return;
    }

    console.log(`\n🔍 Found ${emptyTables.length} empty tables:`);
    emptyTables.forEach(table => console.log(`   - ${table}`));

    // Determine which seed files to run
    const seedFiles = [];

    // Check if core tables are empty
    const coreTables = ['subscriptions', 'companies', 'departments', 'users'];
    const coreEmpty = coreTables.some(t => emptyTables.includes(t));

    if (coreEmpty) {
      seedFiles.push('database/seed.sql');
    }

    if (emptyTables.includes('stage_masters')) {
      seedFiles.push('database/seed-stages.sql');
    }

    if (emptyTables.includes('law_firms') || emptyTables.includes('branches') || emptyTables.includes('ref_number_config')) {
      seedFiles.push('database/seeds/001_law_firms_branches_safe.sql');
    }

    if (seedFiles.length === 0) {
      console.log('\n⚠️  No seed files needed for these empty tables.');
      return;
    }

    console.log(`\n📁 Will run ${seedFiles.length} seed file(s):\n`);
    seedFiles.forEach((file, i) => console.log(`   ${i + 1}. ${file}`));

    console.log('\n🚀 Running seed files...\n');

    // Run seed files
    for (const seedFile of seedFiles) {
      const filePath = path.join(process.cwd(), seedFile);

      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${seedFile}`);
        continue;
      }

      console.log(`📝 Running: ${seedFile}...`);

      try {
        const sql = fs.readFileSync(filePath, 'utf8');
        await connection.query(sql);
        console.log(`✅ Success: ${seedFile}\n`);
      } catch (error) {
        console.log(`❌ Error in ${seedFile}:`);
        console.log(`   ${error.message}\n`);
      }
    }

    // Verify after seeding
    console.log('='.repeat(50));
    console.log('\n🔍 Verifying seeded data...\n');

    for (const table of emptyTables) {
      try {
        const [rows] = await connection.query(`SELECT COUNT(*) as count FROM ${table}`);
        const count = rows[0].count;
        const status = count > 0 ? '✅' : '❌';
        console.log(`${status} ${table.padEnd(20)} : ${count} rows`);
      } catch (error) {
        console.log(`⚠️  ${table.padEnd(20)} : Error checking`);
      }
    }

    console.log('\n🎉 Seeding complete!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the script
checkAndSeed();
