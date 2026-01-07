// Seed HR Module Data for Presentation
// Run this to populate comprehensive HR data for testing/presentation
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function seedHRData() {
  let connection;

  try {
    console.log('🚀 Starting HR Data Seeding for Presentation...\n');

    // Database configuration from .env
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'super_lawyer',
      multipleStatements: true
    };

    console.log(`📊 Connecting to database: ${dbConfig.database} at ${dbConfig.host}:${dbConfig.port}`);
    console.log(`👤 User: ${dbConfig.user}\n`);

    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database successfully!\n');

    // Check current HR data
    console.log('📈 Current HR Data Status:\n');

    const [employees] = await connection.query('SELECT COUNT(*) as count FROM employees WHERE companyId = 1');
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users WHERE companyId = 1');
    const [reviews] = await connection.query('SELECT COUNT(*) as count FROM performance_reviews WHERE companyId = 1');
    const [leaves] = await connection.query('SELECT COUNT(*) as count FROM leave_applications WHERE companyId = 1');
    const [training] = await connection.query('SELECT COUNT(*) as count FROM training_programs WHERE companyId = 1');
    const [attendance] = await connection.query('SELECT COUNT(*) as count FROM attendances WHERE companyId = 1');

    console.log(`   Employees       : ${employees[0].count} records`);
    console.log(`   Users           : ${users[0].count} records`);
    console.log(`   Reviews         : ${reviews[0].count} records`);
    console.log(`   Leave Apps      : ${leaves[0].count} records`);
    console.log(`   Training        : ${training[0].count} records`);
    console.log(`   Attendance      : ${attendance[0].count} records\n`);

    // Check if HR extra seed is already loaded
    if (employees[0].count >= 35) {
      console.log('✅ HR data already populated! (Found 35+ employees)');
      console.log('   If you want to re-seed, please reset the database first.\n');

      // Display summary
      await displayHRSummary(connection);
      return;
    }

    // Load hr-seed-extra.sql
    console.log('📁 Loading HR Seed Extra SQL file...\n');
    const hrSeedPath = path.join(process.cwd(), 'database', 'hr-seed-extra.sql');

    if (!fs.existsSync(hrSeedPath)) {
      console.log('❌ Error: HR seed file not found at:', hrSeedPath);
      console.log('   Expected: database/hr-seed-extra.sql\n');
      return;
    }

    console.log(`✅ Found seed file: ${hrSeedPath}\n`);
    console.log('🔄 Executing HR seed SQL...\n');

    const sql = fs.readFileSync(hrSeedPath, 'utf8');
    await connection.query(sql);

    console.log('✅ HR seed SQL executed successfully!\n');
    console.log('='.repeat(60) + '\n');

    // Verify seeded data
    console.log('🔍 Verifying seeded HR data:\n');

    const [newEmployees] = await connection.query('SELECT COUNT(*) as count FROM employees WHERE companyId = 1');
    const [newReviews] = await connection.query('SELECT COUNT(*) as count FROM performance_reviews WHERE companyId = 1');
    const [newLeaves] = await connection.query('SELECT COUNT(*) as count FROM leave_applications WHERE companyId = 1');
    const [newTraining] = await connection.query('SELECT COUNT(*) as count FROM training_programs WHERE companyId = 1');
    const [newAttendance] = await connection.query('SELECT COUNT(*) as count FROM attendances WHERE companyId = 1');

    console.log(`   ✅ Employees       : ${newEmployees[0].count} records (+${newEmployees[0].count - employees[0].count})`);
    console.log(`   ✅ Reviews         : ${newReviews[0].count} records (+${newReviews[0].count - reviews[0].count})`);
    console.log(`   ✅ Leave Apps      : ${newLeaves[0].count} records (+${newLeaves[0].count - leaves[0].count})`);
    console.log(`   ✅ Training        : ${newTraining[0].count} records (+${newTraining[0].count - training[0].count})`);
    console.log(`   ✅ Attendance      : ${newAttendance[0].count} records (+${newAttendance[0].count - attendance[0].count})\n`);

    console.log('='.repeat(60) + '\n');

    // Display HR summary for presentation
    await displayHRSummary(connection);

    console.log('🎉 HR data seeding completed successfully!\n');
    console.log('📋 Next Steps:');
    console.log('   1. Start dev server: npm run dev');
    console.log('   2. Login as HR Manager: bob@rubix.com / password123');
    console.log('   3. Navigate to: /dashboard/hr/employees');
    console.log('   4. Explore all HR features for presentation\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('\n💡 Tip: Some data may already exist. This is usually safe to ignore.');
      console.log('   If you want fresh data, reset the database first:\n');
      console.log('   npm run db:reset\n');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Database connection refused. Please check:');
      console.log('   1. MySQL is running');
      console.log('   2. Database credentials in .env are correct');
      console.log('   3. Database "super_lawyer" exists\n');
    } else {
      console.error('   Stack:', error.stack);
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function displayHRSummary(connection) {
  console.log('📊 HR DATA SUMMARY FOR PRESENTATION\n');
  console.log('='.repeat(60) + '\n');

  // Department breakdown
  const [deptBreakdown] = await connection.query(`
    SELECT d.name as department, COUNT(e.id) as count
    FROM departments d
    LEFT JOIN users u ON u.departmentId = d.id AND u.companyId = 1
    LEFT JOIN employees e ON e.userId = u.id
    WHERE d.companyId = 1
    GROUP BY d.id, d.name
    ORDER BY count DESC
  `);

  console.log('👥 EMPLOYEES BY DEPARTMENT:');
  deptBreakdown.forEach(row => {
    const bar = '█'.repeat(Math.ceil(row.count / 2));
    console.log(`   ${row.department.padEnd(20)} : ${row.count.toString().padStart(2)} ${bar}`);
  });
  console.log();

  // Employment status breakdown
  const [statusBreakdown] = await connection.query(`
    SELECT employmentStatus, COUNT(*) as count
    FROM employees
    WHERE companyId = 1
    GROUP BY employmentStatus
    ORDER BY count DESC
  `);

  console.log('📝 EMPLOYMENT STATUS:');
  statusBreakdown.forEach(row => {
    const emoji = row.employmentStatus === 'Permanent' ? '✅' :
                  row.employmentStatus === 'Probation' ? '⏳' :
                  row.employmentStatus === 'Contract' ? '📄' : '❌';
    console.log(`   ${emoji} ${row.employmentStatus.padEnd(15)} : ${row.count} employees`);
  });
  console.log();

  // Performance reviews
  const [reviewStats] = await connection.query(`
    SELECT
      AVG(overallRating) as avgRating,
      MAX(overallRating) as maxRating,
      MIN(overallRating) as minRating,
      COUNT(*) as totalReviews
    FROM performance_reviews
    WHERE companyId = 1
  `);

  console.log('⭐ PERFORMANCE REVIEWS:');
  console.log(`   Total Reviews    : ${reviewStats[0].totalReviews}`);
  console.log(`   Average Rating   : ${reviewStats[0].avgRating ? Number(reviewStats[0].avgRating).toFixed(2) : 'N/A'} / 5.0`);
  console.log(`   Highest Rating   : ${reviewStats[0].maxRating ? Number(reviewStats[0].maxRating).toFixed(1) : 'N/A'}`);
  console.log(`   Lowest Rating    : ${reviewStats[0].minRating ? Number(reviewStats[0].minRating).toFixed(1) : 'N/A'}`);
  console.log();

  // Leave applications
  const [leaveStats] = await connection.query(`
    SELECT status, COUNT(*) as count
    FROM leave_applications
    WHERE companyId = 1
    GROUP BY status
  `);

  console.log('🏖️  LEAVE APPLICATIONS:');
  leaveStats.forEach(row => {
    const emoji = row.status === 'Approved' ? '✅' :
                  row.status === 'Pending' ? '⏳' : '❌';
    console.log(`   ${emoji} ${row.status.padEnd(15)} : ${row.count} applications`);
  });
  console.log();

  // Training programs
  const [trainingStats] = await connection.query(`
    SELECT COUNT(*) as totalPrograms,
           SUM(totalBudget) as totalBudget,
           SUM(currentEnrollment) as totalParticipants
    FROM training_programs
    WHERE companyId = 1
  `);

  console.log('📚 TRAINING PROGRAMS:');
  console.log(`   Total Programs   : ${trainingStats[0].totalPrograms}`);
  console.log(`   Total Budget     : RM ${trainingStats[0].totalBudget ? Number(trainingStats[0].totalBudget).toFixed(2) : '0.00'}`);
  console.log(`   Total Enrolled   : ${trainingStats[0].totalParticipants || 0} participants`);
  console.log();

  // Probation employees (for notifications)
  const [probationEmp] = await connection.query(`
    SELECT fullName, employeeNumber, confirmationDate
    FROM employees
    WHERE companyId = 1 AND employmentStatus = 'Probation'
    ORDER BY confirmationDate ASC
  `);

  if (probationEmp.length > 0) {
    console.log('⚠️  PROBATION EMPLOYEES (For Notifications):');
    probationEmp.forEach(row => {
      const confirmDate = new Date(row.confirmationDate);
      const daysUntil = Math.ceil((confirmDate - new Date()) / (1000 * 60 * 60 * 24));
      const status = daysUntil < 0 ? '🔴 OVERDUE' : daysUntil <= 14 ? '🟡 SOON' : '🟢 OK';
      console.log(`   ${status} ${row.fullName.padEnd(25)} | ${row.employeeNumber} | Confirm: ${confirmDate.toLocaleDateString()}`);
    });
    console.log();
  }

  console.log('='.repeat(60) + '\n');
}

// Run the script
seedHRData();
