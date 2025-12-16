-- ============================================
-- SUPER LAWYER SYSTEM - SEED DATA
-- RUBIX Corporation + Asiah & Hisam Law Firm
-- ============================================

USE super_lawyer;

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing data (development only!)
TRUNCATE TABLE file_type;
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
-- 1. SUBSCRIPTIONS
-- ============================================

INSERT INTO subscriptions (
  id, moduleMarketing, moduleConvey, moduleLitigation,
  moduleAccounts, moduleHR, maxUsers, maxFiles, isActive
) VALUES
-- RUBIX Corporation subscription (unlimited)
(1, TRUE, TRUE, TRUE, TRUE, TRUE, 999, 999999, TRUE),
-- Asiah & Hisam subscription (Enterprise plan - all modules enabled)
(2, TRUE, TRUE, TRUE, TRUE, TRUE, 50, 10000, TRUE);

-- ============================================
-- 2. COMPANIES
-- ============================================

INSERT INTO companies (id, name, subscriptionId) VALUES
(1, 'RUBIX Corporation', 1), -- System owner
(2, 'Asiah & Hisam', 2);      -- First client

-- ============================================
-- 3. DEPARTMENTS (Asiah & Hisam only)
-- ============================================

INSERT INTO departments (id, name, description, headOfDepartment, color, companyId) VALUES
-- Asiah & Hisam departments
(1, 'Marketing', 'Client acquisition and lead generation', 'Marketing Manager', 'purple', 2),
(2, 'Conveyancing', 'Property transactions (SPA, LOAN, POT, POC, Developer) + CO TAT compliance', 'Conveyancing Manager', 'blue', 2),
(3, 'Litigation', 'Court cases and legal disputes', 'Litigation Manager', 'red', 2),
(4, 'Accounts', 'Financial management and billing', 'Accounts Manager', 'green', 2),
(5, 'HR', 'Human resources and staff management', 'HR Manager', 'orange', 2);

-- ============================================
-- 4. USERS
-- ============================================
-- Password for all users: "SuperLawyer@2025!" (bcrypt hashed)
-- Hash: $2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW

INSERT INTO users (id, email, password, name, role, departmentId, isActive, companyId) VALUES
-- ============================================
-- RUBIX Corporation (SuperAdmin)
-- ============================================
(1, 'superadmin@rubix.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Super Admin', 'SuperAdmin', NULL, TRUE, NULL),

-- ============================================
-- Asiah & Hisam Users (13 users)
-- Manager + PIC for all departments
-- User/Front Desk only for Conveyancing and Litigation (file-handling departments)
-- ============================================

-- Admin (company-wide access)
(2, 'admin@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Admin User', 'Admin', NULL, TRUE, 2),

-- Marketing Department (Manager and PIC only - no User/Front Desk needed)
(3, 'manager.marketing@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Marketing Manager', 'Manager', 1, TRUE, 2),
(4, 'pic.marketing@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Marketing PIC', 'PIC', 1, TRUE, 2),

-- Conveyancing Department (Full team: Manager, PIC, User/Front Desk)
(5, 'manager.convey@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Conveyancing Manager', 'Manager', 2, TRUE, 2),
(6, 'pic.convey@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Conveyancing PIC', 'PIC', 2, TRUE, 2),
(7, 'user.convey@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Conveyancing User', 'User', 2, TRUE, 2),

-- Litigation Department (Full team: Manager, PIC, User/Front Desk)
(8, 'manager.litigation@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Litigation Manager', 'Manager', 3, TRUE, 2),
(9, 'pic.litigation@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Litigation PIC', 'PIC', 3, TRUE, 2),
(10, 'user.litigation@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Litigation User', 'User', 3, TRUE, 2),

