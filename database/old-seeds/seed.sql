-- ============================================
-- SUPER LAWYER SYSTEM - SEED DATA
-- Initial data for development and testing
-- ============================================

USE super_lawyer;

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing data (development only!)
TRUNCATE TABLE activity_logs;
TRUNCATE TABLE export_logs;
TRUNCATE TABLE import_logs;
TRUNCATE TABLE file_metadata;
TRUNCATE TABLE file_stages;
TRUNCATE TABLE files;
TRUNCATE TABLE stage_masters;
TRUNCATE TABLE financials;
TRUNCATE TABLE properties;
TRUNCATE TABLE clients;
TRUNCATE TABLE users;
TRUNCATE TABLE departments;
TRUNCATE TABLE companies;
TRUNCATE TABLE subscriptions;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- 1. SUBSCRIPTIONS (5 Modules)
-- ============================================

INSERT INTO subscriptions (
  id, moduleMarketing, moduleConvey, moduleLitigation,
  moduleAccounts, moduleHR, maxUsers, maxFiles, isActive
) VALUES
(1, TRUE, TRUE, TRUE, TRUE, TRUE, 50, 10000, TRUE), -- Enterprise plan (all 5 modules) - Rubix
(2, TRUE, TRUE, FALSE, TRUE, FALSE, 10, 1000, TRUE); -- Professional plan (Marketing, Conveyancing, Accounts) - Asiah & Hisam

-- ============================================
-- 2. COMPANIES
-- ============================================

INSERT INTO companies (id, name, subscriptionId) VALUES
(1, 'Rubix', 1), -- SuperAdmin company (full access)
(2, 'Asiah & Hisam', 2); -- Client company for testing

-- ============================================
-- 3. DEPARTMENTS
-- ============================================

INSERT INTO departments (id, name, description, headOfDepartment, color, companyId) VALUES
-- Rubix departments (6 departments including Front Desk)
(1, 'HR', 'Human resources and staff management', 'David HR', 'orange', 1),
(2, 'Marketing', 'Client acquisition and lead generation', 'Sarah Marketing', 'purple', 1),
(3, 'Accounts', 'Financial management and billing', 'Carol Finance', 'green', 1),
(4, 'Conveyancing', 'Property transactions (SPA, LOAN, POT, POC, Developer) + CO TAT compliance', 'Alice Property', 'blue', 1),
(5, 'Litigation', 'Court cases and legal disputes', 'Bob Lawyer', 'red', 1),
(6, 'Front Desk', 'Data entry for all file types', 'Front Desk Manager', 'gray', 1),

-- Asiah & Hisam departments
(7, 'HR', 'Human resources', 'Jane HR', 'orange', 2),
(8, 'Marketing', 'Lead generation', 'Michael Sales', 'purple', 2),
(9, 'Accounts', 'Billing and payments', 'Robert Money', 'green', 2),
(10, 'Conveyancing', 'Property transactions + CO TAT', 'Linda Convey', 'blue', 2),
(11, 'Litigation', 'Legal disputes', 'Tom Lawyer', 'red', 2),
(12, 'Front Desk', 'Data entry staff', 'Reception Head', 'gray', 2);

-- ============================================
-- 4. USERS
-- ============================================
-- Password for all users: "SuperLawyer@2025!" (bcrypt hashed)
-- Hash: $2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S
-- 5 Roles: SuperAdmin, Admin, Manager, PIC, User (Front Desk only)

INSERT INTO users (id, email, password, name, role, departmentId, isActive, companyId) VALUES
-- SuperAdmin (Rubix staff - system-wide access, no company restriction)
(1, 'superadmin@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Super Admin', 'SuperAdmin', 1, TRUE, NULL),

