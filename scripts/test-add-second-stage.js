const mysql = require('mysql2/promise');

async function testAddSecondStage() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  console.log('\n🧪 TESTING: Adding Second Stage (After validation fix)\n');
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

    // Check existing stages
    const [existing] = await connection.execute(`
      SELECT fs.*, sm.stageName, sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder
    `, [file.id]);

    console.log(`\n📊 Existing Stages: ${existing.length}`);
    existing.forEach((s, i) => {
      console.log(`   ${i + 1}. ${s.stageName} - ${s.status}`);
    });

    // Get second stage (Consent & MOT Prep)
    const [stages] = await connection.execute(`
      SELECT * FROM stage_masters
      WHERE companyId = ? AND category = 'CONVEYANCING'
      AND (fileType IS NULL OR fileType LIKE ?)
      ORDER BY sequenceOrder
      LIMIT 2
    `, [file.companyId, `%${file.fileType}%`]);

    if (stages.length < 2) {
      console.log('❌ Not enough stages found');
      await connection.end();
      return;
    }

    const secondStage = stages[1];
    console.log(`\n✅ Second Stage to Add:`);
    console.log(`   ID: ${secondStage.id}`);
    console.log(`   Name: ${secondStage.stageName}`);
    console.log(`   Sequence: ${secondStage.sequenceOrder}`);

    // Check if already exists
    const [dupCheck] = await connection.execute(
      'SELECT * FROM file_stages WHERE fileId = ? AND stageId = ?',
      [file.id, secondStage.id]
    );

    if (dupCheck.length > 0) {
      console.log(`\n⚠️  Stage already exists! Skipping insert.`);
      await connection.end();
      return;
    }

    // VALIDATION CHECK (like API does)
    console.log(`\n🔍 Validation Check:`);

    // Get all stages for validation
    const [allStages] = await connection.execute(`
      SELECT * FROM stage_masters
      WHERE companyId = ? AND category = ?
      AND (fileType IS NULL OR fileType LIKE ?)
      ORDER BY sequenceOrder
    `, [file.companyId, secondStage.category, `%${file.fileType}%`]);

    const newStageIndex = allStages.findIndex(s => s.id === secondStage.id);
    console.log(`   New stage index: ${newStageIndex}`);

    if (newStageIndex > 0) {
      const previousStages = allStages.slice(0, newStageIndex);
      const existingIds = existing.map(e => e.stageId);

      console.log(`   Previous stages needed: ${previousStages.length}`);
      console.log(`   Previous stages IDs: [${previousStages.map(s => s.id).join(', ')}]`);
      console.log(`   Existing stage IDs: [${existingIds.join(', ')}]`);

      let allPreviousExist = true;
      for (const prevStage of previousStages) {
        if (!existingIds.includes(prevStage.id)) {
          console.log(`   ❌ Missing: ${prevStage.stageName}`);
          allPreviousExist = false;
        } else {
          console.log(`   ✅ Exists: ${prevStage.stageName}`);
        }
      }

      if (!allPreviousExist) {
        console.log(`\n❌ VALIDATION FAILED: Cannot add stage yet`);
        await connection.end();
        return;
      }

      console.log(`\n✅ VALIDATION PASSED: Can add stage!`);
    }

    // Insert stage
    console.log(`\n💾 Inserting stage into database...`);
    const [result] = await connection.execute(`
      INSERT INTO file_stages (fileId, stageId, date, status, remarks)
      VALUES (?, ?, ?, ?, ?)
    `, [
      file.id,
      secondStage.id,
      new Date().toISOString().split('T')[0],
      'Completed',
      'Second stage - Consent & MOT preparation completed'
    ]);

    console.log(`✅ Inserted! file_stages ID: ${result.insertId}`);

    // Update currentStageId
    await connection.execute(
      'UPDATE files SET currentStageId = ? WHERE id = ?',
      [secondStage.id, file.id]
    );
    console.log(`✅ Updated file currentStageId to ${secondStage.id}`);

    // Verify
    const [verify] = await connection.execute(`
      SELECT fs.*, sm.stageName
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY fs.createdAt DESC
      LIMIT 1
    `, [file.id]);

    console.log(`\n📊 Latest Stage Verification:`);
    console.log(`   ${verify[0].stageName}`);
    console.log(`   Status: ${verify[0].status}`);
    console.log(`   Date: ${verify[0].date}`);

    console.log('\n' + '='.repeat(80));
    console.log('✅ SUCCESS! Second stage added!\n');
    console.log('💡 Now try adding third stage via the UI!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

testAddSecondStage().catch(console.error);
