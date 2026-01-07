/**
 * Marketing Agencies Demo Seed Script
 *
 * Seeds the database with realistic agency performance data for Manager Marketing demo
 *
 * Data includes:
 * - 13 agencies with actual performance metrics
 * - 619 total files (LOAN + SPA)
 * - RM 100.1M+ in loan amounts
 * - Realistic client and property data
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

// Agency performance data
const AGENCIES_DATA = [
  { name: 'IQI', loanFiles: 101, loanAmount: 36281956.15, spaFiles: 56, totalFiles: 157 },
  { name: 'AFC', loanFiles: 111, loanAmount: 6073000.00, spaFiles: 19, totalFiles: 130 },
  { name: 'HLBB', loanFiles: 3, loanAmount: 360000.00, spaFiles: 15, totalFiles: 18 },
  { name: 'BKRM', loanFiles: 4, loanAmount: 1242000.00, spaFiles: 21, totalFiles: 25 },
  { name: 'HOMEFIELD', loanFiles: 5, loanAmount: 3461000.00, spaFiles: 9, totalFiles: 14 },
  { name: 'MAXXAN', loanFiles: 17, loanAmount: 7218000.00, spaFiles: 20, totalFiles: 37 },
  { name: 'RHB', loanFiles: 5, loanAmount: 3230000.00, spaFiles: 14, totalFiles: 19 },
  { name: 'MITRA', loanFiles: 1, loanAmount: 215067.00, spaFiles: 10, totalFiles: 11 },
  { name: 'MBB', loanFiles: 27, loanAmount: 2235000.00, spaFiles: 9, totalFiles: 36 },
  { name: 'ARCALAND', loanFiles: 25, loanAmount: 7900000.00, spaFiles: 22, totalFiles: 47 },
  { name: 'CHESTER', loanFiles: 10, loanAmount: 5511748.00, spaFiles: 21, totalFiles: 31 },
  { name: 'CHESTER GTG', loanFiles: 17, loanAmount: 19339000.00, spaFiles: 47, totalFiles: 64 },
  { name: 'LANDSWORTH', loanFiles: 16, loanAmount: 8085000.00, spaFiles: 15, totalFiles: 31 }
];

// Sample Malaysian names
const MALAYSIAN_NAMES = [
  'Ahmad bin Abdullah', 'Siti Nurhaliza binti Hassan', 'Lee Wei Ming', 'Tan Mei Ling',
  'Rajesh Kumar', 'Priya Devi', 'Wong Kar Wai', 'Chen Li Hua',
  'Muhammad Faizal bin Ismail', 'Nur Aisyah binti Rahman', 'Lim Seng Huat', 'Chong Ai Lian',
  'Kumar Selvam', 'Kavitha Raman', 'Ong Beng Kee', 'Tan Siew Lan',
  'Abdul Rahman bin Ali', 'Fatimah binti Omar', 'Khoo Teck Seng', 'Liew Mei Fong',
  'Ravi Shankar', 'Deepa Nair', 'Yeoh Jin Wei', 'Ng Su Yin',
  'Hafiz bin Yusof', 'Nadia binti Aziz', 'Chua Kian Leng', 'Teo Hui Min',
  'Suresh Kumar', 'Lakshmi Devi', 'Goh Chee Hong', 'Koh Siew Peng'
];

// Sample Malaysian addresses
const MALAYSIAN_ADDRESSES = [
  'Jalan Bukit Bintang', 'Jalan Ampang', 'Jalan Tun Razak', 'Jalan Sultan Ismail',
  'Jalan Damansara', 'Jalan Kepong', 'Jalan Cheras', 'Jalan Gombak',
  'Jalan Puchong', 'Jalan Klang Lama', 'Jalan Ipoh', 'Jalan Sentul',
  'Persiaran KLCC', 'Jalan Bangsar', 'Jalan Petaling', 'Jalan Pudu'
];

const PROPERTY_TYPES = ['Apartment', 'Condominium', 'Terraced House', 'Semi-D', 'Bungalow', 'Flat'];
const CITIES = ['Kuala Lumpur', 'Petaling Jaya', 'Shah Alam', 'Subang Jaya', 'Puchong', 'Ampang'];

// Helper: Generate random ref number
function generateRefNumber(fileType, year, index) {
  const paddedIndex = String(index).padStart(4, '0');
  return `${fileType}-${year}-${paddedIndex}`;
}

// Helper: Random date in 2024
function randomDate2024() {
  const start = new Date('2024-01-01');
  const end = new Date('2024-12-31');
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

// Helper: Random element from array
function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Helper: Random number in range
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper: Generate realistic loan amount distribution
function distributeLoanAmount(totalAmount, fileCount) {
  const amounts = [];
  let remaining = totalAmount;

  for (let i = 0; i < fileCount - 1; i++) {
    // Generate amount between 10% to 30% of average
    const avgAmount = totalAmount / fileCount;
    const variation = avgAmount * (0.5 + Math.random() * 1.5); // 50% to 200% of average
    const amount = Math.min(variation, remaining - (fileCount - i - 1) * 50000); // Keep some for remaining files
    amounts.push(Math.round(amount * 100) / 100);
    remaining -= amount;
  }

  // Last amount gets the remainder
  amounts.push(Math.round(remaining * 100) / 100);
  return amounts;
}

async function seedMarketingAgencies() {
  let connection;

  try {
    console.log('🔌 Connecting to database...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'super_lawyer',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ Connected to database');

    // Get company ID (use first company or create demo company)
    const [companies] = await connection.execute('SELECT id FROM companies LIMIT 1');
    let companyId;

    if (companies.length === 0) {
      console.log('📝 Creating demo company...');
      const [subsResult] = await connection.execute(
        'INSERT INTO subscriptions (moduleMarketing, modulePOT, moduleConvey, moduleLitigation, moduleAccounts, moduleHR, moduleCOTAT, maxUsers, maxFiles, isActive) VALUES (1, 1, 1, 1, 1, 1, 1, 50, 10000, 1)'
      );
      const [compResult] = await connection.execute(
        'INSERT INTO companies (name, subscriptionId) VALUES (?, ?)',
        ['Demo Law Firm', subsResult.insertId]
      );
      companyId = compResult.insertId;
    } else {
      companyId = companies[0].id;
    }

    console.log(`📊 Using company ID: ${companyId}`);

    // Get or create Marketing department
    let [depts] = await connection.execute(
      'SELECT id FROM departments WHERE companyId = ? AND name = ?',
      [companyId, 'Marketing']
    );

    let marketingDeptId;
    if (depts.length === 0) {
      const [deptResult] = await connection.execute(
        'INSERT INTO departments (name, description, companyId) VALUES (?, ?, ?)',
        ['Marketing', 'Marketing and Business Development', companyId]
      );
      marketingDeptId = deptResult.insertId;
    } else {
      marketingDeptId = depts[0].id;
    }

    // Get or create Marketing Manager user (PIC)
    let [users] = await connection.execute(
      'SELECT id FROM users WHERE companyId = ? AND role = ? AND departmentId = ? LIMIT 1',
      [companyId, 'Manager', marketingDeptId]
    );

    let picUserId;
    if (users.length === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);
      const [userResult] = await connection.execute(
        'INSERT INTO users (email, password, name, role, departmentId, companyId, isActive) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ['manager.marketing@demolaw.com', hashedPassword, 'Marketing Manager', 'Manager', marketingDeptId, companyId, 1]
      );
      picUserId = userResult.insertId;
      console.log('✅ Created Marketing Manager user (email: manager.marketing@demolaw.com, password: password123)');
    } else {
      picUserId = users[0].id;
    }

    console.log('\n🏢 Starting agency data seeding...\n');

    let totalFilesCreated = 0;
    let totalClientsCreated = 0;
    let totalPropertiesCreated = 0;
    let globalFileIndex = 1;

    // Loop through each agency
    for (const agency of AGENCIES_DATA) {
      console.log(`\n📍 Processing ${agency.name}...`);

      // 1. Create/Get Agency record
      let agencyId;
      const [existingAgency] = await connection.execute(
        'SELECT id FROM agencies WHERE name = ? AND companyId = ?',
        [agency.name, companyId]
      );

      if (existingAgency.length > 0) {
        agencyId = existingAgency[0].id;
        console.log(`   ♻️  Agency exists (ID: ${agencyId})`);
      } else {
        const [agencyResult] = await connection.execute(
          'INSERT INTO agencies (name, phone, email, companyId) VALUES (?, ?, ?, ?)',
          [agency.name, `+6012${randomInt(3000000, 9999999)}`, `${agency.name.toLowerCase().replace(/\s+/g, '')}@agency.com`, companyId]
        );
        agencyId = agencyResult.insertId;
        console.log(`   ✅ Agency created (ID: ${agencyId})`);
      }

      // 2. Distribute loan amounts
      const loanAmounts = distributeLoanAmount(agency.loanAmount, agency.loanFiles);

      // 3. Create LOAN files
      console.log(`   📄 Creating ${agency.loanFiles} LOAN files...`);
      for (let i = 0; i < agency.loanFiles; i++) {
        // Create client
        const clientName = randomChoice(MALAYSIAN_NAMES);
        const [clientResult] = await connection.execute(
          'INSERT INTO clients (name, nric, phone, email, companyId) VALUES (?, ?, ?, ?, ?)',
          [
            clientName,
            `${randomInt(700000, 999999)}-${randomInt(10, 14)}-${randomInt(1000, 9999)}`,
            `+6012${randomInt(3000000, 9999999)}`,
            clientName.toLowerCase().replace(/\s+/g, '.') + '@email.com',
            companyId
          ]
        );
        const clientId = clientResult.insertId;
        totalClientsCreated++;

        // Create property
        const purchasePrice = loanAmounts[i];
        const loanAmount = purchasePrice * (0.85 + Math.random() * 0.1); // 85-95% LTV
        const [propertyResult] = await connection.execute(
          'INSERT INTO properties (propertyAddress, propertyType, purchasePrice, loanAmount, companyId) VALUES (?, ?, ?, ?, ?)',
          [
            `${randomChoice(MALAYSIAN_ADDRESSES)}, ${randomInt(1, 50)}-${randomInt(1, 20)}, ${randomChoice(CITIES)}`,
            randomChoice(PROPERTY_TYPES),
            purchasePrice,
            loanAmount,
            companyId
          ]
        );
        const propertyId = propertyResult.insertId;
        totalPropertiesCreated++;

        // Create financial record
        const legalFees = purchasePrice * 0.01; // 1% legal fees
        const disbursement = randomInt(500, 2000);
        const sst = legalFees * 0.06; // 6% SST
        const totalQuotation = legalFees + disbursement + sst;
        const paidToDate = Math.random() > 0.3 ? totalQuotation : totalQuotation * (Math.random() * 0.5); // 70% fully paid

        const [financialResult] = await connection.execute(
          'INSERT INTO financials (totalQuotation, legalFees, disbursement, sst, paidToDate, balanceUnpaid, statusPayment, companyId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [
            totalQuotation,
            legalFees,
            disbursement,
            sst,
            paidToDate,
            totalQuotation - paidToDate,
            paidToDate >= totalQuotation ? 'Fully Paid' : 'Partial',
            companyId
          ]
        );
        const financialId = financialResult.insertId;

        // Create file
        const refNumber = generateRefNumber('LOAN', 2024, globalFileIndex++);
        const dof = randomDate2024();
        const fileStatuses = ['Active', 'Active', 'Active', 'Completed', 'Pending']; // 60% active
        const fileStatus = randomChoice(fileStatuses);

        await connection.execute(
          `INSERT INTO files (
            refNumber, fileType, clientId, propertyId, financialId, pic, dof,
            fileStatus, agencyBank, bank, companyId, year, fileFrom
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            refNumber,
            'LOAN',
            clientId,
            propertyId,
            financialId,
            picUserId,
            dof,
            fileStatus,
            agency.name,
            randomChoice(['Maybank', 'CIMB', 'Public Bank', 'RHB', 'Hong Leong Bank']),
            companyId,
            2024,
            'Agency'
          ]
        );
        totalFilesCreated++;
      }

      // 4. Create SPA files
      console.log(`   📄 Creating ${agency.spaFiles} SPA files...`);
      for (let i = 0; i < agency.spaFiles; i++) {
        // Create client
        const clientName = randomChoice(MALAYSIAN_NAMES);
        const [clientResult] = await connection.execute(
          'INSERT INTO clients (name, nric, phone, email, companyId) VALUES (?, ?, ?, ?, ?)',
          [
            clientName,
            `${randomInt(700000, 999999)}-${randomInt(10, 14)}-${randomInt(1000, 9999)}`,
            `+6012${randomInt(3000000, 9999999)}`,
            clientName.toLowerCase().replace(/\s+/g, '.') + '@email.com',
            companyId
          ]
        );
        const clientId = clientResult.insertId;
        totalClientsCreated++;

        // Create property (SPA usually smaller amounts)
        const purchasePrice = randomInt(200000, 800000);
        const [propertyResult] = await connection.execute(
          'INSERT INTO properties (propertyAddress, propertyType, purchasePrice, companyId) VALUES (?, ?, ?, ?)',
          [
            `${randomChoice(MALAYSIAN_ADDRESSES)}, ${randomInt(1, 50)}-${randomInt(1, 20)}, ${randomChoice(CITIES)}`,
            randomChoice(PROPERTY_TYPES),
            purchasePrice,
            companyId
          ]
        );
        const propertyId = propertyResult.insertId;
        totalPropertiesCreated++;

        // Create financial record
        const legalFees = purchasePrice * 0.008; // 0.8% for SPA
        const disbursement = randomInt(300, 1500);
        const stampDuty = purchasePrice * 0.03; // 3% stamp duty
        const sst = legalFees * 0.06;
        const totalQuotation = legalFees + disbursement + stampDuty + sst;
        const paidToDate = Math.random() > 0.4 ? totalQuotation : totalQuotation * (Math.random() * 0.6);

        const [financialResult] = await connection.execute(
          'INSERT INTO financials (totalQuotation, legalFees, disbursement, stampDuty, sst, paidToDate, balanceUnpaid, statusPayment, companyId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            totalQuotation,
            legalFees,
            disbursement,
            stampDuty,
            sst,
            paidToDate,
            totalQuotation - paidToDate,
            paidToDate >= totalQuotation ? 'Fully Paid' : 'Partial',
            companyId
          ]
        );
        const financialId = financialResult.insertId;

        // Create file
        const refNumber = generateRefNumber('SPA', 2024, globalFileIndex++);
        const dof = randomDate2024();
        const spaDate = new Date(dof);
        spaDate.setDate(spaDate.getDate() + randomInt(30, 90));
        const fileStatuses = ['Active', 'Active', 'Completed', 'Pending'];
        const fileStatus = randomChoice(fileStatuses);

        await connection.execute(
          `INSERT INTO files (
            refNumber, fileType, clientId, propertyId, financialId, pic, dof,
            spaDate, fileStatus, agencyBank, companyId, year, fileFrom
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            refNumber,
            'SPA',
            clientId,
            propertyId,
            financialId,
            picUserId,
            dof,
            spaDate.toISOString().split('T')[0],
            fileStatus,
            agency.name,
            companyId,
            2024,
            'Agency'
          ]
        );
        totalFilesCreated++;
      }

      console.log(`   ✅ ${agency.name}: ${agency.totalFiles} files created`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log(`📊 Summary:`);
    console.log(`   - Agencies: ${AGENCIES_DATA.length}`);
    console.log(`   - Total Files: ${totalFilesCreated}`);
    console.log(`   - Total Clients: ${totalClientsCreated}`);
    console.log(`   - Total Properties: ${totalPropertiesCreated}`);
    console.log(`   - Total Loan Amount: RM ${AGENCIES_DATA.reduce((sum, a) => sum + a.loanAmount, 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}`);
    console.log('\n🔐 Marketing Manager Login:');
    console.log('   Email: manager.marketing@demolaw.com');
    console.log('   Password: password123');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('\n❌ Error seeding data:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the seeder
seedMarketingAgencies()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
