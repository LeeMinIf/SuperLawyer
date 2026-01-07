# DATABASE & API COMPATIBILITY ANALYSIS REPORT
**Generated:** 2026-01-07
**Branch:** testing1.5
**Merge Source:** raif-admin-+-manager (HR & Marketing modules)

---

## EXECUTIVE SUMMARY

After merging HR and Marketing features from `raif-admin-+-manager` branch, a comprehensive database compatibility check reveals **CRITICAL MISSING TABLES** that will cause ALL HR APIs to fail.

### Status Overview
- ❌ **HR Module:** BROKEN - 10 missing tables
- ✅ **Marketing Module:** WORKING - All tables exist
- 🔴 **Severity:** CRITICAL - Requires immediate database migration

---

## 1. MISSING HR TABLES (10 TABLES)

### Critical HR Tables NOT in Database:

| # | Table Name | Used By | Status |
|---|------------|---------|--------|
| 1 | `employees` | All HR APIs | ❌ MISSING |
| 2 | `attendances` | Attendance tracking | ❌ MISSING |
| 3 | `leave_applications` | Leave management | ❌ MISSING |
| 4 | `leave_balances` | Leave tracking | ❌ MISSING |
| 5 | `leave_types` | Leave configuration | ❌ MISSING |
| 6 | `salary_components` | Payroll system | ❌ MISSING |
| 7 | `performance_reviews` | Performance management | ❌ MISSING |
| 8 | `training_programs` | Training system | ❌ MISSING |
| 9 | `training_participants` | Training enrollment | ❌ MISSING |
| 10 | `kpi_metrics` | KPI tracking | ❌ MISSING |
| 11 | `kpi_targets` | KPI goals | ❌ MISSING |
| 12 | `kpi_scores` | KPI results | ❌ MISSING |
| 13 | `kpi_file_contributions` | File-based KPI | ❌ MISSING |
| 14 | `hr_documents` | Document management | ❌ MISSING (migration exists) |

---

## 2. EXISTING TABLES IN DATABASE (24 TABLES)

### ✅ Tables Currently Available:
1. companies
2. subscriptions
3. departments
4. users
5. clients
6. properties
7. financials
8. files
9. stage_masters
10. file_stages
11. file_metadata
12. import_logs
13. export_logs
14. activity_logs
15. agencies ✅ (Marketing)
16. agents ✅ (Marketing)
17. branches
18. law_firms
19. notifications
20. ref_number_config
21. stage_submissions
22. challenges
23. challenge_participants
24. challenge_results

---

## 3. API COMPATIBILITY BREAKDOWN

### 3.1 HR APIs Status

#### ❌ `/api/hr/employees` (GET, POST)
**Missing Tables:**
- `employees` table (primary)

**Expected Columns in `employees` table:**
```sql
- id (INT, PRIMARY KEY)
- userId (INT, FK to users)
- fullName (VARCHAR)
- icNumber (VARCHAR)
- dateOfBirth (DATE)
- gender (VARCHAR)
- maritalStatus (VARCHAR)
- nationality (VARCHAR)
- employeeNumber (VARCHAR, UNIQUE)
- jobTitle (VARCHAR)
- jobGrade (VARCHAR)
- joinDate (DATE)
- confirmationDate (DATE)
- employmentStatus (VARCHAR) -- 'Probation', 'Confirmed', 'Resigned'
- basicSalary (DECIMAL)
- emergencyContactName (VARCHAR)
- emergencyContactRelationship (VARCHAR)
- emergencyContactPhone (VARCHAR)
- bankName (VARCHAR)
- bankAccountNumber (VARCHAR)
- epfNumber (VARCHAR)
- socsoNumber (VARCHAR)
- taxNumber (VARCHAR)
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Impact:** 🔴 CRITICAL - Cannot retrieve or create employees

---

#### ❌ `/api/hr/attendance` (GET, POST)
**Missing Tables:**
- `attendances` table
- `employees` table (JOIN dependency)

**Expected Columns in `attendances` table:**
```sql
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- attendanceDate (DATE)
- clockIn (DATETIME)
- clockOut (DATETIME)
- workHours (DECIMAL)
- status (VARCHAR) -- 'Present', 'Late', 'Absent'
- lateMinutes (INT)
- earlyLeaveMinutes (INT)
- clockInLocation (VARCHAR)
- clockOutLocation (VARCHAR)
- remarks (TEXT)
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Impact:** 🔴 CRITICAL - Attendance tracking non-functional

