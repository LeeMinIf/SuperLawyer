// Copy stage_masters from companyId=1 to companyId=2
require('dotenv').config({ path: '.env' });
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function copyStages() {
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

    console.log('🔌 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database\n');

    // Check current state
    console.log('📊 Current stage_masters status:\n');
    const [before] = await connection.query(`
      SELECT
        companyId,
        CASE
          WHEN companyId = 1 THEN 'Rubix'
          WHEN companyId = 2 THEN 'Asiah & Hisam'
          ELSE 'Unknown'
        END AS company_name,
        COUNT(*) AS total_stages
      FROM stage_masters
      GROUP BY companyId
      ORDER BY companyId
    `);

    before.forEach(row => {
      console.log(`   Company ${row.companyId} (${row.company_name}): ${row.total_stages} stages`);
    });

    // Check if companyId=2 already has stages
    const [existing] = await connection.query(
      'SELECT COUNT(*) as count FROM stage_masters WHERE companyId = 2'
    );

    if (existing[0].count > 0) {
      console.log('\n⚠️  Warning: Asiah & Hisam (companyId=2) already has stages!');
      console.log('   This script will skip copying to avoid duplicates.\n');
      return;
    }

    console.log('\n🚀 Copying stages from Rubix (companyId=1) to Asiah & Hisam (companyId=2)...\n');

    // Execute the copy
    const sqlFile = path.join(process.cwd(), 'database/copy-stages-to-asiah-hisam.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    await connection.query(sql);

    console.log('✅ Stages copied successfully!\n');

    // Verify after copy
    console.log('📊 Updated stage_masters status:\n');
    const [after] = await connection.query(`
      SELECT
        companyId,
        CASE
          WHEN companyId = 1 THEN 'Rubix'
          WHEN companyId = 2 THEN 'Asiah & Hisam'
          ELSE 'Unknown'
        END AS company_name,
        COUNT(*) AS total_stages
      FROM stage_masters
      GROUP BY companyId
      ORDER BY companyId
    `);

    after.forEach(row => {
      console.log(`   Company ${row.companyId} (${row.company_name}): ${row.total_stages} stages`);
    });

    // Show breakdown by category
    console.log('\n📋 Breakdown by category:\n');
    const [breakdown] = await connection.query(`
      SELECT
        companyId,
        CASE
          WHEN companyId = 1 THEN 'Rubix'
          WHEN companyId = 2 THEN 'Asiah & Hisam'
        END AS company_name,
        category,
        COUNT(*) AS stage_count
      FROM stage_masters
      GROUP BY companyId, category
      ORDER BY companyId, category
    `);

    let currentCompany = null;
    breakdown.forEach(row => {
      if (currentCompany !== row.companyId) {
        console.log(`   ${row.company_name}:`);
        currentCompany = row.companyId;
      }
      console.log(`      - ${row.category}: ${row.stage_count} stages`);
    });

    console.log('\n🎉 Copy complete!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed\n');
    }
  }
}

// Run the script
copyStages();
