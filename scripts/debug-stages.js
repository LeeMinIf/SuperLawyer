const mysql = require('mysql2/promise');

async function debugStages() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  console.log('\n=== DEBUGGING UPDATE STAGES PAGE ===\n');

  // 1. Check the logged in user (Tom Conveyancing PIC - Company 2)
  const [user] = await connection.execute(
    `SELECT u.*, d.name as deptName, c.name as companyName
     FROM users u
     LEFT JOIN departments d ON u.departmentId = d.id
     LEFT JOIN companies c ON u.companyId = c.id
     WHERE u.email = 'pic.convey@ahs.com'`
  );

  console.log('👤 Current User (Tom Conveyancing PIC):');
  console.log(`   Name: ${user[0].name}`);
  console.log(`   Company: ${user[0].companyName} (ID: ${user[0].companyId})`);
  console.log(`   Department: ${user[0].deptName}`);
  console.log(`   Role: ${user[0].role}`);

  const companyId = user[0].companyId;

  // 2. Check stages for this company
  const [allStages] = await connection.execute(
    `SELECT * FROM stage_masters WHERE companyId = ? ORDER BY sequenceOrder`,
    [companyId]
  );

  console.log(`\n\n📋 All Stages for Company ${companyId} (${user[0].companyName}): ${allStages.length} stages`);

  // 3. Check stages that match SPA file type
  const [spaStages] = await connection.execute(
    `SELECT * FROM stage_masters
     WHERE companyId = ?
     AND (fileType IS NULL OR fileType = '' OR fileType LIKE '%SPA%')
     ORDER BY sequenceOrder`,
    [companyId]
  );

  console.log(`\n📋 Stages for SPA files: ${spaStages.length} stages`);
  console.log('\nFirst 10 SPA stages:');
  spaStages.slice(0, 10).forEach((s, i) => {
    console.log(`   ${i + 1}. ${s.stageName}`);
    console.log(`      ID: ${s.id} | Category: ${s.category} | FileType: ${s.fileType || 'ALL'} | Seq: ${s.sequenceOrder}`);
  });

  // 4. Check what the API would return (simulate API call)
  const [apiStages] = await connection.execute(
    `SELECT * FROM stage_masters WHERE companyId = ? ORDER BY sequenceOrder`,
    [companyId]
  );

  console.log(`\n\n🔍 What API /api/stages returns for Company ${companyId}: ${apiStages.length} stages`);

  // 5. Test file type filtering logic (what frontend does)
  const fileType = 'SPA';
  const filtered = apiStages.filter(stage => {
    if (stage.fileType && stage.fileType !== fileType) {
      return false;
    }
    return true;
  });

  console.log(`\n🔍 After frontend filtering for fileType="${fileType}": ${filtered.length} stages`);

  // 6. Check the fileType values
  console.log('\n📊 FileType values in stage_masters (Company 2):');
  const fileTypes = {};
  apiStages.forEach(s => {
    const ft = s.fileType || 'NULL/EMPTY';
    if (!fileTypes[ft]) fileTypes[ft] = 0;
    fileTypes[ft]++;
  });
  Object.entries(fileTypes).forEach(([ft, count]) => {
    console.log(`   ${ft}: ${count} stages`);
  });

  await connection.end();
}

debugStages().catch(console.error);