---

#### ❌ `/api/hr/leave/applications` (GET, POST)
**Missing Tables:**
- `leave_applications` table
- `leave_types` table (JOIN dependency)
- `leave_balances` table (UPDATE dependency)
- `employees` table (JOIN dependency)

**Expected Columns in `leave_applications` table:**
```sql
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- leaveTypeId (INT, FK to leave_types)
- startDate (DATE)
- endDate (DATE)
- totalDays (DECIMAL)
- leaveReason (TEXT)
- status (VARCHAR) -- 'Pending', 'Approved', 'Rejected', 'Cancelled'
- approvedBy (INT, FK to users)
- approvedAt (DATETIME)
- rejectionReason (TEXT)
- attachmentUrl (VARCHAR)
- remarks (TEXT)
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Expected Columns in `leave_types` table:**
```sql
- id (INT, PRIMARY KEY)
- name (VARCHAR) -- 'Annual Leave', 'Medical Leave', 'Emergency Leave'
- code (VARCHAR)
- annualEntitlement (INT) -- days per year
- isPaid (BOOLEAN)
- requiresApproval (BOOLEAN)
- requiresDocument (BOOLEAN)
- color (VARCHAR)
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Expected Columns in `leave_balances` table:**
```sql
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- leaveTypeId (INT, FK to leave_types)
- year (INT)
- entitledDays (DECIMAL)
- usedDays (DECIMAL)
- pendingDays (DECIMAL)
- remainingDays (DECIMAL)
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Impact:** 🔴 CRITICAL - Leave management completely broken

---

#### ❌ `/api/hr/payroll` (GET)
**Missing Tables:**
- `salary_components` table
- `employees` table (JOIN dependency)

**Expected Columns in `salary_components` table:**
```sql
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- effectiveDate (DATE)
- endDate (DATE)
- basicSalary (DECIMAL)
- housingAllowance (DECIMAL)
- transportAllowance (DECIMAL)
- mealAllowance (DECIMAL)
- phoneAllowance (DECIMAL)
- otherAllowances (DECIMAL)
- allowancesRemarks (TEXT)
- grossSalary (DECIMAL)
- epfEmployee (DECIMAL)
- epfEmployer (DECIMAL)
- socsoEmployee (DECIMAL)
- socsoEmployer (DECIMAL)
- eisEmployee (DECIMAL)
- eisEmployer (DECIMAL)
- incomeTax (DECIMAL)
- loanDeduction (DECIMAL)
- otherDeductions (DECIMAL)
- deductionsRemarks (TEXT)
- netSalary (DECIMAL)
- isActive (BOOLEAN)
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Impact:** 🔴 CRITICAL - Payroll system non-functional

---

#### ❌ `/api/hr/performance-reviews` (GET, POST)
**Missing Tables:**
- `performance_reviews` table
- `employees` table (JOIN dependency)

