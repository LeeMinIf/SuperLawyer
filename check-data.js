// Check database data
const mysql = require('mysql2/promise');

async function checkData() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'root',
    database: 'super_lawyer'
  });

  console.log('📊 Checking Properties Table Data:\n');

  const [properties] = await connection.query('SELECT * FROM properties LIMIT 5');

  if (properties.length === 0) {
    console.log('⚠️ No properties found in database!');
  } else {
    console.log(`Found ${properties.length} properties:\n`);
    properties.forEach((prop, index) => {
      console.log(`Property ${index + 1}:`);
      console.log(`  ID: ${prop.id}`);
      console.log(`  Address: ${prop.propertyAddress}`);
      console.log(`  Type: ${prop.propertyType}`);
      console.log(`  Developer: ${prop.developerName}`);
      console.log(`  Unit No: ${prop.unitNo}`);
      console.log(`  Purchase Price: ${prop.purchasePrice}`);
      console.log(`  Loan Amount: ${prop.loanAmount}`);
      console.log(`  Project: ${prop.projectName}`);
      console.log(`  Title: ${prop.title}`);
      console.log('');
    });
  }

  console.log('📊 Checking Files Table Data:\n');

  const [files] = await connection.query('SELECT * FROM files LIMIT 5');

  if (files.length === 0) {
    console.log('⚠️ No files found in database!');
  } else {
    console.log(`Found ${files.length} files:\n`);
    files.forEach((file, index) => {
      console.log(`File ${index + 1}:`);
      console.log(`  Ref: ${file.refNumber}`);
      console.log(`  Type: ${file.fileType}`);
      console.log(`  PIC: ${file.pic}`);
      console.log(`  Client ID: ${file.clientId}`);
      console.log(`  Property ID: ${file.propertyId}`);
      console.log(`  Financial ID: ${file.financialId}`);
      console.log('');
    });
  }

  await connection.end();
}

checkData().catch(console.error);
