const mysql = require('mysql2/promise');

async function debugUpdateStageIssue() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  console.log('\n🔍 DEBUGGING UPDATE STAGE ISSUE\n');
  console.log('=' .repeat(80));

  try {
    // 1. Check file
    const [files] = await connection.execute(`
      SELECT f.*, c.companyId, c.name as clientName
      FROM files f
      INNER JOIN clients c ON f.clientId = c.id
      WHERE f.refNumber = 'SPA-2024-005'
    `);

    if (files.length === 0) {
      console.log('❌ File not found!');
      await connection.end();
      return;
    }

    const file = files[0];
    console.log(`\n📁 File Details:`);
    console.log(`   ID: ${file.id}`);
    console.log(`   Ref: ${file.refNumber}`);
    console.log(`   Client: ${file.clientName}`);
    console.log(`   Company ID: ${file.companyId}`);
    console.log(`   File Type: ${file.fileType}`);
    console.log(`   Current Stage ID: ${file.currentStageId || 'NULL'}`);

    // 2. Check existing stages for this file
    const [existingStages] = await connection.execute(`
      SELECT
        fs.*,
        sm.stageName,
        sm.sequenceOrder,
        sm.category
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder
    `, [file.id]);

    console.log(`\n📊 Existing Stages: ${existingStages.length}`);
    if (existingStages.length > 0) {
      existingStages.forEach((s, i) => {
        console.log(`   ${i + 1}. [Seq: ${s.sequenceOrder}] ${s.stageName}`);
        console.log(`      Status: ${s.status} | Date: ${s.date}`);
      });
    } else {
      console.log('   (No stages yet)');
    }

    // 3. Get next available stage (following sequence)
    const [allStages] = await connection.execute(`
      SELECT * FROM stage_masters
      WHERE companyId = ?
      AND category = 'CONVEYANCING'
      AND (fileType IS NULL OR fileType LIKE ?)
      ORDER BY sequenceOrder
    `, [file.companyId, `%${file.fileType}%`]);

    console.log(`\n📋 All Available Stages for ${file.fileType}: ${allStages.length}`);

    // Find which stage should be next
    const completedStageIds = existingStages
      .filter(s => s.status === 'Completed')
      .map(s => s.stageId);

    console.log(`\n🔍 Completed Stage IDs: [${completedStageIds.join(', ') || 'none'}]`);

    let nextStage = null;
    for (const stage of allStages) {
      // Check if this stage already exists
      const exists = existingStages.find(es => es.stageId === stage.id);
      if (!exists) {
        nextStage = stage;
        break;
      }
    }

    if (nextStage) {
      console.log(`\n✅ Next Stage Should Be:`);
      console.log(`   ID: ${nextStage.id}`);
      console.log(`   Name: ${nextStage.stageName}`);
      console.log(`   Sequence: ${nextStage.sequenceOrder}`);

      // Check if previous stages are completed (sequential validation)
      const prevStageIndex = allStages.findIndex(s => s.id === nextStage.id);
      if (prevStageIndex > 0) {
        const previousStages = allStages.slice(0, prevStageIndex);
        const allPrevCompleted = previousStages.every(ps =>
          completedStageIds.includes(ps.id)
        );

        if (!allPrevCompleted) {
          console.log(`\n⚠️  WARNING: Sequential Validation Issue!`);
          console.log(`   Not all previous stages are completed.`);
          console.log(`\n   Missing stages:`);
          previousStages.forEach(ps => {
            if (!completedStageIds.includes(ps.id)) {
              console.log(`   - ${ps.stageName} (Seq: ${ps.sequenceOrder})`);
            }
          });
        } else {
          console.log(`\n✅ Sequential validation OK - all previous stages completed`);
        }
      }
    } else {
      console.log(`\n⚠️  All stages already added for this file!`);
    }

    // 4. Check for duplicate prevention
    console.log(`\n🔍 Checking Duplicate Prevention:`);
    if (existingStages.length > 0) {
      const lastStage = existingStages[existingStages.length - 1];
      console.log(`   Last added stage ID: ${lastStage.stageId}`);

      const [dupCheck] = await connection.execute(
        'SELECT COUNT(*) as count FROM file_stages WHERE fileId = ? AND stageId = ?',
        [file.id, lastStage.stageId]
      );
      console.log(`   Duplicate count for last stage: ${dupCheck[0].count}`);

      if (dupCheck[0].count > 1) {
        console.log(`   ⚠️  WARNING: Duplicate stages detected!`);
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('\n💡 TROUBLESHOOTING TIPS:\n');
    console.log('1. Check browser console for API errors (F12)');
    console.log('2. Check Network tab to see if POST /api/files/:id/stages returns 200 or error');
    console.log('3. Verify the stageId being sent matches available stages');
    console.log('4. Check if sequential validation is blocking the request');
    console.log('5. Look for toast error messages in the UI\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

debugUpdateStageIssue().catch(console.error);