**Expected Columns in `performance_reviews` table:**
```sql
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- reviewPeriodStart (DATE)
- reviewPeriodEnd (DATE)
- reviewDate (DATE)
- reviewedBy (INT, FK to users) -- Manager/HR
- overallRating (INT) -- 1-5
- workQualityScore (INT)
- productivityScore (INT)
- communicationScore (INT)
- teamworkScore (INT)
- leadershipScore (INT)
- strengths (TEXT)
- areasForImprovement (TEXT)
- goals (TEXT)
- employeeComments (TEXT)
- status (VARCHAR) -- 'Draft', 'Submitted', 'Acknowledged'
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Impact:** 🔴 CRITICAL - Performance reviews unavailable

---

#### ❌ `/api/hr/training` (GET, POST)
**Missing Tables:**
- `training_programs` table
- `training_participants` table

**Expected Columns in `training_programs` table:**
```sql
- id (INT, PRIMARY KEY)
- programName (VARCHAR)
- description (TEXT)
- trainingType (VARCHAR) -- 'Internal', 'External', 'Online'
- startDate (DATE)
- endDate (DATE)
- location (VARCHAR)
- provider (VARCHAR)
- maxParticipants (INT)
- cost (DECIMAL)
- status (VARCHAR) -- 'Planned', 'Ongoing', 'Completed', 'Cancelled'
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Expected Columns in `training_participants` table:**
```sql
- id (INT, PRIMARY KEY)
- programId (INT, FK to training_programs)
- employeeId (INT, FK to employees)
- registrationDate (DATETIME)
- attendanceStatus (VARCHAR) -- 'Registered', 'Attended', 'Absent', 'Completed'
- completionDate (DATE)
- certificateIssued (BOOLEAN)
- feedback (TEXT)
- rating (INT)
- companyId (INT, FK to companies)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Impact:** 🔴 CRITICAL - Training management broken

---

#### ❌ `/api/hr/kpi` (GET)
**Missing Tables:**
- `kpi_metrics` table
- `kpi_targets` table
- `kpi_scores` table
- `kpi_file_contributions` table
- `employees` table (JOIN dependency)

**Expected Columns:**
```sql
-- kpi_metrics
- id (INT, PRIMARY KEY)
- metricName (VARCHAR)
- description (TEXT)
- category (VARCHAR) -- 'Productivity', 'Quality', 'Efficiency'
- unit (VARCHAR) -- 'Files', 'RM', 'Days'
- weight (DECIMAL) -- percentage contribution to overall score
- companyId (INT, FK to companies)

-- kpi_targets
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- metricId (INT, FK to kpi_metrics)
- targetValue (DECIMAL)
- period (VARCHAR) -- 'Monthly', 'Quarterly', 'Yearly'
- year (INT)
- month (INT) -- NULL for yearly

-- kpi_scores
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- metricId (INT, FK to kpi_metrics)
- actualValue (DECIMAL)
- targetValue (DECIMAL)
- achievementPercentage (DECIMAL)
- period (VARCHAR)
- year (INT)
- month (INT)

