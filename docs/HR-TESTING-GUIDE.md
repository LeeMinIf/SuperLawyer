# HR MODULE - COMPREHENSIVE TESTING GUIDE

## 📋 Table of Contents
1. [Setup & Prerequisites](#setup--prerequisites)
2. [Testing Feature 1: Notifications & Alerts](#feature-1-notifications--alerts)
3. [Testing Feature 2: Employee Management](#feature-2-employee-management)
4. [Testing Feature 3: Enhanced Analytics & Reports](#feature-3-enhanced-analytics--reports)
5. [Testing Feature 4: Performance Review System](#feature-4-performance-review-system)
6. [Testing Feature 5: Document Management](#feature-5-document-management)
7. [Cross-Feature Testing](#cross-feature-testing)
8. [Expected Results Summary](#expected-results-summary)

---

## Setup & Prerequisites

### 1. Load Extra HR Test Data
```bash
# Make sure you've run the main seed first
mysql -u root -p super_lawyer < database/seed.sql

# Then load the extra HR test data
mysql -u root -p super_lawyer < database/hr-seed-extra.sql
```

### 2. Login Credentials for Testing

| User | Email | Password | Role | Department | Use Case |
|------|-------|----------|------|------------|----------|
| Bob HR Manager | bob@rubix.com | password123 | Manager | HR | **PRIMARY TEST USER** |
| Alice Admin | alice@rubix.com | password123 | Admin | Admin | Admin operations |
| SuperAdmin | super@admin.com | password123 | SuperAdmin | - | Full access |

**Recommendation**: Test primarily with **Bob HR Manager** (bob@rubix.com) as this represents the typical HR user.

### 3. Expected Data Counts (After loading extra seed)

| Item | Count | Notes |
|------|-------|-------|
| Total Employees (Rubix) | 37 | Including 10 new test employees |
| Probation Employees | 2 | Mark (RBX-HR-002), Sam (RBX-LIT-006) |
| Contract Employees | 2 | Nina (RBX-MKT-005), Quinn (RBX-CVY-011) |
| Resigned Employees | 1 | Uma (RBX-ACC-006) |
| Performance Reviews | 16 | Including new test reviews |
| Pending Leave Applications | 4 | Need approval |
| Training Programs | 11 | Including 5 new programs |
| Attendance Records | ~200+ | Jan 2025 data |

---

## Feature 1: Notifications & Alerts

### 🎯 Purpose
Test the notification system for HR events and alerts.

### 📍 URL
```
http://localhost:3000/dashboard/notifications
```

### ✅ Test Cases

#### Test 1.1: View All Notifications
**Steps:**
1. Login as Bob HR Manager
2. Navigate to `/dashboard/notifications`
3. Observe the notification cards

**Expected Results:**
- ✅ Summary cards show counts:
  - High Priority: Should show probation ending alerts
  - Medium Priority: Leave applications, performance reviews
  - Low Priority: Birthdays, training reminders
- ✅ Notifications list displays with proper icons and colors
- ✅ Each notification has:
  - Type badge
  - Priority indicator (red/yellow/green)
  - Title and message
  - Action link
  - Timestamp

**Test Data to Verify:**
- **Probation Ending**: Mark Tan (confirmation on Feb 1, 2025 - 8 days from now)
- **Probation Ending**: Sam Yusof (confirmation on Jan 15, 2025 - OVERDUE!)
- **Pending Leave**: 4 pending applications (Lisa, Mark, Oliver, Quinn)
- **Birthdays**: Check for upcoming birthdays in next 7 days

#### Test 1.2: Filter by Type
**Steps:**
1. Click "All" filter to see all notifications
2. Click "Probation Ending" filter
3. Click "Leave Pending" filter
4. Click "Performance Review" filter

**Expected Results:**
- ✅ Filters work correctly
- ✅ Notification count updates dynamically
- ✅ Only relevant notifications show for each filter

#### Test 1.3: Filter by Priority
**Steps:**
1. Click "High" priority filter
2. Click "Medium" priority filter
3. Click "Low" priority filter

**Expected Results:**
- ✅ Only notifications of selected priority show
- ✅ Count badge updates correctly

#### Test 1.4: Navbar Badge Count
**Steps:**
1. Navigate to any page (e.g., `/dashboard`)
2. Look at the notification bell icon in navbar
3. Click the bell icon to go to notifications page

**Expected Results:**
- ✅ Red badge shows total notification count
- ✅ Badge updates every 2 minutes (auto-refresh)
- ✅ Clicking bell navigates to notifications page

#### Test 1.5: Auto-Refresh
**Steps:**
1. Stay on notifications page for 5+ minutes
2. Observe if notifications refresh automatically

**Expected Results:**
- ✅ Page refreshes every 5 minutes
- ✅ New notifications appear (if any)
- ✅ Counts update automatically

---

## Feature 2: Employee Management

### 🎯 Purpose
Test CRUD operations for employee records and directory.

### 📍 URL
```
http://localhost:3000/dashboard/hr/employees
```

### ✅ Test Cases

#### Test 2.1: View Employee Directory
**Steps:**
1. Login as Bob HR Manager
2. Navigate to `/dashboard/hr/employees`
3. Observe the employee cards and table

**Expected Results:**
- ✅ Summary cards show:
  - Total Employees: 37
  - Permanent: ~33
  - Probation: 2 (Mark, Sam)
  - Contract: 2 (Nina, Quinn)
- ✅ Employee table displays all employees
- ✅ Each employee shows:
  - Avatar (initials)
  - Name & Employee Number
  - Department badge
  - Employment status badge
  - Join date
  - View/Edit/Delete actions

**Key Employees to Verify:**
- Mark Tan (RBX-HR-002) - Status: Probation (yellow badge)
- Nina Lim (RBX-MKT-005) - Status: Contract (blue badge)
- Paula Raj (RBX-CVY-010) - Status: Permanent (green badge)
- Uma Devi (RBX-ACC-006) - Status: Resigned (red badge)

#### Test 2.2: Search Employees
**Steps:**
1. Type "Mark" in search box
2. Press Enter or click Search
3. Type "RBX-HR" in search box
4. Type "999999" (non-existent) in search box

**Expected Results:**
- ✅ "Mark" shows: Mark Tan, Mark HR Probation
- ✅ "RBX-HR" shows: Lisa Chen, Mark Tan
- ✅ "999999" shows: No results found message

#### Test 2.3: Filter by Department
**Steps:**
1. Select "HR" from department filter
2. Select "Marketing" from department filter
3. Select "All Departments"

**Expected Results:**
- ✅ HR filter shows: Bob, Lisa, Mark (3 employees)
- ✅ Marketing filter shows: Carol, Harry, Nina, Oliver (4 employees)
- ✅ "All Departments" shows all 37 employees

#### Test 2.4: Filter by Employment Status
**Steps:**
1. Select "Probation" from status filter
2. Select "Contract" from status filter
3. Select "Resigned" from status filter

**Expected Results:**
- ✅ Probation shows: Mark Tan, Sam Yusof (2 employees)
- ✅ Contract shows: Nina Lim, Quinn Lee (2 employees)
- ✅ Resigned shows: Uma Devi (1 employee)

#### Test 2.5: View Employee Details
**Steps:**
1. Click "View" (eye icon) on Mark Tan
2. Review the details dialog
3. Click "Close"
4. Click "View" on Paula Raj

**Expected Results:**
- ✅ Dialog opens with full employee details:
  - Personal info (name, IC, DOB, gender, marital status)
  - Contact info (email, phone, address)
  - Employment info (employee number, join date, status, job title)
  - Salary info (basic salary, allowances)
  - Leave entitlement
  - Emergency contact
- ✅ All fields properly formatted
- ✅ Close button works

#### Test 2.6: Create New Employee
**Steps:**
1. Click "+ Add Employee" button
2. Fill in the form:
   - Full Name: "Test Employee"
   - Email: "test.employee@rubix.com"
   - Employee Number: "RBX-TEST-001"
   - Job Title: "Test Position"
   - Department: Select "HR"
   - Employment Status: "Probation"
   - Join Date: Select today's date
   - Basic Salary: 5000
3. Click "Create Employee"

**Expected Results:**
- ✅ Form validates required fields
- ✅ Success message appears
- ✅ Employee list refreshes
- ✅ New employee appears in table
- ✅ Summary cards update (Probation count increases)

#### Test 2.7: Edit Employee (Update)
**Steps:**
1. Click "Edit" (pencil icon) on newly created employee
2. Change:
   - Job Title: "Updated Test Position"
   - Employment Status: "Permanent"
   - Basic Salary: 6000
3. Click "Save Changes"

**Expected Results:**
- ✅ Form pre-fills with existing data
- ✅ Changes save successfully
- ✅ Employee details update in table
- ✅ Status badge changes color (yellow → green)
- ✅ Summary cards update (Probation -1, Permanent +1)

#### Test 2.8: Delete Employee (Soft Delete)
**Steps:**
1. Click "Delete" (trash icon) on test employee
2. Confirm deletion in dialog
3. Check if employee still appears

**Expected Results:**
- ✅ Confirmation dialog appears
- ✅ After confirm, employee marked as "Resigned"
- ✅ Status changes to "Resigned" (not deleted from DB)
- ✅ Summary cards update

---

## Feature 3: Enhanced Analytics & Reports

### 🎯 Purpose
Test comprehensive HR analytics across 7 report categories.

### 📍 URL
```
http://localhost:3000/dashboard/hr/reports
```

### ✅ Test Cases

#### Test 3.1: Headcount Analysis
**Steps:**
1. Login as Bob HR Manager
2. Navigate to `/dashboard/hr/reports`
3. Click "Headcount" tab (default)
4. Review all sections

**Expected Results:**
- ✅ **By Department**: Shows all departments with employee counts
  - HR: 3 employees (Bob, Lisa, Mark)
  - Marketing: 4 employees
  - Conveyancing: ~8 employees
  - Litigation: ~5 employees
  - etc.
- ✅ **By Employment Status**:
  - Permanent: ~33
  - Probation: 2
  - Contract: 2
  - Resigned: 1
- ✅ **By Job Grade**: Shows distribution (M1, M2, M3, J1, J2, J3, etc.)
- ✅ **By Gender**: Male vs Female count
- ✅ Progress bars show percentages correctly
- ✅ All numbers add up to total employees (37)

#### Test 3.2: Turnover Analysis
**Steps:**
1. Click "Turnover" tab
2. Review turnover metrics

**Expected Results:**
- ✅ **Turnover Rate**: Calculated as (Resigned / Total) * 100
  - Should show: 2.7% (1 resigned / 37 total)
- ✅ **Resignations by Month**: Chart showing monthly data
  - December 2024: 1 resignation (Uma Devi)
- ✅ **Average Tenure**: Shows average years of service
- ✅ **Resignation Reasons**: Distribution chart (if data available)

#### Test 3.3: Leave Utilization
**Steps:**
1. Click "Leave" tab
2. Review leave statistics

**Expected Results:**
- ✅ **Leave Balance Summary**:
  - Total entitled across all employees
  - Total taken
  - Total pending
  - Total balance remaining
- ✅ **Leave Type Breakdown**:
  - Annual Leave
  - Medical Leave
  - Emergency Leave
  - etc.
- ✅ **Top Leave Takers**: Shows employees with most leave taken
  - Paula Raj: 8 days taken
  - Rachel Kumar: 5 days taken
  - etc.
- ✅ **Low Balance Alerts**: Employees with < 5 days remaining

#### Test 3.4: Attendance Summary
**Steps:**
1. Click "Attendance" tab
2. Review attendance metrics for January 2025

**Expected Results:**
- ✅ **Overall Statistics**:
  - Total attendance records
  - Present count
  - Late count
  - Absent count
- ✅ **Attendance Rate**: (Present / Total Working Days) * 100
- ✅ **Punctuality Rate**: (On-time / Total Present) * 100
- ✅ **Late Arrivals**: Shows employees with most late records
  - Mark Tan: 3 late days
  - Quinn Lee: 3 late days
  - Nina Lim: 2 late days
- ✅ **Perfect Attendance**: Employees with 100% attendance
  - Lisa Chen
  - Paula Raj
  - Rachel Kumar

#### Test 3.5: Performance Distribution
**Steps:**
1. Click "Performance" tab
2. Review performance review statistics

**Expected Results:**
- ✅ **Rating Distribution**: Shows count per rating
  - 5.0: Excellent performers
  - 4.0-4.9: Above average
  - 3.0-3.9: Meets expectations
  - < 3.0: Below expectations
- ✅ **Average Rating**: Calculated from all reviews
- ✅ **Top Performers**: Highest rated employees
  - Paula Raj: 4.8/5.0
  - Rachel Kumar: 4.7/5.0
  - Lisa Chen: 4.7/5.0
- ✅ **Review Status**: Submitted vs Acknowledged vs Pending

#### Test 3.6: Training Reports
**Steps:**
1. Click "Training" tab
2. Review training program data

**Expected Results:**
- ✅ **Active Programs**: Count of scheduled/ongoing programs (11 total)
- ✅ **Total Participants**: All enrolled employees
- ✅ **Total Training Budget**: Sum of all program budgets
- ✅ **Programs by Category**:
  - Legal & Compliance
  - Human Resources
  - Technology
  - Marketing
  - Personal Development
- ✅ **Most Popular Programs**: Shows highest enrollment
  - "Time Management & Productivity": 12 participants
  - "Advanced Excel for HR": 5 participants
- ✅ **Training Hours**: Total duration across all programs

#### Test 3.7: Payroll Cost Analysis
**Steps:**
1. Click "Payroll" tab
2. Review payroll statistics

**Expected Results:**
- ✅ **Total Monthly Payroll**: Sum of all salaries + allowances
- ✅ **Average Salary**: Total / Number of employees
- ✅ **Payroll by Department**:
  - Shows department name
  - Employee count
  - Total cost
  - Average salary per department
- ✅ **Salary Distribution**:
  - < RM 5,000
  - RM 5,000 - 7,000
  - RM 7,000 - 10,000
  - > RM 10,000
- ✅ **Highest Paid Employees**: Top 5-10 by salary
- ✅ **Allowance Breakdown**: Total allowances paid

#### Test 3.8: Export Reports
**Steps:**
1. Click "Export Report" button on any tab
2. Select export format (PDF/Excel)
3. Download report

**Expected Results:**
- ✅ Export button is visible and clickable
- ✅ Report downloads successfully
- ✅ Contains current tab's data
- ✅ Properly formatted (currently a placeholder - needs implementation)

---

## Feature 4: Performance Review System

### 🎯 Purpose
Test creating, viewing, updating performance reviews.

### 📍 URL
```
http://localhost:3000/dashboard/hr/reviews
```

### ✅ Test Cases

#### Test 4.1: View Reviews Dashboard
**Steps:**
1. Login as Bob HR Manager
2. Navigate to `/dashboard/hr/reviews`
3. Observe the dashboard

**Expected Results:**
- ✅ Summary cards show:
  - Total Reviews: 16
  - Pending Reviews: Count of status = 'Pending'
  - Avg Rating: Overall average (should be ~3.8-4.0)
  - Reviews This Month: Recent reviews
- ✅ **Rating Distribution Chart**: Visual breakdown
  - Excellent (4.5-5.0): Count
  - Good (3.5-4.4): Count
  - Satisfactory (2.5-3.4): Count
  - Needs Improvement (< 2.5): Count
- ✅ Reviews table displays with:
  - Employee name
  - Review period
  - Overall rating
  - Status badge
  - View action

#### Test 4.2: Filter Reviews by Status
**Steps:**
1. Select "Submitted" from status filter
2. Select "Acknowledged" from status filter
3. Select "All" from status filter

**Expected Results:**
- ✅ Filters work correctly
- ✅ Only reviews with selected status show
- ✅ Count updates dynamically

#### Test 4.3: View Review Details
**Steps:**
1. Click "View Details" on Paula Raj's review (4.8 rating)
2. Click "View Details" on Quinn Lee's review (2.7 rating)
3. Click "View Details" on Mark Tan's review (3.5 rating)

**Expected Results:**
- ✅ Dialog opens with full review details:
  - Employee info (name, number, department)
  - Review period and date
  - Review type (Annual/Probation/Mid-Year)
  - All rating categories:
    - Goals Achievement
    - Technical Skills
    - Soft Skills
    - Productivity
    - Teamwork
    - Initiative
  - Overall Rating (calculated average)
  - Strengths (text)
  - Areas for Improvement (text)
  - Development Plan (text)
  - Reviewer Comments (text)
  - Status badge
- ✅ Rating visualizations (progress bars/stars)
- ✅ Different employees show different data correctly

#### Test 4.4: Create New Review
**Steps:**
1. Click "+ Create Review" button
2. Fill in the form:
   - Employee: Select "Oliver Wong"
   - Review Period Start: 2024-01-01
   - Review Period End: 2024-12-31
   - Review Date: Today
   - Review Type: Annual
   - Goals Achievement: 4
   - Technical Skills: 4
   - Soft Skills: 3
   - Productivity: 4
   - Teamwork: 4
   - Initiative: 3
   - Strengths: "Good technical execution"
   - Areas for Improvement: "Needs more initiative"
   - Development Plan: "Leadership training"
   - Reviewer Comments: "Solid performer"
   - Status: Submitted
3. Click "Submit Review"

**Expected Results:**
- ✅ Form validates required fields
- ✅ Overall rating auto-calculates (should be 3.7)
- ✅ Success message appears
- ✅ Reviews list refreshes
- ✅ New review appears in table
- ✅ Summary cards update (total reviews increases)

#### Test 4.5: Update Review Status
**Steps:**
1. Find a review with status "Submitted"
2. Click "View Details"
3. Click "Acknowledge" button
4. Confirm action

**Expected Results:**
- ✅ Status changes from "Submitted" to "Acknowledged"
- ✅ Badge color changes
- ✅ Updated timestamp shows
- ✅ Summary cards update

#### Test 4.6: Edit Existing Review
**Steps:**
1. Click "Edit" on a review
2. Change some ratings (e.g., increase Technical Skills from 4 to 5)
3. Update comments
4. Click "Save Changes"

**Expected Results:**
- ✅ Form pre-fills with existing data
- ✅ Overall rating recalculates automatically
- ✅ Changes save successfully
- ✅ Review details update in table
- ✅ Updated timestamp reflects change

#### Test 4.7: Delete Review
**Steps:**
1. Click "Delete" on a test review
2. Confirm deletion
3. Check if review is removed

**Expected Results:**
- ✅ Confirmation dialog appears
- ✅ Review is permanently deleted (SuperAdmin/Admin only)
- ✅ Reviews list refreshes
- ✅ Summary cards update

**Note**: Delete should only work for SuperAdmin/Admin roles, not Manager.

---

## Feature 5: Document Management

### 🎯 Purpose
Test document upload, categorization, search, and download.

### 📍 URL
```
http://localhost:3000/dashboard/hr/documents
```

### ✅ Test Cases

#### Test 5.1: View Documents Dashboard
**Steps:**
1. Login as Bob HR Manager
2. Navigate to `/dashboard/hr/documents`
3. Observe the dashboard

**Expected Results:**
- ✅ Summary cards show:
  - Total Documents: Count
  - Contracts: Count (should be 1-2)
  - Certificates: Count (should be 1-2)
  - Recent Uploads: Last 7 days count
- ✅ Documents table displays with:
  - Document icon (📄 📝 🎓 ⭐ 💰 etc.)
  - Document name
  - Type badge (color-coded)
  - Associated employee (if any)
  - File size (formatted: KB/MB)
  - Uploaded by (user name)
  - Upload date (formatted + relative time)
  - View/Download/Delete actions

**Mock Documents to Verify:**
- "Employment Contract - Sarah Marketing Manager.pdf" (256 KB)
- "Offer Letter - David Litigation.pdf" (180 KB)
- "SSM Certificate - Company Registration.pdf" (512 KB)
- "Annual Review 2024 - Alice Conveyancing.pdf" (145 KB)
- "Payslip December 2024 - Emily Accounts.pdf" (95 KB)

#### Test 5.2: Search Documents
**Steps:**
1. Type "Contract" in search box
2. Press Enter or click Search
3. Type "2024" in search box
4. Type "Alice" in search box

**Expected Results:**
- ✅ "Contract" shows: Employment Contract documents
- ✅ "2024" shows: All documents with "2024" in name/description
- ✅ "Alice" shows: Documents for Alice (e.g., performance review)
- ✅ Search is case-insensitive
- ✅ Searches both document name and description

#### Test 5.3: Filter by Document Type
**Steps:**
1. Select "Contract" from type filter
2. Select "Certificate" from type filter
3. Select "Payslip" from type filter
4. Select "All Types"

**Expected Results:**
- ✅ Filters work correctly
- ✅ Only documents of selected type show
- ✅ Type badges match filter selection
- ✅ "All Types" shows all documents

#### Test 5.4: Upload New Document Dialog
**Steps:**
1. Click "📤 Upload Document" button
2. Observe the upload dialog
3. Fill in:
   - Document Type: Select "Contract"
   - Document Name: "Test Employment Contract.pdf"
   - Description: "Test contract for new hire"
4. Click "Choose File" (currently placeholder)
5. Click "Upload Document"

**Expected Results:**
- ✅ Dialog opens with upload form
- ✅ All document types available in dropdown:
  - Contract
  - Offer Letter
  - Certificate
  - Performance Review
  - Payslip
  - Resignation Letter
  - Warning Letter
  - Other
- ✅ File upload area shows (drag-and-drop UI)
- ✅ Form validates required fields
- ✅ Success message (currently mock - no actual file upload)
- ✅ Dialog closes
- ✅ Documents list refreshes

**Note**: Actual file upload requires S3/cloud storage integration (currently placeholder).

#### Test 5.5: View Document
**Steps:**
1. Click "View" (eye icon) on a document
2. Observe the result

**Expected Results:**
- ✅ Document preview/viewer opens (if implemented)
- OR
- ✅ Download is triggered (current behavior)

**Note**: View functionality is currently a placeholder. Production would open PDF viewer or image preview.

#### Test 5.6: Download Document
**Steps:**
1. Click "Download" (download icon) on a document
2. Check browser downloads

**Expected Results:**
- ✅ File download initiates
- ✅ Correct filename
- ✅ Correct file type

**Note**: Currently mock data, so download may not work. Production would download from S3.

#### Test 5.7: Delete Document
**Steps:**
1. Click "Delete" (trash icon) on a document
2. Confirm deletion in dialog
3. Check if document is removed

**Expected Results:**
- ✅ Confirmation dialog appears with document name
- ✅ Warning message: "This action cannot be undone"
- ✅ After confirm, document is deleted
- ✅ Documents list refreshes
- ✅ Summary cards update
- ✅ Success message appears

**Note**: Currently placeholder. Production would delete from S3 and database.

---

## Cross-Feature Testing

### Test Workflow 1: New Employee Onboarding
**Scenario**: HR hires a new employee and needs to complete full onboarding.

**Steps:**
1. **Create Employee** (`/dashboard/hr/employees`)
   - Add new employee: "John Doe"
   - Employee Number: "RBX-TEST-002"
   - Status: Probation
   - Join Date: Today
   - Confirmation Date: 3 months from now

2. **Upload Documents** (`/dashboard/hr/documents`)
   - Upload employment contract
   - Upload offer letter
   - Upload ID copies

3. **Check Notifications** (`/dashboard/notifications`)
   - Verify probation ending notification appears (3 months from now)

4. **Enroll in Training** (Future feature)
   - Assign to onboarding programs

**Expected Results:**
- ✅ Employee created successfully
- ✅ Documents linked to employee
- ✅ Notification system tracks probation end date
- ✅ All features work together seamlessly

### Test Workflow 2: Annual Performance Review Cycle
**Scenario**: HR completes annual reviews for all staff.

**Steps:**
1. **Check Notifications** (`/dashboard/notifications`)
   - See list of employees due for review

2. **Create Reviews** (`/dashboard/hr/reviews`)
   - Create review for 2-3 employees
   - Submit reviews

3. **View Analytics** (`/dashboard/hr/reports`)
   - Check Performance Distribution tab
   - Verify rating distribution updates
   - Check top performers list

**Expected Results:**
- ✅ Reviews created successfully
- ✅ Analytics update in real-time
- ✅ Performance data reflects new reviews

### Test Workflow 3: Leave Management
**Scenario**: Employee applies for leave, HR approves/rejects.

**Steps:**
1. **Check Notifications** (`/dashboard/notifications`)
   - See pending leave applications

2. **View Employee Details** (`/dashboard/hr/employees`)
   - Check employee's leave balance
   - Verify eligibility

3. **Approve/Reject Leave** (via API or future UI)
   - Process pending applications

4. **View Analytics** (`/dashboard/hr/reports`)
   - Check Leave Utilization tab
   - Verify leave balance updates

**Expected Results:**
- ✅ Leave applications show in notifications
- ✅ Employee leave balance accurate
- ✅ Analytics reflect current leave data

---

## Expected Results Summary

### Data Accuracy Checks
After loading `hr-seed-extra.sql`, verify these counts:

| Metric | Expected Value | Where to Check |
|--------|----------------|----------------|
| Total Employees (Rubix) | 37 | Employee Management > Summary Card |
| Probation Employees | 2 | Employee Management > Filter |
| Contract Employees | 2 | Employee Management > Filter |
| Resigned Employees | 1 | Employee Management > Filter |
| Total Performance Reviews | 16 | Performance Reviews > Summary Card |
| Pending Leave Applications | 4 | Notifications > Leave Pending |
| Total Training Programs | 11 | Reports > Training Tab |
| Departments | 7 | Reports > Headcount Tab |

### UI/UX Checks
- ✅ All pages load without errors
- ✅ Summary cards display correct counts
- ✅ Tables paginate properly (if > 50 records)
- ✅ Filters work instantly (no page reload needed)
- ✅ Forms validate inputs before submission
- ✅ Success/error messages appear clearly
- ✅ Mobile responsive (test on phone browser)
- ✅ Icons render correctly (Lucide React)
- ✅ Colors consistent with status:
  - Green: Positive (Permanent, Approved, Completed)
  - Yellow: Warning (Probation, Pending)
  - Blue: Info (Contract)
  - Red: Danger (Resigned, Rejected, High Priority)

### Performance Checks
- ✅ Pages load within 2 seconds
- ✅ Search results instant (< 500ms)
- ✅ Filter changes instant
- ✅ Large tables scroll smoothly
- ✅ No console errors (check browser DevTools)

### Security Checks
- ✅ All API calls require authentication
- ✅ Users can only see their company's data (companyId filtering)
- ✅ Role-based access works:
  - SuperAdmin: Full access
  - Admin: Full access (company-level)
  - Manager: View + Edit (limited delete)
  - User: View only (if applicable)

---

## Troubleshooting

### Issue: No data showing
**Solution:**
1. Verify database seeded: `SELECT COUNT(*) FROM employees WHERE companyId = 1;`
2. Check logged in as correct user (Bob HR Manager - companyId = 1)
3. Check browser console for API errors
4. Verify API endpoint returns data: `http://localhost:3000/api/hr/employees`

### Issue: Filters not working
**Solution:**
1. Clear browser cache
2. Check network tab for API calls
3. Verify URL parameters updating
4. Check state management in React DevTools

### Issue: Forms not submitting
**Solution:**
1. Check browser console for validation errors
2. Verify all required fields filled
3. Check network tab for API response
4. Verify API endpoint exists and returns success

### Issue: Notifications not appearing
**Solution:**
1. Check notification API: `/api/notifications`
2. Verify probation dates in database (should be within 14 days)
3. Check pending leave applications exist
4. Refresh page (notifications fetch on mount + every 5 min)

---

## Testing Checklist

Use this checklist to track testing progress:

### Feature 1: Notifications & Alerts
- [ ] View all notifications
- [ ] Filter by type
- [ ] Filter by priority
- [ ] Navbar badge count
- [ ] Auto-refresh works

### Feature 2: Employee Management
- [ ] View employee directory
- [ ] Search employees
- [ ] Filter by department
- [ ] Filter by status
- [ ] View employee details
- [ ] Create new employee
- [ ] Edit employee
- [ ] Delete employee

### Feature 3: Enhanced Analytics & Reports
- [ ] Headcount analysis
- [ ] Turnover analysis
- [ ] Leave utilization
- [ ] Attendance summary
- [ ] Performance distribution
- [ ] Training reports
- [ ] Payroll cost analysis
- [ ] Export reports (placeholder)

### Feature 4: Performance Review System
- [ ] View reviews dashboard
- [ ] Filter by status
- [ ] View review details
- [ ] Create new review
- [ ] Update review status
- [ ] Edit existing review
- [ ] Delete review (Admin only)

### Feature 5: Document Management
- [ ] View documents dashboard
- [ ] Search documents
- [ ] Filter by type
- [ ] Upload new document (placeholder)
- [ ] View document
- [ ] Download document
- [ ] Delete document

### Cross-Feature Testing
- [ ] New employee onboarding workflow
- [ ] Annual performance review cycle
- [ ] Leave management workflow

---

## Next Steps

After completing this testing guide:

1. **Document Issues**: Create issue tickets for any bugs found
2. **User Acceptance Testing**: Have actual HR staff test the system
3. **Performance Optimization**: Profile slow queries/pages
4. **Production Readiness**:
   - Implement actual file upload (S3 integration)
   - Add PDF export for reports
   - Implement email notifications
   - Add audit logging
   - Security review

---

## Support

If you encounter issues during testing:
1. Check browser console for errors (F12)
2. Check API responses in Network tab
3. Verify database data using MySQL queries
4. Review API route files in `src/app/api/hr/`
5. Check component files in `src/app/dashboard/hr/`

---

**Last Updated**: January 24, 2025
**Version**: 1.0
**Tested With**: Next.js 15.5.9, MySQL 8.0
