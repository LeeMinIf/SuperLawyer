// Review Excel file structure
const XLSX = require('xlsx');

const filePath = 'C:\\Users\\User\\Downloads\\𝟮𝟬𝟮𝟰 - 𝗙𝗜𝗟𝗘 𝗔𝗦𝗜𝗔𝗛 & 𝗛𝗜𝗦𝗔𝗠.xlsx';

console.log('📊 Reading Excel file...\n');

try {
  const workbook = XLSX.readFile(filePath);

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📋 EXCEL FILE STRUCTURE');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log(`Total Sheets: ${workbook.SheetNames.length}\n`);

  workbook.SheetNames.forEach((sheetName, index) => {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Sheet ${index + 1}: "${sheetName}"`);
    console.log('='.repeat(60));

    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    // Get headers (first row)
    const headers = jsonData[0] || [];
    console.log(`\n📌 Total Rows: ${jsonData.length - 1} (excluding header)`);
    console.log(`📌 Total Columns: ${headers.length}`);

    console.log('\n📋 COLUMN HEADERS:');
    console.log('─'.repeat(60));
    headers.forEach((header, i) => {
      console.log(`  ${(i + 1).toString().padStart(2, '0')}. ${header || '(empty)'}`);
    });

    // Show first 3 data rows
    console.log('\n📄 SAMPLE DATA (First 3 rows):');
    console.log('─'.repeat(60));
    for (let i = 1; i <= Math.min(3, jsonData.length - 1); i++) {
      console.log(`\nRow ${i}:`);
      const row = jsonData[i];
      headers.forEach((header, colIndex) => {
        const value = row[colIndex] || '(empty)';
        console.log(`  ${header}: ${value}`);
      });
    }
  });

  console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Review Complete');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

} catch (error) {
  console.error('❌ Error reading file:', error.message);
  process.exit(1);
}