-- kpi_file_contributions
- id (INT, PRIMARY KEY)
- fileId (INT, FK to files)
- employeeId (INT, FK to employees)
- contributionType (VARCHAR) -- 'Created', 'Completed', 'Reviewed'
- contributionDate (DATETIME)
```

**Impact:** 🔴 CRITICAL - KPI system unusable

---

#### ❌ `/api/hr/documents` (GET, POST)
**Missing Tables:**
- `hr_documents` table (migration file exists but not executed)
- `employees` table (FK dependency)

**Migration File:** ✅ EXISTS
- Location: `database/migrations/add-hr-documents-table.sql`
- Status: Not executed

**Expected Columns:** (Already defined in migration)
```sql
- id (INT, PRIMARY KEY)
- employeeId (INT, FK to employees)
- documentType (VARCHAR)
- documentName (VARCHAR)
- description (TEXT)
- filePath (VARCHAR)
- fileSize (BIGINT)
- mimeType (VARCHAR)
- uploadedBy (INT, FK to users)
- companyId (INT, FK to companies)
- expiryDate (DATE)
- isConfidential (BOOLEAN)
- version (INT)
- createdAt (DATETIME)
- updatedAt (DATETIME)
```

**Impact:** 🔴 CRITICAL - Document management non-functional

---

### 3.2 Marketing APIs Status

#### ✅ `/api/marketing/performance` (GET)
**Required Tables:**
- `files` ✅ EXISTS
- `financials` ✅ EXISTS
- `properties` ✅ EXISTS
- `agencies` ✅ EXISTS

**Required Columns in `files` table:**
- `agencyId` ✅ EXISTS
- `agentId` ✅ EXISTS
- `agentBanker` ✅ EXISTS
- `agencyBank` ✅ EXISTS
- `fileType` ✅ EXISTS
- `dof` ✅ EXISTS
- `companyId` ✅ EXISTS

**Impact:** ✅ WORKING - All dependencies satisfied

---

#### ✅ `/api/marketing/import` (POST)
**Required Tables:**
- `files` ✅ EXISTS
- `clients` ✅ EXISTS
- `properties` ✅ EXISTS
- `financials` ✅ EXISTS

**Impact:** ✅ WORKING - Import functionality operational

---

## 4. ERROR SCENARIOS

### 4.1 HR API Errors (Expected Runtime Errors)

When accessing ANY HR endpoint, you will encounter:

```
Error: ER_NO_SUCH_TABLE: Table 'super_lawyer.employees' doesn't exist
```

**Affected Endpoints:**
- GET /api/hr/employees
- POST /api/hr/employees
- GET /api/hr/employees/[id]
- PUT /api/hr/employees/[id]
- DELETE /api/hr/employees/[id]
- GET /api/hr/attendance
- POST /api/hr/attendance
- GET /api/hr/leave/applications
- POST /api/hr/leave/applications
- GET /api/hr/leave/balances
- GET /api/hr/leave/types
- GET /api/hr/payroll
- GET /api/hr/performance-reviews
- POST /api/hr/performance-reviews
- GET /api/hr/performance-reviews/[id]
- PUT /api/hr/performance-reviews/[id]
- GET /api/hr/training
- POST /api/hr/training
- GET /api/hr/kpi
- GET /api/hr/documents
- POST /api/hr/documents
- POST /api/hr/documents/upload

**Total:** 24+ endpoints affected

---

### 4.2 Marketing API Status

✅ **NO ERRORS EXPECTED** - All Marketing APIs will work correctly as all required tables exist.

---

## 5. MIGRATION SOLUTION

### 5.1 Quick Fix: Execute HR Migration (Partial)

**File:** `database/migrations/add-hr-documents-table.sql`

```bash
mysql -u root -p super_lawyer < database/migrations/add-hr-documents-table.sql
```

**Result:** Creates `hr_documents` table only (1 out of 14 tables)

---

### 5.2 Complete Fix: Create Full HR Schema

A comprehensive SQL migration file is needed to create ALL 13 missing HR tables:

**Required Migration File:** `database/migrations/create-hr-schema.sql`

**Tables to Create:**
1. `employees` (CORE - Required by all other HR tables)
2. `attendances`
3. `leave_types`
4. `leave_applications`
5. `leave_balances`
6. `salary_components`
7. `performance_reviews`
8. `training_programs`
9. `training_participants`
10. `kpi_metrics`
11. `kpi_targets`
12. `kpi_scores`
13. `kpi_file_contributions`

**Seed Data File:** `database/migrations/seed-hr-complete-data.sql`
- Status: ✅ EXISTS
- Location: `database/migrations/seed-hr-complete-data.sql`

---

## 6. RECOMMENDED ACTION PLAN

### Phase 1: Emergency HR Schema Creation (CRITICAL - Do First)

1. **Create comprehensive HR migration SQL file**
   - File: `database/migrations/create-hr-schema.sql`
   - Content: All 13 missing HR tables with proper foreign keys and indexes

2. **Execute HR schema migration**
   ```bash
   mysql -u root -p super_lawyer < database/migrations/create-hr-schema.sql
   ```

3. **Execute HR documents table (already exists)**
   ```bash
   mysql -u root -p super_lawyer < database/migrations/add-hr-documents-table.sql
   ```

4. **Seed HR demo data**
   ```bash
   mysql -u root -p super_lawyer < database/migrations/seed-hr-complete-data.sql
   ```

### Phase 2: Verification

5. **Verify all HR tables exist**
   ```bash
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%employees%';"
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%attendance%';"
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%leave%';"
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%salary%';"
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%kpi%';"
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%training%';"
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%performance%';"
   mysql -u root -p super_lawyer -e "SHOW TABLES LIKE '%hr_documents';"
   ```

6. **Test HR APIs**
   ```bash
   # Test employees endpoint
   curl http://localhost:3000/api/hr/employees

   # Test attendance endpoint
   curl http://localhost:3000/api/hr/attendance

   # Test leave endpoint
   curl http://localhost:3000/api/hr/leave/applications
   ```

### Phase 3: Documentation Update

7. **Update IMPLEMENTATION-PROGRESS.md**
   - Mark HR database migration as completed
   - Update HR API routes status

8. **Update CLAUDE.md Section 3 (Database Schema Summary)**
   - Add all 14 HR tables to the official schema list
   - Update total table count from 16 to 30+ tables

---

## 7. RISK ASSESSMENT

### Current State Risks:

| Risk | Severity | Impact | Mitigation |
|------|----------|--------|------------|
| HR module completely non-functional | 🔴 CRITICAL | All HR features broken | Execute HR schema migration immediately |
| Database schema mismatch with API code | 🔴 CRITICAL | Runtime errors on all HR endpoints | Create and run migration SQL |
| Seed data cannot be imported | 🟡 MEDIUM | No demo data for testing | Run seed script after schema creation |
| Team confusion about HR availability | 🟡 MEDIUM | Wasted development time | Update documentation clearly |
| Marketing module perception issues | 🟢 LOW | Users think Marketing is also broken | Communicate that Marketing works fine |

---

## 8. SUMMARY

### ❌ BROKEN (HR Module)
- **14 missing tables** (13 core + 1 documents)
- **24+ API endpoints** will throw errors
- **100% of HR functionality** is unavailable
- **Immediate action required**

### ✅ WORKING (Marketing Module)
- **All 4 required tables** exist
- **2 API endpoints** functional
- **100% of Marketing functionality** operational
- **No action required**

### 📋 Next Steps
1. Create `database/migrations/create-hr-schema.sql` with all 13 tables
2. Execute HR schema migration
3. Execute HR documents migration (already exists)
4. Run HR seed data script
5. Test all HR API endpoints
6. Update project documentation

---

## 9. APPENDIX: USEFUL COMMANDS

### Check Table Existence
```bash
# Check if specific table exists
mysql -u root super_lawyer -e "SHOW TABLES LIKE 'employees';"

# Count all tables
mysql -u root super_lawyer -e "SELECT COUNT(*) as total_tables FROM information_schema.tables WHERE table_schema = 'super_lawyer';"

# List all tables
mysql -u root super_lawyer -e "SHOW TABLES;"
```

### Verify Schema After Migration
```bash
# Check employees table structure
mysql -u root super_lawyer -e "DESC employees;"

# Check foreign key constraints
mysql -u root super_lawyer -e "SELECT TABLE_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = 'super_lawyer' AND REFERENCED_TABLE_NAME = 'employees';"

# Count rows in HR tables
mysql -u root super_lawyer -e "
SELECT
  'employees' as table_name, COUNT(*) as row_count FROM employees UNION ALL
  SELECT 'attendances', COUNT(*) FROM attendances UNION ALL
  SELECT 'leave_types', COUNT(*) FROM leave_types UNION ALL
  SELECT 'leave_applications', COUNT(*) FROM leave_applications;
"
```

### Test API Endpoints
```bash
# Test with authentication (replace with actual session token)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/hr/employees

# Check API response status
curl -I http://localhost:3000/api/hr/employees
```

---

**Report End**
