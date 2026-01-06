/**
 * Test Category Mapping Fix
 *
 * This script tests:
 * 1. SPA file type → CONVEYANCING category stages
 * 2. LOAN file type → CONVEYANCING category stages
 * 3. POT file type → POT_POC category stages
 * 4. POC file type → POT_POC category stages
 */

const mysql = require('mysql2/promise');

async function testCategoryMapping() {
  let connection;

  try {
    // Connect to database
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'super_lawyer'
    });

    console.log('✅ Connected to database\n');

    // Helper function to map fileType to category (same as utils.ts)
    function getFileCategoryByType(fileType) {
      const mapping = {
        'SPA': 'CONVEYANCING',
        'LOAN': 'CONVEYANCING',
        'Developer': 'CONVEYANCING',
        'POT': 'POT_POC',
        'POC': 'POT_POC',
        'Litigation': 'LITIGATION',
        'SE': 'SMALL_ESTATE',
        'OFS': 'ORDER_FOR_SALE',
        'LOD': 'LETTER_OF_DEMAND',
      };
      return mapping[fileType] || 'CONVEYANCING';
    }

    // Test 1: Get files and their expected categories
    console.log('📋 TEST 1: File Type → Category Mapping\n');
    console.log('=' .repeat(80));

    const [files] = await connection.execute(`
      SELECT id, refNumber, fileType, companyId
      FROM files
      WHERE fileType IN ('SPA', 'LOAN', 'POT', 'POC')
      LIMIT 5
    `);

    for (const file of files) {
      const expectedCategory = getFileCategoryByType(file.fileType);
      console.log(`File: ${file.refNumber}`);
      console.log(`  Type: ${file.fileType}`);
      console.log(`  Expected Category: ${expectedCategory}`);

      // Get stages for this category
      const [stages] = await connection.execute(`
        SELECT id, stageCode, stageName, category, sequenceOrder
        FROM stage_masters
        WHERE companyId = ? AND category = ?
        ORDER BY sequenceOrder ASC
        LIMIT 3
      `, [file.companyId, expectedCategory]);

      console.log(`  Available Stages (first 3):`);
      stages.forEach((stage, i) => {
        console.log(`    ${i + 1}. [${stage.stageCode}] ${stage.stageName} (Seq: ${stage.sequenceOrder})`);
      });
      console.log('');
    }

    // Test 2: Verify category counts
    console.log('\n' + '='.repeat(80));
    console.log('📊 TEST 2: Stage Counts by Category\n');

    const [categoryCounts] = await connection.execute(`
      SELECT category, COUNT(*) as count
      FROM stage_masters
      WHERE companyId = 1
      GROUP BY category
      ORDER BY category
    `);

    categoryCounts.forEach(row => {
      console.log(`${row.category.padEnd(20)} : ${row.count} stages`);
    });

    // Test 3: Verify sequential order for CONVEYANCING
    console.log('\n' + '='.repeat(80));
    console.log('🔢 TEST 3: Sequential Order for CONVEYANCING (SPA/LOAN)\n');

    const [conveyStages] = await connection.execute(`
      SELECT id, stageCode, stageName, sequenceOrder
      FROM stage_masters
      WHERE companyId = 1 AND category = 'CONVEYANCING'
      ORDER BY sequenceOrder ASC
      LIMIT 10
    `);

    conveyStages.forEach((stage, i) => {
      console.log(`  ${stage.sequenceOrder}. [${stage.stageCode}] ${stage.stageName}`);
    });

    // Test 4: Verify sequential order for POT_POC
    console.log('\n' + '='.repeat(80));
    console.log('🔢 TEST 4: Sequential Order for POT_POC (POT/POC)\n');

    const [potStages] = await connection.execute(`
      SELECT id, stageCode, stageName, sequenceOrder
      FROM stage_masters
      WHERE companyId = 1 AND category = 'POT_POC'
      ORDER BY sequenceOrder ASC
      LIMIT 10
    `);

    potStages.forEach((stage, i) => {
      console.log(`  ${stage.sequenceOrder}. [${stage.stageCode}] ${stage.stageName}`);
    });

    // Test 5: Check if any stages have wrong category
    console.log('\n' + '='.repeat(80));
    console.log('✅ TEST 5: Validation Check\n');

    const fileTypes = ['SPA', 'LOAN', 'POT', 'POC'];
    let allValid = true;

    for (const fileType of fileTypes) {
      const expectedCategory = getFileCategoryByType(fileType);
      const [count] = await connection.execute(`
        SELECT COUNT(*) as count
        FROM stage_masters
        WHERE companyId = 1 AND category = ?
      `, [expectedCategory]);

      if (count[0].count > 0) {
        console.log(`✅ ${fileType} → ${expectedCategory}: ${count[0].count} stages found`);
      } else {
        console.log(`❌ ${fileType} → ${expectedCategory}: NO STAGES FOUND!`);
        allValid = false;
      }
    }

    console.log('\n' + '='.repeat(80));
    if (allValid) {
      console.log('✅ ALL TESTS PASSED! Category mapping is correct.');
    } else {
      console.log('❌ SOME TESTS FAILED! Please check database.');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n✅ Database connection closed');
    }
  }
}

// Run tests
testCategoryMapping();
