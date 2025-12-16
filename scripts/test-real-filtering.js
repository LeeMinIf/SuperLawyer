const mysql = require('mysql2/promise');

async function testRealFiltering() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'super_lawyer'
  });

  console.log('\n🧪 TESTING WITH REAL DATABASE DATA\n');

  // Get stages for Company 2 (Asiah & Hisam)
  const [stages] = await connection.execute(
    'SELECT * FROM stage_masters WHERE companyId = 2 ORDER BY sequenceOrder'
  );

  console.log(`📋 Total stages for Company 2: ${stages.length}`);

  // Simulate selected file
  const selectedFile = {
    fileType: 'SPA',
    refNumber: 'SPA-2024-005',
    companyId: 2
  };

  console.log(`\n📁 Selected File: ${selectedFile.refNumber} (Type: ${selectedFile.fileType})`);

  // Apply NEW filtering logic
  const filtered = stages.filter(stage => {
    // If stage has no specific fileType requirement, it's available for all file types
    if (!stage.fileType) return true;

    // If stage has fileType, check if it matches (support comma-separated values)
    const allowedFileTypes = stage.fileType.split(',').map(ft => ft.trim());
    return allowedFileTypes.includes(selectedFile.fileType);
  });

  console.log(`\n✅ Stages available for SPA files: ${filtered.length} stages`);
  console.log('\nFirst 10 available stages:');
  filtered.slice(0, 10).forEach((s, i) => {
    console.log(`   ${i + 1}. ${s.stageName}`);
    console.log(`      Category: ${s.category} | FileType: ${s.fileType || 'ALL'} | Seq: ${s.sequenceOrder}`);
  });

  // Test with LOAN file
  const loanFiltered = stages.filter(stage => {
    if (!stage.fileType) return true;
    const allowedFileTypes = stage.fileType.split(',').map(ft => ft.trim());
    return allowedFileTypes.includes('LOAN');
  });

  console.log(`\n✅ Stages available for LOAN files: ${loanFiltered.length} stages`);

  // Test with POT file
  const potFiltered = stages.filter(stage => {
    if (!stage.fileType) return true;
    const allowedFileTypes = stage.fileType.split(',').map(ft => ft.trim());
    return allowedFileTypes.includes('POT');
  });

  console.log(`✅ Stages available for POT files: ${potFiltered.length} stages`);

  await connection.end();
}

testRealFiltering().catch(console.error);
