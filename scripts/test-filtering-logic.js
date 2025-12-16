// Test the new filtering logic

const stageMasters = [
  { id: 58, stageName: 'Initial File Opening & Setup', fileType: 'SPA,LOAN', category: 'CONVEYANCING' },
  { id: 59, stageName: 'Consent & MOT Prep', fileType: 'SPA,LOAN', category: 'CONVEYANCING' },
  { id: 62, stageName: 'Loan Agreement Execution', fileType: 'LOAN', category: 'CONVEYANCING' },
  { id: 75, stageName: 'Request Docs (Client)', fileType: 'POT,POC', category: 'POT_POC' },
  { id: 87, stageName: 'Meeting Determination', fileType: 'SE', category: 'SMALL_ESTATE' },
];

const selectedFile = {
  fileType: 'SPA',
  refNumber: 'SPA-2024-005'
};

console.log('\n🧪 Testing New Filtering Logic\n');
console.log('Selected File Type:', selectedFile.fileType);
console.log('\nStages before filtering:', stageMasters.length);

// NEW LOGIC
const filtered = stageMasters.filter(stage => {
  // If stage has no specific fileType requirement, it's available for all file types
  if (!stage.fileType) return true;

  // If stage has fileType, check if it matches (support comma-separated values)
  const allowedFileTypes = stage.fileType.split(',').map(ft => ft.trim());
  return allowedFileTypes.includes(selectedFile.fileType);
});

console.log('Stages after filtering:', filtered.length);
console.log('\nFiltered stages:');
filtered.forEach(s => {
  console.log(`  ✅ ${s.stageName} (fileType: ${s.fileType})`);
});

console.log('\nExcluded stages:');
stageMasters.filter(s => !filtered.includes(s)).forEach(s => {
  console.log(`  ❌ ${s.stageName} (fileType: ${s.fileType})`);
});

console.log('\n✨ Expected: 2 stages (SPA,LOAN stages)');
console.log(`✨ Actual: ${filtered.length} stages`);
console.log(filtered.length === 2 ? '✅ TEST PASSED!' : '❌ TEST FAILED!');
