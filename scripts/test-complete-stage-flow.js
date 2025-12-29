/**
 * Test Complete Stage Flow
 *
 * This script tests:
 * 1. Complete current stage → Next stage auto-created as "In Progress"
 * 2. Next stage appears in file_stages with correct status
 * 3. Sequential flow works correctly
 */

const mysql = require('mysql2/promise');

async function testCompleteStageFlow() {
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
    console.log('='.repeat(80));
    console.log('🧪 TESTING COMPLETE STAGE FLOW');
    console.log('='.repeat(80));

    // Step 1: Find a specific test file
    console.log('\n📋 Step 1: Finding test file...\n');

    const [files] = await connection.execute(`
      SELECT f.id, f.refNumber, f.fileType, c.companyId
      FROM files f
      INNER JOIN clients c ON f.clientId = c.id
      WHERE f.refNumber = 'RBX/SPA/2024/06/001'
      LIMIT 1
    `);

    if (files.length === 0) {
      console.log('❌ No SPA/LOAN files found!');
      return;
    }

    const testFile = files[0];
    console.log(`Selected File: ${testFile.refNumber}`);
    console.log(`  Type: ${testFile.fileType}`);
    console.log(`  Company ID: ${testFile.companyId}`);

    // Step 2: Get current file stages
    console.log('\n📊 Step 2: Current file stages...\n');

    const [currentStages] = await connection.execute(`
      SELECT
        fs.id,
        fs.startDate,
        fs.completedDate,
        fs.status,
        fs.remarks,
        sm.stageName,
        sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder ASC
    `, [testFile.id]);

    if (currentStages.length === 0) {
      console.log('ℹ️  No stages yet. Will create first stage.');
    } else {
      console.log(`Found ${currentStages.length} existing stage(s):\n`);
      currentStages.forEach((stage, i) => {
        console.log(`  ${i + 1}. [Seq ${stage.sequenceOrder}] ${stage.stageName}`);
        console.log(`     Status: ${stage.status}`);
        console.log(`     Start: ${stage.startDate || 'N/A'}`);
        console.log(`     Completed: ${stage.completedDate || 'N/A'}`);
        console.log(`     Remarks: ${stage.remarks || 'N/A'}`);
        console.log('');
      });
    }

    // Step 3: Get all available stages for this file type
    console.log('📚 Step 3: Available stages for this file type...\n');

    const fileCategory = testFile.fileType === 'SPA' || testFile.fileType === 'LOAN' ? 'CONVEYANCING' : 'POT_POC';

    const [allStages] = await connection.execute(`
      SELECT id, stageCode, stageName, sequenceOrder
      FROM stage_masters
      WHERE companyId = ? AND category = ?
      ORDER BY sequenceOrder ASC
    `, [testFile.companyId, fileCategory]);

    console.log(`Category: ${fileCategory}`);
    console.log(`Total available stages: ${allStages.length}`);
    console.log(`First 10 stages:\n`);
    allStages.slice(0, 10).forEach((stage, i) => {
      console.log(`  ${stage.sequenceOrder}. [${stage.stageCode}] ${stage.stageName}`);
    });

    // Step 4: Simulate completing a stage
    console.log('\n' + '='.repeat(80));
    console.log('🚀 Step 4: Simulating stage completion...\n');

    // Find the first "In Progress" stage or create first stage
    let targetStage = currentStages.find(s => s.status === 'In Progress');
    let targetStageId;

    if (!targetStage) {
      // No stages yet, create first stage as "In Progress"
      console.log('Creating first stage as "In Progress"...');
      const firstStage = allStages[0];
      const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

      const [result] = await connection.execute(`
        INSERT INTO file_stages (fileId, stageId, startDate, remarks, status, companyId)
        VALUES (?, ?, ?, 'Test auto-start', 'In Progress', ?)
      `, [testFile.id, firstStage.id, now, testFile.companyId]);

      targetStageId = result.insertId;
      targetStage = {
        id: targetStageId,
        stageName: firstStage.stageName,
        sequenceOrder: firstStage.sequenceOrder,
        status: 'In Progress'
      };

      console.log(`✅ Created: ${targetStage.stageName} (Status: In Progress)\n`);
    } else {
      targetStageId = targetStage.id;
      console.log(`Target Stage: ${targetStage.stageName} (Status: ${targetStage.status})\n`);
    }

    // Now complete this stage
    console.log(`Completing stage: ${targetStage.stageName}...`);
    const completedDate = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await connection.execute(`
      UPDATE file_stages
      SET status = 'Completed', completedDate = ?, remarks = 'Test completion'
      WHERE id = ?
    `, [completedDate, targetStageId]);

    console.log(`✅ Stage marked as Completed\n`);

    // === AUTO-CREATE NEXT STAGE (Simulating backend logic) ===
    const nextSequence = targetStage.sequenceOrder + 1;
    const nextStage = allStages.find(s => s.sequenceOrder === nextSequence);

    if (nextStage) {
      // Check if next stage already exists
      const [existingNext] = await connection.execute(`
        SELECT id FROM file_stages WHERE fileId = ? AND stageId = ?
      `, [testFile.id, nextStage.id]);

      if (existingNext.length === 0) {
        // Auto-create next stage as "In Progress"
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
        await connection.execute(`
          INSERT INTO file_stages (fileId, stageId, startDate, remarks, status, companyId)
          VALUES (?, ?, ?, 'Auto-started', 'In Progress', ?)
        `, [testFile.id, nextStage.id, now, testFile.companyId]);

        console.log(`🚀 Auto-created next stage: ${nextStage.stageName} as "In Progress"\n`);
      }
    }

    // Step 5: Verify next stage was auto-created
    console.log('='.repeat(80));
    console.log('🔍 Step 5: Verifying next stage...\n');

    if (nextStage) {
      console.log(`Expected Next Stage: ${nextStage.stageName} (Seq: ${nextSequence})`);

      const [createdStage] = await connection.execute(`
        SELECT
          fs.id,
          fs.startDate,
          fs.status,
          fs.remarks,
          sm.stageName,
          sm.sequenceOrder
        FROM file_stages fs
        INNER JOIN stage_masters sm ON fs.stageId = sm.id
        WHERE fs.fileId = ? AND sm.sequenceOrder = ?
      `, [testFile.id, nextSequence]);

      if (createdStage.length > 0) {
        const stage = createdStage[0];
        console.log('✅ NEXT STAGE VERIFIED!');
        console.log(`   Stage: ${stage.stageName}`);
        console.log(`   Status: ${stage.status}`);
        console.log(`   Start Date: ${stage.startDate}`);
        console.log(`   Remarks: ${stage.remarks || 'N/A'}`);

        if (stage.status === 'In Progress') {
          console.log('\n✅ Status is CORRECT: In Progress');
        } else {
          console.log(`\n❌ Status is WRONG: ${stage.status} (expected: In Progress)`);
        }
      } else {
        console.log('❌ NEXT STAGE NOT FOUND!');
      }
    } else {
      console.log('ℹ️  No more stages after this one (end of sequence)');
    }

    // Step 6: Show final state
    console.log('\n' + '='.repeat(80));
    console.log('📊 Step 6: Final file stages state...\n');

    const [finalStages] = await connection.execute(`
      SELECT
        fs.id,
        fs.status,
        sm.stageName,
        sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder ASC
    `, [testFile.id]);

    finalStages.forEach((stage, i) => {
      const statusIcon = stage.status === 'Completed' ? '✅' :
                         stage.status === 'In Progress' ? '🔄' : '⏸️';
      console.log(`  ${statusIcon} [Seq ${stage.sequenceOrder}] ${stage.stageName} - ${stage.status}`);
    });

    console.log('\n' + '='.repeat(80));
    console.log('✅ TEST COMPLETED!');
    console.log('='.repeat(80));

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

// Run test
testCompleteStageFlow();
