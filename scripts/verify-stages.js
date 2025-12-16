const mysql = require('mysql2/promise');
async function verify() {
  const conn = await mysql.createConnection({
    host: 'localhost', user: 'root', password: '', database: 'super_lawyer'
  });
  const [stages] = await conn.execute(`
    SELECT fs.id, sm.stageName, fs.status, DATE_FORMAT(fs.date, '%Y-%m-%d') as date, fs.remarks
    FROM file_stages fs
    INNER JOIN stage_masters sm ON fs.stageId = sm.id
    WHERE fs.fileId = (SELECT id FROM files WHERE refNumber = 'SPA-2024-005')
    ORDER BY sm.sequenceOrder
  `);
  console.log('\n📊 File Stages for SPA-2024-005:\n');
  stages.forEach((s, i) => {
    console.log(`${i+1}. ${s.stageName}`);
    console.log(`   Status: ${s.status} | Date: ${s.date}`);
    if (s.remarks) console.log(`   Remarks: ${s.remarks}`);
    console.log('');
  });
  console.log(`✅ Total: ${stages.length} stages\n`);
  await conn.end();
}
verify();
