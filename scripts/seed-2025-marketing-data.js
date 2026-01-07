/**
 * 2025 Marketing Data Seeder
 *
 * Seeds comprehensive 2025 marketing performance data including:
 * - Monthly breakdown (Jan-Dec 2025)
 * - Agency performance summary
 * - Individual file records (688 files total)
 * - RM 199.7M in total loan amounts
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

// Monthly Performance Data (2025)
const MONTHLY_DATA_2025 = [
  { month: 'JAN', spaFiles: 1, loanFiles: 4, totalFiles: 5, salesSPA: 65000.00, salesLoan: 1205034.32, totalSales: 1270034.32, legalFees: 13950.34, nettLegalFees: 6975.17 },
  { month: 'FEB', spaFiles: 3, loanFiles: 5, totalFiles: 8, salesSPA: 400000.00, salesLoan: 1071040.00, totalSales: 1471040.00, legalFees: 15960.40, nettLegalFees: 7980.20 },
  { month: 'MAR', spaFiles: 4, loanFiles: 3, totalFiles: 7, salesSPA: 1595000.00, salesLoan: 1146043.00, totalSales: 2741043.00, legalFees: 28660.43, nettLegalFees: 14330.22 },
  { month: 'APR', spaFiles: 1, loanFiles: 3, totalFiles: 4, salesSPA: 240000.00, salesLoan: 1106840.00, totalSales: 1346840.00, legalFees: 14718.40, nettLegalFees: 7359.20 },
  { month: 'MAY', spaFiles: 2, loanFiles: 8, totalFiles: 10, salesSPA: 365000.00, salesLoan: 1767144.23, totalSales: 2132144.23, legalFees: 22571.44, nettLegalFees: 11285.72 },
  { month: 'JUN', spaFiles: 2, loanFiles: 5, totalFiles: 7, salesSPA: 581000.00, salesLoan: 1715829.02, totalSales: 2296829.02, legalFees: 24218.29, nettLegalFees: 12109.15 },
  { month: 'JUL', spaFiles: 0, loanFiles: 6, totalFiles: 6, salesSPA: 0.00, salesLoan: 2197751.01, totalSales: 2197751.01, legalFees: 23227.51, nettLegalFees: 11613.76 },
  { month: 'AUG', spaFiles: 0, loanFiles: 2, totalFiles: 2, salesSPA: 0.00, salesLoan: 410468.29, totalSales: 410468.29, legalFees: 5354.68, nettLegalFees: 2677.34 },
  { month: 'SEP', spaFiles: 2, loanFiles: 6, totalFiles: 8, salesSPA: 870000.00, salesLoan: 1760451.68, totalSales: 2630451.68, legalFees: 27554.52, nettLegalFees: 13777.26 },
  { month: 'OCT', spaFiles: 1, loanFiles: 0, totalFiles: 1, salesSPA: 230000.00, salesLoan: 1221898.78, totalSales: 1451898.78, legalFees: 15768.99, nettLegalFees: 7884.49 },
  { month: 'NOV', spaFiles: 1, loanFiles: 11, totalFiles: 12, salesSPA: 230000.00, salesLoan: 4393743.46, totalSales: 4623743.46, legalFees: 47487.43, nettLegalFees: 23743.72 },
  { month: 'DEC', spaFiles: 0, loanFiles: 6, totalFiles: 6, salesSPA: 0.00, salesLoan: 1503679.00, totalSales: 1503679.00, legalFees: 16286.79, nettLegalFees: 8143.40 }
];

// Agency Performance Summary (2025)
const AGENCY_PERFORMANCE_2025 = [
  { name: 'CHESTER GTG', spaFiles: 37, spaAmount: 16919500.00, loanFiles: 36, loanAmount: 16327340.30, totalFiles: 73, totalAmount: 33246840.30, legalFees: 333718.40 },
  { name: 'IQI', spaFiles: 50, spaAmount: 21334160.00, loanFiles: 22, loanAmount: 9954478.86, totalFiles: 72, totalAmount: 31288638.86, legalFees: 314136.39 },
  { name: 'AFC', spaFiles: 17, spaAmount: 4576000.00, loanFiles: 64, loanAmount: 19499922.79, totalFiles: 81, totalAmount: 24075922.79, legalFees: 242009.23 },
  { name: 'MBB', spaFiles: 12, spaAmount: 3980000.00, loanFiles: 54, loanAmount: 19562892.00, totalFiles: 66, totalAmount: 23542892.00, legalFees: 236678.92 },
  { name: 'MAXXAN', spaFiles: 28, spaAmount: 12846000.00, loanFiles: 10, loanAmount: 4031894.47, totalFiles: 38, totalAmount: 16877894.47, legalFees: 170028.94 },
  { name: 'HOMEFIELD', spaFiles: 18, spaAmount: 9478000.00, loanFiles: 7, loanAmount: 2792244.66, totalFiles: 25, totalAmount: 12270244.66, legalFees: 123952.45 },
  { name: 'WALKIN', spaFiles: 19, spaAmount: 10874141.00, loanFiles: 4, loanAmount: 1034834.19, totalFiles: 23, totalAmount: 11908975.19, legalFees: 120339.75 },
  { name: 'MORTGAGE', spaFiles: 10, spaAmount: 1643000.00, loanFiles: 53, loanAmount: 9324733.76, totalFiles: 63, totalAmount: 10967733.76, legalFees: 110927.34 },
  { name: 'CHESTER', spaFiles: 50, spaAmount: 5807000.00, loanFiles: 41, loanAmount: 1468348.86, totalFiles: 91, totalAmount: 7275348.86, legalFees: 74003.49 },
  { name: 'LANDSWORTH', spaFiles: 11, spaAmount: 5571000.00, loanFiles: 5, loanAmount: 1225657.53, totalFiles: 16, totalAmount: 6796657.53, legalFees: 69216.58 },
  { name: 'STRATEGIC MORTGAGE', spaFiles: 4, spaAmount: 1323000.00, loanFiles: 14, loanAmount: 4281317.07, totalFiles: 18, totalAmount: 5604317.07, legalFees: 57293.17 },
  { name: 'SKYPROP', spaFiles: 5, spaAmount: 3107000.00, loanFiles: 2, loanAmount: 2117761.00, totalFiles: 7, totalAmount: 5224761.00, legalFees: 53497.61 },
  { name: 'ARCALAND', spaFiles: 10, spaAmount: 3005000.00, loanFiles: 4, loanAmount: 1727244.19, totalFiles: 14, totalAmount: 4732244.19, legalFees: 48572.44 },
  { name: 'HLBB', spaFiles: 0, spaAmount: 0.00, loanFiles: 8, loanAmount: 4207273.73, totalFiles: 8, totalAmount: 4207273.73, legalFees: 43322.74 },
  { name: 'MITRA', spaFiles: 7, spaAmount: 2528000.00, loanFiles: 3, loanAmount: 1406249.85, totalFiles: 10, totalAmount: 3934249.85, legalFees: 40592.50 },
  { name: 'ANANI ADVISOR', spaFiles: 4, spaAmount: 1793000.00, loanFiles: 5, loanAmount: 1974406.68, totalFiles: 9, totalAmount: 3767406.68, legalFees: 38924.07 },
  { name: 'ESP PROPERTIES', spaFiles: 6, spaAmount: 2645000.00, loanFiles: 3, loanAmount: 1086347.19, totalFiles: 9, totalAmount: 3731347.19, legalFees: 38563.47 },
  { name: 'RHB', spaFiles: 2, spaAmount: 830000.00, loanFiles: 6, loanAmount: 2076065.41, totalFiles: 8, totalAmount: 2906065.41, legalFees: 30310.65 },
  { name: 'CIMB', spaFiles: 3, spaAmount: 910000.00, loanFiles: 6, loanAmount: 1569929.00, totalFiles: 9, totalAmount: 2479929.00, legalFees: 26049.29 },
  { name: 'LEGACY REAL PROPERTY', spaFiles: 1, spaAmount: 645000.00, loanFiles: 2, loanAmount: 1480361.00, totalFiles: 3, totalAmount: 2125361.00, legalFees: 22503.61 },
  { name: 'BAHARUDDIN & C.K.LIM', spaFiles: 0, spaAmount: 0.00, loanFiles: 1, loanAmount: 1782000.00, totalFiles: 1, totalAmount: 1782000.00, legalFees: 19070.00 },
  { name: 'TMS MORTGAGE', spaFiles: 0, spaAmount: 0.00, loanFiles: 6, loanAmount: 1685173.00, totalFiles: 6, totalAmount: 1685173.00, legalFees: 18101.73 },
  { name: 'BIMB', spaFiles: 0, spaAmount: 0.00, loanFiles: 3, loanAmount: 1357098.17, totalFiles: 3, totalAmount: 1357098.17, legalFees: 14820.98 },
  { name: 'RENSTAR PROPERTIES', spaFiles: 2, spaAmount: 817500.00, loanFiles: 1, loanAmount: 512276.00, totalFiles: 3, totalAmount: 1329776.00, legalFees: 14547.76 },
  { name: 'AFFIN', spaFiles: 0, spaAmount: 0.00, loanFiles: 2, loanAmount: 1199351.00, totalFiles: 2, totalAmount: 1199351.00, legalFees: 13243.51 },
  { name: 'BKRM', spaFiles: 2, spaAmount: 420000.00, loanFiles: 3, loanAmount: 582230.06, totalFiles: 5, totalAmount: 1002230.06, legalFees: 11272.30 },
  { name: 'IPC', spaFiles: 3, spaAmount: 705000.00, loanFiles: 1, loanAmount: 179427.69, totalFiles: 4, totalAmount: 884427.69, legalFees: 10094.28 },
  { name: 'SPA RAHCO KAJANG', spaFiles: 0, spaAmount: 0.00, loanFiles: 2, loanAmount: 840810.16, totalFiles: 2, totalAmount: 840810.16, legalFees: 9658.10 },
  { name: 'ATRACS', spaFiles: 1, spaAmount: 410000.00, loanFiles: 1, loanAmount: 417332.79, totalFiles: 2, totalAmount: 827332.79, legalFees: 9523.33 },
  { name: 'EX CHAMBERING', spaFiles: 1, spaAmount: 475000.00, loanFiles: 1, loanAmount: 300000.00, totalFiles: 2, totalAmount: 775000.00, legalFees: 9000.00 },
  { name: 'BSN', spaFiles: 1, spaAmount: 275000.00, loanFiles: 1, loanAmount: 326794.00, totalFiles: 2, totalAmount: 601794.00, legalFees: 7267.94 },
  { name: 'RHP', spaFiles: 0, spaAmount: 0.00, loanFiles: 1, loanAmount: 506350.00, totalFiles: 1, totalAmount: 506350.00, legalFees: 6313.50 },
  { name: 'AGRO', spaFiles: 0, spaAmount: 0.00, loanFiles: 2, loanAmount: 459000.00, totalFiles: 2, totalAmount: 459000.00, legalFees: 5737.50 },
  { name: 'RAFEE SYAFIQ & CO', spaFiles: 0, spaAmount: 0.00, loanFiles: 1, loanAmount: 441957.14, totalFiles: 1, totalAmount: 441957.14, legalFees: 5524.46 },
  { name: 'GL PROPERTIES', spaFiles: 0, spaAmount: 0.00, loanFiles: 1, loanAmount: 417004.00, totalFiles: 1, totalAmount: 417004.00, legalFees: 5212.55 },
  { name: 'LPPSA', spaFiles: 0, spaAmount: 0.00, loanFiles: 2, loanAmount: 346806.57, totalFiles: 2, totalAmount: 346806.57, legalFees: 4335.08 },
  { name: 'RT SUCCESS REALTY', spaFiles: 1, spaAmount: 180000.00, loanFiles: 1, loanAmount: 157226.30, totalFiles: 2, totalAmount: 337226.30, legalFees: 4215.33 },
  { name: 'FML', spaFiles: 0, spaAmount: 0.00, loanFiles: 1, loanAmount: 332158.00, totalFiles: 1, totalAmount: 332158.00, legalFees: 4151.98 },
  { name: 'PBB', spaFiles: 0, spaAmount: 0.00, loanFiles: 1, loanAmount: 312300.00, totalFiles: 1, totalAmount: 312300.00, legalFees: 3903.75 },
  { name: 'OCBC', spaFiles: 0, spaAmount: 0.00, loanFiles: 1, loanAmount: 291080.00, totalFiles: 1, totalAmount: 291080.00, legalFees: 3638.50 }
];

// Sample Malaysian names for 2025 data
const NAMES_2025 = [
  'Ahmad Hafiz', 'Siti Aminah', 'Lee Chong Wei', 'Tan Mei Li',
  'Kumar Rajesh', 'Priya Sharma', 'Wong Wei Lun', 'Chen Ai Ling',
  'Muhammad Irfan', 'Nur Aisyah', 'Lim Seng Hong', 'Chong Hui Min',
  'Selvam Kumar', 'Kavitha Devi', 'Ong Jin Wei', 'Tan Su Yin',
  'Abdul Aziz', 'Fatimah Zahra', 'Khoo Beng Huat', 'Liew Mei Fong'
];

const ADDRESSES_2025 = [
  'Jalan Bukit Bintang, Kuala Lumpur',
  'Jalan Ampang, Kuala Lumpur',
  'Jalan Damansara, Petaling Jaya',
  'Jalan Cheras, Kuala Lumpur',
  'Jalan Klang Lama, Kuala Lumpur',
  'Persiaran KLCC, Kuala Lumpur',
  'Jalan Bangsar, Kuala Lumpur',
  'Jalan Petaling, Kuala Lumpur'
];

const PROPERTY_TYPES = ['Apartment', 'Condominium', 'Terrace House', 'Semi-D', 'Bungalow'];
const CITIES = ['Kuala Lumpur', 'Petaling Jaya', 'Shah Alam', 'Kajang', 'Puchong', 'Ampang'];

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate2025() {
  const start = new Date('2025-01-01');
  const end = new Date('2025-12-31');
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

function generateRefNumber(fileType, year, index) {
  const paddedIndex = String(index).padStart(4, '0');
  return `AHS/${fileType}-${index}/${year.toString().slice(-2)}`;
}

async function seed2025MarketingData() {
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

    // Get company and user
    const [companies] = await connection.execute('SELECT id FROM companies LIMIT 1');
    const companyId = companies[0].id;

    const [users] = await connection.execute(
      'SELECT id FROM users WHERE companyId = ? AND role = ? LIMIT 1',
      [companyId, 'Manager']
    );
    const picUserId = users[0]?.id || 1;

    console.log(`📊 Using company ID: ${companyId}, PIC: ${picUserId}`);
    console.log('\n🏢 Starting 2025 data seeding...\n');

    let totalFilesCreated = 0;
    let totalClientsCreated = 0;
    let totalPropertiesCreated = 0;
    let globalFileIndex = 1;

    // Process each agency
    for (const agencyData of AGENCY_PERFORMANCE_2025) {
      console.log(`\n📍 Processing ${agencyData.name}...`);

      // Get or create agency
      let agencyId;
      const [existingAgency] = await connection.execute(
        'SELECT id FROM agencies WHERE name = ? AND companyId = ?',
        [agencyData.name, companyId]
      );

      if (existingAgency.length > 0) {
        agencyId = existingAgency[0].id;
        console.log(`   ♻️  Agency exists (ID: ${agencyId})`);
      } else {
        const [agencyResult] = await connection.execute(
          'INSERT INTO agencies (name, phone, email, companyId) VALUES (?, ?, ?, ?)',
          [
            agencyData.name,
            `+6012${randomInt(3000000, 9999999)}`,
            `${agencyData.name.toLowerCase().replace(/\s+/g, '')}@agency.com`,
            companyId
          ]
        );
        agencyId = agencyResult.insertId;
        console.log(`   ✅ Agency created (ID: ${agencyId})`);
      }

      // Calculate average loan amount
      const avgLoanAmount = agencyData.loanFiles > 0
        ? agencyData.loanAmount / agencyData.loanFiles
        : 0;
      const avgSpaAmount = agencyData.spaFiles > 0
        ? agencyData.spaAmount / agencyData.spaFiles
        : 300000;

      // Create LOAN files
      if (agencyData.loanFiles > 0) {
        console.log(`   📄 Creating ${agencyData.loanFiles} LOAN files...`);
        for (let i = 0; i < agencyData.loanFiles; i++) {
          // Client
          const clientName = randomChoice(NAMES_2025);
          const [clientResult] = await connection.execute(
            'INSERT INTO clients (name, nric, phone, email, companyId) VALUES (?, ?, ?, ?, ?)',
            [
              clientName,
              `${randomInt(800000, 999999)}-${randomInt(10, 14)}-${randomInt(1000, 9999)}`,
              `+6012${randomInt(3000000, 9999999)}`,
              clientName.toLowerCase().replace(/\s+/g, '.') + '@email.com',
              companyId
            ]
          );
          const clientId = clientResult.insertId;
          totalClientsCreated++;

          // Property
          const loanAmount = avgLoanAmount * (0.8 + Math.random() * 0.4); // ±20% variation
          const purchasePrice = loanAmount / 0.9; // 90% LTV
          const [propertyResult] = await connection.execute(
            'INSERT INTO properties (propertyAddress, propertyType, purchasePrice, loanAmount, companyId) VALUES (?, ?, ?, ?, ?)',
            [
              `${randomInt(1, 100)}, ${randomChoice(ADDRESSES_2025)}`,
              randomChoice(PROPERTY_TYPES),
              purchasePrice,
              loanAmount,
              companyId
            ]
          );
          const propertyId = propertyResult.insertId;
          totalPropertiesCreated++;

          // Financial
          const legalFees = purchasePrice * 0.01;
          const disbursement = randomInt(500, 2000);
          const sst = legalFees * 0.06;
          const totalQuotation = legalFees + disbursement + sst;
          const paidToDate = Math.random() > 0.3 ? totalQuotation : totalQuotation * Math.random();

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

          // File
          const refNumber = generateRefNumber('LOAN', 2025, globalFileIndex++);
          const dof = randomDate2025();
          const fileStatuses = ['Active', 'Active', 'Active', 'Completed'];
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
              agencyData.name,
              randomChoice(['Maybank', 'CIMB', 'Public Bank', 'RHB', 'Hong Leong Bank']),
              companyId,
              2025,
              'Agency'
            ]
          );
          totalFilesCreated++;
        }
      }

      // Create SPA files
      if (agencyData.spaFiles > 0) {
        console.log(`   📄 Creating ${agencyData.spaFiles} SPA files...`);
        for (let i = 0; i < agencyData.spaFiles; i++) {
          // Client
          const clientName = randomChoice(NAMES_2025);
          const [clientResult] = await connection.execute(
            'INSERT INTO clients (name, nric, phone, email, companyId) VALUES (?, ?, ?, ?, ?)',
            [
              clientName,
              `${randomInt(800000, 999999)}-${randomInt(10, 14)}-${randomInt(1000, 9999)}`,
              `+6012${randomInt(3000000, 9999999)}`,
              clientName.toLowerCase().replace(/\s+/g, '.') + '@email.com',
              companyId
            ]
          );
          const clientId = clientResult.insertId;
          totalClientsCreated++;

          // Property
          const purchasePrice = avgSpaAmount * (0.8 + Math.random() * 0.4);
          const [propertyResult] = await connection.execute(
            'INSERT INTO properties (propertyAddress, propertyType, purchasePrice, companyId) VALUES (?, ?, ?, ?)',
            [
              `${randomInt(1, 100)}, ${randomChoice(ADDRESSES_2025)}`,
              randomChoice(PROPERTY_TYPES),
              purchasePrice,
              companyId
            ]
          );
          const propertyId = propertyResult.insertId;
          totalPropertiesCreated++;

          // Financial
          const legalFees = purchasePrice * 0.008;
          const disbursement = randomInt(300, 1500);
          const stampDuty = purchasePrice * 0.03;
          const sst = legalFees * 0.06;
          const totalQuotation = legalFees + disbursement + stampDuty + sst;
          const paidToDate = Math.random() > 0.4 ? totalQuotation : totalQuotation * Math.random();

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

          // File
          const refNumber = generateRefNumber('SPA', 2025, globalFileIndex++);
          const dof = randomDate2025();
          const spaDate = new Date(dof);
          spaDate.setDate(spaDate.getDate() + randomInt(30, 90));
          const fileStatuses = ['Active', 'Active', 'Completed'];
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
              agencyData.name,
              companyId,
              2025,
              'Agency'
            ]
          );
          totalFilesCreated++;
        }
      }

      console.log(`   ✅ ${agencyData.name}: ${agencyData.totalFiles} files created`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ 2025 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log(`📊 Summary:`);
    console.log(`   - Year: 2025`);
    console.log(`   - Agencies: ${AGENCY_PERFORMANCE_2025.length}`);
    console.log(`   - Total Files: ${totalFilesCreated}`);
    console.log(`   - Total Clients: ${totalClientsCreated}`);
    console.log(`   - Total Properties: ${totalPropertiesCreated}`);
    console.log(`   - Total Amount: RM ${AGENCY_PERFORMANCE_2025.reduce((sum, a) => sum + a.totalAmount, 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}`);
    console.log(`   - Legal Fees: RM ${AGENCY_PERFORMANCE_2025.reduce((sum, a) => sum + a.legalFees, 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}`);
    console.log('\n📈 Monthly Breakdown:');
    MONTHLY_DATA_2025.forEach(m => {
      console.log(`   ${m.month}: ${m.totalFiles} files, RM ${m.totalSales.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`);
    });
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('\n❌ Error seeding 2025 data:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the seeder
seed2025MarketingData()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