-- Accounts Department (Manager and PIC only - no User/Front Desk needed)
(11, 'manager.accounts@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Accounts Manager', 'Manager', 4, TRUE, 2),
(12, 'pic.accounts@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'Accounts PIC', 'PIC', 4, TRUE, 2),

-- HR Department (Manager and PIC only - no User/Front Desk needed)
(13, 'manager.hr@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'HR Manager', 'Manager', 5, TRUE, 2),
(14, 'pic.hr@ash.com', '$2b$10$hepRsxXyhoOHrzTXiN1uPe8x1PXrFKCJHH/tjIqV/FzRWSRiWnhnW', 'HR PIC', 'PIC', 5, TRUE, 2);

-- ============================================
-- 5. CLIENTS (10 Malaysian clients for Asiah & Hisam)
-- ============================================

INSERT INTO clients (id, name, nric, phone, address, email, companyId) VALUES
(1, 'Ahmad bin Abdullah', '850101-01-1234', '012-3456789', 'No. 15, Jalan Bukit Bintang, 50200 Kuala Lumpur', 'ahmad.abdullah@email.com', 2),
(2, 'Siti Nurhaliza binti Hassan', '900505-02-5678', '013-9876543', '25, Taman Melawati, 53100 Selangor', 'siti.nurhaliza@email.com', 2),
(3, 'Tan Wei Ming', '880808-10-9876', '014-5555666', '89, Jalan Ipoh, 51200 Kuala Lumpur', 'tanweiming@email.com', 2),
(4, 'Rajesh Kumar a/l Ramasamy', '920303-12-3456', '016-7778888', '12, Brickfields, 50470 Kuala Lumpur', 'rajesh.kumar@email.com', 2),
(5, 'Lee Chong Wei', '820612-08-1111', '017-2223333', '100, Jalan Sultan Ismail, 50250 Kuala Lumpur', 'lcw@email.com', 2),
(6, 'Nurul Izzah binti Ismail', '950201-11-2222', '018-4445555', '200, Damansara Heights, 50490 Kuala Lumpur', 'nurul.izzah@email.com', 2),
(7, 'David Lim Kah Wai', '870707-14-3333', '019-6667777', '300, Jalan Ampang, 50450 Kuala Lumpur', 'david.lim@email.com', 2),
(8, 'Priya Ramesh', '910404-05-4444', '011-8889999', '400, Mont Kiara, 50480 Kuala Lumpur', 'priya.ramesh@email.com', 2),
(9, 'Wong Mei Ling', '930909-07-5555', '012-1112222', '500, Bangsar, 59100 Kuala Lumpur', 'wong.meiling@email.com', 2),
(10, 'Muhammad Faiz bin Omar', '860606-03-6666', '013-3334444', '600, Cheras, 56000 Kuala Lumpur', 'faiz.omar@email.com', 2);

-- ============================================
-- 6. PROPERTIES (10 properties)
-- ============================================

INSERT INTO properties (
  id, propertyAddress, propertyType, developerName, unitNo,
  purchasePrice, loanAmount, projectName, title, titleType
) VALUES
(1, 'Lot 123, Jalan Tun Razak, KL', 'Condominium', 'Sunway Property', 'A-12-05', 650000.00, 520000.00, 'Sunway Velocity', 'Strata Title', 'Individual'),
(2, 'No 45, Taman Desa, Selangor', 'Terrace House', 'SP Setia', NULL, 850000.00, 680000.00, 'Setia Alam', 'Master Title', 'Landed'),
(3, 'Unit 10-3, KLCC Residences', 'Apartment', 'KLCC Holdings', '10-3', 1200000.00, 960000.00, 'KLCC Residences', 'Strata Title', 'High-rise'),
(4, 'Lot 88, Jalan Bangsar', 'Bungalow', 'Mah Sing Group', NULL, 2500000.00, 0.00, 'Bangsar Heights', 'Individual Title', 'Landed'),
(5, 'B-5-12, The Gardens', 'Serviced Apartment', 'UEM Sunrise', 'B-5-12', 950000.00, 760000.00, 'The Gardens', 'Strata Title', 'Serviced'),
(6, 'No 77, Subang Jaya', 'Semi-D', 'IJM Land', NULL, 1100000.00, 880000.00, 'Subang Bestari', 'Master Title', 'Landed'),
(7, 'C-8-9, Mont Kiara', 'Condominium', 'UOA Development', 'C-8-9', 1350000.00, 1080000.00, 'Mont Kiara Sophia', 'Strata Title', 'High-rise'),
(8, 'No 33, Damansara Heights', 'Terrace House', 'Paramount Property', NULL, 1650000.00, 1320000.00, 'Damansara Utama', 'Individual Title', 'Landed'),
(9, 'D-12-1, Pavilion Residences', 'Serviced Apartment', 'Pavilion Group', 'D-12-1', 1800000.00, 1440000.00, 'Pavilion KL', 'Strata Title', 'Serviced'),
(10, 'Lot 99, Cyberjaya', 'Office Lot', 'Setia Haruman', 'A-3-5', 750000.00, 600000.00, 'Cyber Tower', 'Strata Title', 'Commercial');

-- ============================================
-- 7. FINANCIALS (10 financial records)
-- ============================================

INSERT INTO financials (
  id, totalQuotation, legalFees, subsidiaryFees, disbursement,
  sst, stampDuty, paidToDate, balanceUnpaid, statusPayment
) VALUES
(1, 15000.00, 8000.00, 2000.00, 1500.00, 600.00, 2900.00, 10000.00, 5000.00, 'Partial'),
(2, 20000.00, 10000.00, 3000.00, 2000.00, 800.00, 4200.00, 20000.00, 0.00, 'Paid'),
(3, 25000.00, 12000.00, 4000.00, 2500.00, 1000.00, 5500.00, 15000.00, 10000.00, 'Partial'),
(4, 30000.00, 15000.00, 5000.00, 3000.00, 1200.00, 5800.00, 0.00, 30000.00, 'Unpaid'),
(5, 18000.00, 9000.00, 2500.00, 1800.00, 720.00, 3980.00, 18000.00, 0.00, 'Paid'),
(6, 22000.00, 11000.00, 3500.00, 2200.00, 880.00, 4420.00, 12000.00, 10000.00, 'Partial'),
(7, 28000.00, 14000.00, 4500.00, 2800.00, 1120.00, 5580.00, 28000.00, 0.00, 'Paid'),
(8, 16000.00, 8500.00, 2200.00, 1600.00, 640.00, 3060.00, 8000.00, 8000.00, 'Partial'),
(9, 35000.00, 17000.00, 6000.00, 3500.00, 1400.00, 7100.00, 20000.00, 15000.00, 'Partial'),
(10, 12000.00, 6000.00, 1800.00, 1200.00, 480.00, 2520.00, 12000.00, 0.00, 'Paid');

-- ============================================
-- 8. FILES (15 files - all types distributed across departments)
-- ============================================

INSERT INTO files (
  id, refNumber, pic, fileType, dof, handoverDate, fileStatus,
  fileFrom, internalIntroducer, year, department,
  actingFor, bank, spaDate, completionDate,
  clientId, propertyId, financialId, currentStageId
) VALUES
-- SPA Files (Conveyancing) - Using CONVEY stages (IDs 1-17)
(1, 'SPA-2024-001', 'Conveyancing PIC', 'SPA', '2024-01-15', '2024-01-20', 'Active', 'Walk-in', 'Marketing Manager', 2024, 'Conveyancing', 'P', NULL, '2024-01-18', NULL, 1, 1, 1, 3),
(2, 'SPA-2024-002', 'Conveyancing PIC', 'SPA', '2024-02-10', '2024-02-15', 'Completed', 'Referral', 'Marketing PIC', 2024, 'Conveyancing', 'V', NULL, '2024-02-12', '2024-03-01', 2, 2, 2, 17),
(3, 'SPA-2024-003', 'Conveyancing PIC', 'SPA', '2024-03-05', '2024-03-08', 'Active', 'Agent', 'Marketing Manager', 2024, 'Conveyancing', 'P&V', NULL, '2024-03-07', NULL, 3, 3, 3, 12),
(4, 'SPA-2024-004', 'Conveyancing PIC', 'SPA', '2024-07-01', '2024-07-05', 'Active', 'Referral', NULL, 2024, 'Conveyancing', 'P', NULL, '2024-07-03', NULL, 4, 4, 4, 1),

-- LOAN Files (Conveyancing) - Using CONVEY stages (IDs 1-17)
(5, 'LOAN-2024-001', 'Conveyancing PIC', 'LOAN', '2024-02-20', '2024-02-25', 'Active', 'Online', 'Marketing PIC', 2024, 'Conveyancing', 'P', 'Maybank', NULL, NULL, 5, 5, 5, 5),
(6, 'LOAN-2024-002', 'Conveyancing PIC', 'LOAN', '2024-04-01', '2024-04-05', 'Completed', 'Walk-in', NULL, 2024, 'Conveyancing', 'P', 'CIMB Bank', NULL, '2024-05-01', 6, 6, 6, 17),
(7, 'LOAN-2024-003', 'Conveyancing PIC', 'LOAN', '2024-08-01', '2024-08-05', 'Active', 'Agent', 'Marketing Manager', 2024, 'Conveyancing', 'P', 'Public Bank', NULL, NULL, 7, 7, 7, 8),
(8, 'LOAN-2024-004', 'Conveyancing PIC', 'LOAN', '2024-09-01', '2024-09-05', 'Active', 'Online', NULL, 2024, 'Conveyancing', 'P', 'Hong Leong Bank', NULL, NULL, 8, 8, 8, 1),

-- POT Files (Conveyancing) - Using POT/POC stages (IDs 18-28)
(9, 'POT-2024-001', 'Conveyancing PIC', 'POT', '2024-03-10', '2024-03-15', 'Active', 'Referral', 'Marketing Manager', 2024, 'Conveyancing', 'P', NULL, NULL, NULL, 9, 9, 9, 20),
(10, 'POT-2024-002', 'Conveyancing PIC', 'POT', '2024-05-01', '2024-05-05', 'Active', 'Agent', NULL, 2024, 'Conveyancing', 'V', NULL, NULL, NULL, 10, 10, 10, 18),

-- POC Files (Conveyancing) - Using POT/POC stages (IDs 18-28)
(11, 'POC-2024-001', 'Conveyancing PIC', 'POC', '2024-04-15', '2024-04-20', 'Active', 'Walk-in', 'Marketing PIC', 2024, 'Conveyancing', 'P&V', NULL, NULL, NULL, 1, NULL, NULL, 22),

-- Developer Files (Conveyancing) - No stages defined yet, use NULL
(12, 'DEV-2024-001', 'Conveyancing PIC', 'Developer', '2024-05-20', '2024-05-25', 'Active', 'Developer', NULL, 2024, 'Conveyancing', 'P', NULL, '2024-05-22', NULL, 2, NULL, NULL, NULL),
(13, 'DEV-2024-002', 'Conveyancing PIC', 'Developer', '2024-06-01', '2024-06-05', 'Completed', 'Developer', 'Marketing Manager', 2024, 'Conveyancing', 'P', NULL, '2024-06-03', '2024-07-01', 3, NULL, NULL, NULL),

-- Litigation Files - Using LIT-01 stage (ID 56)
(14, 'LIT-2024-001', 'Litigation PIC', 'Litigation', '2024-01-20', NULL, 'Active', 'Walk-in', NULL, 2024, 'Litigation', NULL, NULL, NULL, NULL, 4, NULL, NULL, 56),
(15, 'LIT-2024-002', 'Litigation PIC', 'Litigation', '2024-03-15', NULL, 'Pending', 'Referral', 'Marketing PIC', 2024, 'Litigation', NULL, NULL, NULL, NULL, 5, NULL, NULL, 56);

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
  (SELECT COUNT(*) FROM files) as Files;

-- Show login credentials
SELECT '=== LOGIN CREDENTIALS ===' AS Info;
SELECT
  name as Name,
  email as Email,
  'password123' as Password,
  role as Role,
  CASE
    WHEN companyId IS NULL THEN 'RUBIX (SuperAdmin - All Companies)'
    ELSE (SELECT name FROM companies WHERE id = users.companyId)
  END as Company,
  CASE
    WHEN departmentId IS NULL THEN 'N/A (Admin/SuperAdmin)'
    ELSE (SELECT name FROM departments WHERE id = users.departmentId)
  END as Department
FROM users
ORDER BY
  CASE role
    WHEN 'SuperAdmin' THEN 1
    WHEN 'Admin' THEN 2
    WHEN 'Manager' THEN 3
    WHEN 'PIC' THEN 4
    WHEN 'User' THEN 5
  END,
  companyId,
  departmentId;

SELECT '=== FILE DISTRIBUTION ===' AS Info;
SELECT
  fileType as 'File Type',
  COUNT(*) as Total,
  SUM(CASE WHEN fileStatus = 'Active' THEN 1 ELSE 0 END) as Active,
  SUM(CASE WHEN fileStatus = 'Completed' THEN 1 ELSE 0 END) as Completed,
  SUM(CASE WHEN fileStatus = 'Pending' THEN 1 ELSE 0 END) as Pending
FROM files
GROUP BY fileType
ORDER BY fileType;
