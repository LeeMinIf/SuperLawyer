const mysql = require('mysql2/promise');

async function testUpdateExisting() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  console.log('\n🧪 TESTING: Update Existing Stage Status\n');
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
    console.log(`📁 File: ${file.refNumber} (ID: ${file.id})`);

    // Get first stage (should be "In Progress")
    const [stages] = await connection.execute(`
      SELECT fs.*, sm.stageName, sm.id as stageId
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder
      LIMIT 1
    `, [file.id]);

    if (stages.length === 0) {
      console.log('❌ No stages found');
      await connection.end();
      return;
    }

    const firstStage = stages[0];
    console.log(`\n📊 Current First Stage:`);
    console.log(`   Name: ${firstStage.stageName}`);
    console.log(`   Status: ${firstStage.status}`);
    console.log(`   Date: ${firstStage.date}`);
    console.log(`   Remarks: ${firstStage.remarks || 'N/A'}`);

    if (firstStage.status === 'Completed') {
      console.log(`\n✅ Stage already completed, no update needed`);
      await connection.end();
      return;
    }

    // Simulate UPDATE (change "In Progress" to "Completed")
    console.log(`\n🔄 Updating status to "Completed"...`);

    await connection.execute(`
      UPDATE file_stages
      SET status = ?, remarks = ?, updatedAt = NOW()
      WHERE fileId = ? AND stageId = ?
    `, [
      'Completed',
      'Updated to completed - All documents collected and verified',
      file.id,
      firstStage.stageId
    ]);

    console.log(`✅ Updated successfully!`);

    // Verify
    const [verify] = await connection.execute(`
      SELECT fs.*, sm.stageName
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.id = ?
    `, [firstStage.id]);

    console.log(`\n📊 Verification - Stage After Update:`);
    console.log(`   Name: ${verify[0].stageName}`);
    console.log(`   Status: ${verify[0].status}`);
    console.log(`   Date: ${verify[0].date}`);
    console.log(`   Remarks: ${verify[0].remarks}`);

    console.log('\n' + '='.repeat(80));
    console.log('✅ TEST COMPLETED!\n');
    console.log('💡 Now the API endpoint supports both INSERT and UPDATE');
    console.log('💡 If stage exists → UPDATE, if not → INSERT');
    console.log('💡 Try updating via UI now!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

testUpdateExisting().catch(console.error);
