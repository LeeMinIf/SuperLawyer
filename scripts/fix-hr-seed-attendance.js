// Fix attendance records in hr-seed-extra.sql
// Converts checkInTime/checkOutTime to clockIn/clockOut with full DATETIME
const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'database', 'hr-seed-extra.sql');
let content = fs.readFileSync(filePath, 'utf8');

// Fix the INSERT statement header
content = content.replace(
  /INSERT IGNORE INTO attendances \(employeeId, attendanceDate, checkInTime, checkOutTime, status, lateMinutes,\s*earlyLeaveMinutes, overtimeMinutes, remarks, companyId\)/g,
  'INSERT IGNORE INTO attendances (employeeId, attendanceDate, clockIn, clockOut, status, lateMinutes,\n  earlyLeaveMinutes, remarks, companyId)'
);

// Fix attendance records - convert (ID, 'DATE', 'TIME', 'TIME', ..., overtimeVal, remarks, 1)
// to (ID, 'DATE', 'DATE TIME', 'DATE TIME', ..., remarks, 1)
content = content.replace(
  /\((\d+), '(\d{4}-\d{2}-\d{2})', '(\d{2}:\d{2}:\d{2})', '(\d{2}:\d{2}:\d{2})', '(\w+)', (\d+), (\d+), (\d+), (NULL|'[^']*'), 1\)/g,
  (match, empId, date, timeIn, timeOut, status, late, early, overtime, remarks) => {
    return `(${empId}, '${date}', '${date} ${timeIn}', '${date} ${timeOut}', '${status}', ${late}, ${early}, ${remarks}, 1)`;
  }
);

// Fix NULL records for absent days (no time in/out)
content = content.replace(
  /\((\d+), '(\d{4}-\d{2}-\d{2})', NULL, NULL, '(\w+)', (\d+), (\d+), (\d+), (NULL|'[^']*'), 1\)/g,
  (match, empId, date, status, late, early, overtime, remarks) => {
    return `(${empId}, '${date}', NULL, NULL, '${status}', ${late}, ${early}, ${remarks}, 1)`;
  }
);

fs.writeFileSync(filePath, content);
console.log('✅ Fixed attendance records in hr-seed-extra.sql');
console.log('   - Converted checkInTime/checkOutTime to clockIn/clockOut');
console.log('   - Removed overtimeMinutes column');
console.log('   - Converted TIME to full DATETIME format');
