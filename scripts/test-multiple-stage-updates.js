const mysql = require('mysql2/promise');

async function testMultipleStageUpdates() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  console.log('\n🧪 TESTING MULTIPLE STAGE UPDATES (Sequential)\n');
  console.log('=' .repeat(80));

  try {
    // Get file
    const [files] = await connection.execute(`
      SELECT f.*, c.companyId
      FROM files f
      INNER JOIN clients c ON f.clientId = c.id
      WHERE f.refNumber = 'SPA-2024-005'
    `);

    const file = files[0];
    console.log(`\n📁 File: ${file.refNumber} (ID: ${file.id}, CompanyId: ${file.companyId})`);

    // Get available stages for this file
    const [stages] = await connection.execute(`
      SELECT * FROM stage_masters
      WHERE companyId = ?
      AND (fileType IS NULL OR fileType LIKE ?)
      ORDER BY sequenceOrder
      LIMIT 5
    `, [file.companyId, `%${file.fileType}%`]);

    console.log(`\n📋 Available Stages (First 5):`);
    stages.forEach((s, i) => {
      console.log(`   ${i + 1}. [ID: ${s.id}] ${s.stageName} (Seq: ${s.sequenceOrder})`);
    });

    // Simulate adding multiple stages
    console.log('\n\n🔄 SIMULATING: Adding 3 stages sequentially...\n');

    for (let i = 0; i < 3 && i < stages.length; i++) {
      const stage = stages[i];

      console.log(`\n--- Stage ${i + 1} ---`);
      console.log(`Adding: ${stage.stageName}`);

      // Check if stage already exists
      const [existing] = await connection.execute(
        'SELECT * FROM file_stages WHERE fileId = ? AND stageId = ?',
        [file.id, stage.id]
      );

      if (existing.length > 0) {
        console.log(`⚠️  Stage already exists, skipping...`);
        continue;
      }

      // Insert stage
      const [result] = await connection.execute(`
        INSERT INTO file_stages (fileId, stageId, date, status, remarks)
        VALUES (?, ?, ?, ?, ?)
      `, [
        file.id,
        stage.id,
        new Date().toISOString().split('T')[0],
        'Completed',
        `Stage ${i + 1} completed - ${stage.stageName}`
      ]);

      console.log(`✅ Inserted into file_stages (ID: ${result.insertId})`);

      // Update currentStageId
      await connection.execute(
        'UPDATE files SET currentStageId = ? WHERE id = ?',
        [stage.id, file.id]
      );

      console.log(`✅ Updated file currentStageId to ${stage.id}`);

      // Simulate fetching updated file (like API call)
      const [updatedFile] = await connection.execute(`
        SELECT f.*,
               (SELECT COUNT(*) FROM file_stages WHERE fileId = f.id) as stageCount
        FROM files f
        WHERE f.id = ?
      `, [file.id]);

      console.log(`📊 File now has ${updatedFile[0].stageCount} stage(s)`);
    }

    // Final verification
    console.log('\n\n' + '='.repeat(80));
    console.log('📊 FINAL VERIFICATION\n');

    const [finalStages] = await connection.execute(`
      SELECT
        fs.*,
        sm.stageName,
        sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder
    `, [file.id]);

    console.log(`Total stages recorded: ${finalStages.length}\n`);
    finalStages.forEach((s, i) => {
      console.log(`${i + 1}. ${s.stageName}`);
      console.log(`   Status: ${s.status} | Date: ${s.date}`);
      console.log(`   Remarks: ${s.remarks}`);
      console.log('');
    });

    console.log('='.repeat(80));
    console.log('✅ TEST COMPLETED!\n');
    console.log('💡 The form should now accept multiple sequential updates!');
    console.log('💡 Each submit should:');
    console.log('   1. Save to database');
    console.log('   2. Reset form');
    console.log('   3. Fetch updated file data');
    console.log('   4. Update UI with new stage');
    console.log('   5. Ready for next stage update\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

testMultipleStageUpdates().catch(console.error);
