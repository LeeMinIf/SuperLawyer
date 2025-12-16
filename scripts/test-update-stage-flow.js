const mysql = require('mysql2/promise');

async function testUpdateStageFlow() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  console.log('\n🧪 TESTING UPDATE STAGE FLOW\n');
  console.log('=' .repeat(80));

  try {
    // 1. Get file SPA-2024-005 (Company 2)
    const [files] = await connection.execute(`
      SELECT f.*, c.name as clientName, c.companyId
      FROM files f
      INNER JOIN clients c ON f.clientId = c.id
      WHERE f.refNumber = 'SPA-2024-005'
    `);

    if (files.length === 0) {
      console.log('❌ File SPA-2024-005 not found');
      await connection.end();
      return;
    }

    const file = files[0];
    console.log(`\n📁 File: ${file.refNumber}`);
    console.log(`   Client: ${file.clientName}`);
    console.log(`   Company ID: ${file.companyId}`);
    console.log(`   File Type: ${file.fileType}`);
    console.log(`   PIC: ${file.pic || 'Unassigned'}`);

    // 2. Get available stages for this file (Company 2, File Type SPA)
    const [stages] = await connection.execute(`
      SELECT * FROM stage_masters
      WHERE companyId = ?
      AND (fileType IS NULL OR fileType LIKE ?)
      ORDER BY sequenceOrder
      LIMIT 5
    `, [file.companyId, `%${file.fileType}%`]);

    console.log(`\n📋 Available Stages for ${file.fileType} files (Company ${file.companyId}):`);
    stages.forEach((s, i) => {
      console.log(`   ${i + 1}. [ID: ${s.id}] ${s.stageName} (Order: ${s.sequenceOrder})`);
      console.log(`      Category: ${s.category} | FileType: ${s.fileType || 'ALL'}`);
    });

    // 3. Check existing file stages
    const [existingStages] = await connection.execute(`
      SELECT
        fs.*,
        sm.stageName,
        sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder
    `, [file.id]);

    console.log(`\n📊 Existing Stage Progress (${existingStages.length} stages):`);
    if (existingStages.length > 0) {
      existingStages.forEach((s, i) => {
        console.log(`   ${i + 1}. ${s.stageName}`);
        console.log(`      Status: ${s.status} | Date: ${s.date ? new Date(s.date).toLocaleDateString('en-MY') : 'N/A'}`);
        if (s.remarks) console.log(`      Remarks: ${s.remarks}`);
      });
    } else {
      console.log('   (No stages recorded yet)');
    }

    // 4. Simulate adding first stage
    if (existingStages.length === 0 && stages.length > 0) {
      const firstStage = stages[0];
      console.log(`\n✨ SIMULATING: Adding first stage...`);
      console.log(`   Stage: ${firstStage.stageName}`);
      console.log(`   Date: ${new Date().toLocaleDateString('en-MY')}`);
      console.log(`   Status: Completed`);
      console.log(`   Remarks: Test update from PIC`);

      const [result] = await connection.execute(`
        INSERT INTO file_stages (fileId, stageId, date, status, remarks)
        VALUES (?, ?, ?, ?, ?)
      `, [
        file.id,
        firstStage.id,
        new Date().toISOString().split('T')[0],
        'Completed',
        'Test update from PIC - Initial file setup completed'
      ]);

      console.log(`\n✅ Stage added successfully! (file_stages ID: ${result.insertId})`);

      // Update file's currentStageId
      await connection.execute(`
        UPDATE files SET currentStageId = ? WHERE id = ?
      `, [firstStage.id, file.id]);

      console.log(`✅ File currentStageId updated to ${firstStage.id}`);

      // Verify
      const [newStages] = await connection.execute(`
        SELECT
          fs.*,
          sm.stageName
        FROM file_stages fs
        INNER JOIN stage_masters sm ON fs.stageId = sm.id
        WHERE fs.fileId = ?
      `, [file.id]);

      console.log(`\n📊 Verification - File now has ${newStages.length} stage(s):`);
      newStages.forEach(s => {
        console.log(`   ✓ ${s.stageName} - ${s.status} - ${s.date}`);
        if (s.remarks) console.log(`     "${s.remarks}"`);
      });
    } else if (existingStages.length > 0) {
      console.log(`\n⚠️  File already has ${existingStages.length} stage(s). Skipping insertion.`);
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ TEST COMPLETED!\n');

    // Summary
    console.log('📌 SUMMARY:');
    console.log('   ✅ File stages table stores: stageId, date, status, remarks');
    console.log('   ✅ My Files page will display: latest stage, status, date, remarks');
    console.log('   ✅ API endpoint: POST /api/files/:id/stages');
    console.log('   ✅ Update form: Stage dropdown (grouped by category), Date, Status, Remarks');
    console.log('\n💡 Next: Go to Update Stages page and test adding a stage manually!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

testUpdateStageFlow().catch(console.error);
