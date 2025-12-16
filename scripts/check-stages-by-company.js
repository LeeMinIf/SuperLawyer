const mysql = require('mysql2/promise');

async function checkStages() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  const [stages] = await connection.execute(
    'SELECT id, stageCode, stageName, category, fileType, companyId FROM stage_masters ORDER BY companyId, sequenceOrder'
  );

  console.log('\n📋 Stages by Company:\n');

  // Group by company
  const byCompany = {};
  stages.forEach(s => {
    if (!byCompany[s.companyId]) byCompany[s.companyId] = [];
    byCompany[s.companyId].push(s);
  });

  for (const [companyId, companyStages] of Object.entries(byCompany)) {
    console.log(`\n🏢 Company ID: ${companyId} (${companyStages.length} stages)`);
    console.log('-'.repeat(80));

    companyStages.forEach(s => {
      console.log(`  ${s.id}: ${s.stageName} (${s.category}) - ${s.fileType || 'ALL'}`);
    });
  }

  // Get company names
  const [companies] = await connection.execute('SELECT id, name FROM companies');
  console.log('\n\n📌 Company Reference:');
  companies.forEach(c => {
    const stageCount = byCompany[c.id]?.length || 0;
    console.log(`  Company ${c.id}: ${c.name} - ${stageCount} stages`);
  });

  await connection.end();
}

checkStages().catch(console.error);