-- Rubix users (Company 1) - ALL roles and departments for full testing
(2, 'admin@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'John Admin', 'Admin', 1, TRUE, 1),

-- Managers for all departments
(3, 'manager.hr@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Anna HR Manager', 'Manager', 1, TRUE, 1),
(4, 'manager.marketing@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Sarah Marketing Manager', 'Manager', 2, TRUE, 1),
(5, 'manager.accounts@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'George Accounts Manager', 'Manager', 3, TRUE, 1),
(6, 'manager.convey@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Alice Conveyancing Manager', 'Manager', 4, TRUE, 1),
(7, 'manager.litigation@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Richard Litigation Manager', 'Manager', 5, TRUE, 1),

-- PICs for all departments
(8, 'pic.hr@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Helen HR PIC', 'PIC', 1, TRUE, 1),
(9, 'pic.marketing@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Mark Marketing PIC', 'PIC', 2, TRUE, 1),
(10, 'pic.accounts@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Lisa Accounts PIC', 'PIC', 3, TRUE, 1),
(11, 'pic.convey@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Bob Conveyancing PIC', 'PIC', 4, TRUE, 1),
(12, 'pic.litigation@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Carol Litigation PIC', 'PIC', 5, TRUE, 1),

-- Front Desk User (User role can ONLY be in Front Desk department)
(13, 'user.frontdesk@rubix.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'David Front Desk User', 'User', 6, TRUE, 1),

-- Asiah & Hisam users (Company 2) - ALL roles and departments for full testing
(14, 'admin@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Michael Admin', 'Admin', 7, TRUE, 2),

-- Managers for all departments
(15, 'manager.hr@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Linda HR Manager', 'Manager', 7, TRUE, 2),
(16, 'manager.marketing@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Sarah Marketing Manager', 'Manager', 8, TRUE, 2),
(17, 'manager.accounts@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'James Accounts Manager', 'Manager', 9, TRUE, 2),
(18, 'manager.convey@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Emily Conveyancing Manager', 'Manager', 10, TRUE, 2),
(19, 'manager.litigation@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Robert Litigation Manager', 'Manager', 11, TRUE, 2),

-- PICs for all departments
(20, 'pic.hr@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Patricia HR PIC', 'PIC', 7, TRUE, 2),
(21, 'pic.marketing@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'David Marketing PIC', 'PIC', 8, TRUE, 2),
(22, 'pic.accounts@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Jennifer Accounts PIC', 'PIC', 9, TRUE, 2),
(23, 'pic.convey@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Tom Conveyancing PIC', 'PIC', 10, TRUE, 2),
(24, 'pic.litigation@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Carol Litigation PIC', 'PIC', 11, TRUE, 2),

-- Front Desk User (User role can ONLY be in Front Desk department)
(25, 'user.frontdesk@ahs.com', '$2b$10$5w.X5qHTtC2GwFJVNUtzyOgAVa31yck/fiqmldMKLlBh1m.mON06S', 'Jane Front Desk User', 'User', 12, TRUE, 2);

-- ============================================
-- 5. CLIENTS
-- ============================================

INSERT INTO clients (id, name, nric, phone, address, email, companyId) VALUES
-- RUBIX Corporation clients
(1, 'Ahmad bin Abdullah', '850101-01-1234', '012-3456789', '123 Jalan Bukit, Kuala Lumpur', 'ahmad@email.com', 1),
(2, 'Siti Nurhaliza binti Hassan', '900505-02-5678', '013-9876543', '456 Taman Melawati, Selangor', 'siti@email.com', 1),
(3, 'Tan Wei Ming', '880808-10-9876', '014-5555666', '789 Jalan Ipoh, Kuala Lumpur', 'tanwm@email.com', 1),
(4, 'Rajesh Kumar', '920303-12-3456', '016-7778888', '321 Brickfields, Kuala Lumpur', 'rajesh@email.com', 1),

-- Asiah & Hisam clients
(5, 'Lee Chong Wei', '820612-08-1111', '017-2223333', '100 Jalan Sultan, Petaling Jaya', 'lcw@email.com', 2),
(6, 'Nurul Izzah binti Ismail', '950201-11-2222', '018-4445555', '200 Damansara Heights, Selangor', 'nurul@email.com', 2);

-- ============================================
-- 6. PROPERTIES
-- ============================================

INSERT INTO properties (
  id, propertyAddress, propertyType, developerName, unitNo,
  purchasePrice, loanAmount, projectName, title, titleType
) VALUES
(1, 'Lot 123, Jalan Tun Razak, KL', 'Condominium', 'Sunway Property', 'A-12-05', 650000.00, 520000.00, 'Sunway Velocity', 'Strata Title', 'Individual'),
(2, 'No 45, Taman Desa, Selangor', 'Terrace House', 'SP Setia', NULL, 850000.00, 680000.00, 'Setia Alam', 'Master Title', 'Landed'),
(3, 'Unit 10-3, KLCC Residences', 'Apartment', 'KLCC Holdings', '10-3', 1200000.00, 960000.00, 'KLCC Residences', 'Strata Title', 'High-rise'),
(4, 'Lot 88, Jalan Bangsar', 'Bungalow', 'Mah Sing Group', NULL, 2500000.00, 0.00, 'Bangsar Heights', 'Individual Title', 'Landed'),
(5, 'B-5-12, The Gardens', 'Serviced Apartment', 'UEM Sunrise', 'B-5-12', 950000.00, 760000.00, 'The Gardens', 'Strata Title', 'Serviced');

-- ============================================
-- 7. FINANCIALS
-- ============================================

INSERT INTO financials (
  id, totalQuotation, legalFees, subsidiaryFees, disbursement,
  sst, stampDuty, paidToDate, balanceUnpaid, statusPayment
) VALUES
(1, 15000.00, 8000.00, 2000.00, 1500.00, 600.00, 2900.00, 10000.00, 5000.00, 'Partial'),
(2, 20000.00, 10000.00, 3000.00, 2000.00, 800.00, 4200.00, 20000.00, 0.00, 'Paid'),
(3, 25000.00, 12000.00, 4000.00, 2500.00, 1000.00, 5500.00, 15000.00, 10000.00, 'Partial'),
(4, 30000.00, 15000.00, 5000.00, 3000.00, 1200.00, 5800.00, 0.00, 30000.00, 'Unpaid'),
(5, 18000.00, 9000.00, 2500.00, 1800.00, 720.00, 3980.00, 18000.00, 0.00, 'Paid');

-- ============================================
-- 8. FILES
-- ============================================

INSERT INTO files (
  id, refNumber, pic, fileType, dof, handoverDate, fileStatus,
  fileFrom, internalIntroducer, year, department,
  actingFor, bank, spaDate, completionDate,
  clientId, propertyId, financialId
) VALUES
-- RUBIX Corporation files
(1, 'SPA-2024-001', 'Bob Conveyancing PIC', 'SPA', '2024-01-15', '2024-01-20', 'Active', 'Walk-in', 'Sarah Marketing Manager', 2024, 'Conveyancing', 'P', NULL, '2024-01-18', NULL, 1, 1, 1),
(2, 'LOAN-2024-002', 'Bob Conveyancing PIC', 'LOAN', '2024-02-10', '2024-02-12', 'Completed', 'Referral', 'Alice Conveyancing Manager', 2024, 'Conveyancing', 'P', 'Maybank', NULL, '2024-03-01', 2, 2, 2),
(3, 'POT-2024-003', 'Bob Conveyancing PIC', 'POT', '2024-03-05', '2024-03-08', 'Active', 'Agent', 'Alice Conveyancing Manager', 2024, 'Conveyancing', 'P&V', NULL, NULL, NULL, 3, 3, 3),
(4, 'LIT-2024-004', 'Carol Litigation PIC', 'Litigation', '2024-04-01', NULL, 'Pending', 'Walk-in', NULL, 2024, 'Litigation', NULL, NULL, NULL, NULL, 4, 4, 4),

-- Asiah & Hisam files
(5, 'SPA-2024-005', 'Tom Conveyancing PIC', 'SPA', '2024-05-01', '2024-05-05', 'Active', 'Online', 'Michael Admin', 2024, 'Conveyancing', 'V', NULL, '2024-05-03', NULL, 5, 5, 5);

-- ============================================
-- 9. STAGE MASTERS & FILE STAGES
-- ============================================
-- NOTE: Stage masters and file stages are loaded separately
-- Run these commands in order:
-- 1. mysql -u root super_lawyer -e "source database/seed.sql"
-- 2. mysql -u root super_lawyer -e "source database/seed-stages.sql"
-- 3. mysql -u root super_lawyer -e "source database/seed-file-stages.sql"

-- ============================================
-- SUMMARY
-- ============================================

SELECT '✅ Seed data inserted successfully!' AS Status;

SELECT 'SUMMARY' as Info,
  (SELECT COUNT(*) FROM subscriptions) as Subscriptions,
  (SELECT COUNT(*) FROM companies) as Companies,
  (SELECT COUNT(*) FROM departments) as Departments,
  (SELECT COUNT(*) FROM users) as Users,
  (SELECT COUNT(*) FROM clients) as Clients,
  (SELECT COUNT(*) FROM properties) as Properties,
  (SELECT COUNT(*) FROM financials) as Financials,
  (SELECT COUNT(*) FROM files) as Files,
  (SELECT COUNT(*) FROM stage_masters) as 'Stage Masters',
  (SELECT COUNT(*) FROM file_stages) as 'File Stages';

-- Show login credentials
SELECT '=== LOGIN CREDENTIALS ===' AS Info;
SELECT
  name as Name,
  email as Email,
  'SuperLawyer@2025!' as Password,
  role as Role,
  CASE
    WHEN companyId IS NULL THEN 'Rubix (SuperAdmin)'
    ELSE (SELECT name FROM companies WHERE id = users.companyId)
  END as Company
FROM users
ORDER BY id;
