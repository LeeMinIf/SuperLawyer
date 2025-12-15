-- =============================================
-- SUPER LAWYER SYSTEM - COMPLETE SEED DATA
-- =============================================
-- This file seeds ALL tables with sample data
-- Run: mysql -u root -p super_lawyer < database/seed-all.sql
-- =============================================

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
TRUNCATE TABLE stage_masters;
TRUNCATE TABLE files;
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
(1, TRUE, TRUE, TRUE, TRUE, TRUE, 50, 10000, TRUE), -- Enterprise plan (all 5 modules)
(2, TRUE, TRUE, FALSE, TRUE, FALSE, 20, 5000, TRUE), -- Professional plan (Marketing, Conveyancing, Accounts)
(3, TRUE, TRUE, FALSE, FALSE, FALSE, 10, 1000, TRUE); -- Starter plan (Marketing, Conveyancing only)

-- ============================================
-- 2. COMPANIES
-- ============================================
-- NOTE: RUBIX is the SuperAdmin organization, NOT a company
-- SuperAdmin users have companyId = NULL

INSERT INTO companies (id, name, subscriptionId) VALUES
(1, 'Ace Law Firm', 1), -- Enterprise plan (all 5 modules)
(2, 'Legal Solutions Sdn Bhd', 2), -- Professional plan
(3, 'Justice Partners', 3); -- Starter plan

-- ============================================
-- 3. DEPARTMENTS (5 per company)
-- ============================================

INSERT INTO departments (id, name, description, headOfDepartment, color, companyId) VALUES
-- Ace Law Firm departments (Company 1)
(1, 'HR', 'Human resources and staff management', 'Alice HR Manager', 'orange', 1),
(2, 'Marketing', 'Client acquisition and lead generation', 'Bob Marketing Manager', 'purple', 1),
(3, 'Accounts', 'Financial management and billing', 'Carol Finance Manager', 'green', 1),
(4, 'Conveyancing', 'Property transactions (SPA, LOAN, POT, POC, Developer) + CO TAT compliance', 'David Conveyancing Manager', 'blue', 1),
(5, 'Litigation', 'Court cases and legal disputes', 'Eve Litigation Manager', 'red', 1),

-- Legal Solutions departments (Company 2)
(6, 'HR', 'Human resources', 'Frank HR Head', 'orange', 2),
(7, 'Marketing', 'Lead generation', 'Grace Marketing Head', 'purple', 2),
(8, 'Accounts', 'Billing and payments', 'Henry Finance Head', 'green', 2),
(9, 'Conveyancing', 'Property transactions + CO TAT', 'Ivy Conveyancing Head', 'blue', 2),
(10, 'Litigation', 'Legal disputes', 'Jack Litigation Head', 'red', 2),

-- Justice Partners departments (Company 3)
(11, 'HR', 'Staff management', 'Karen HR Lead', 'orange', 3),
(12, 'Marketing', 'Client relations', 'Leo Marketing Lead', 'purple', 3),
(13, 'Accounts', 'Finance', 'Maria Finance Lead', 'green', 3),
(14, 'Conveyancing', 'Property law + CO TAT', 'Nina Conveyancing Lead', 'blue', 3),
(15, 'Litigation', 'Court cases', 'Oscar Litigation Lead', 'red', 3);

-- ============================================
-- 4. USERS (5 Roles: SuperAdmin, Admin, Manager, PIC, User)
-- ============================================
-- Password for all users: "SuperLawyer@2025"
-- Hash: $2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6

INSERT INTO users (id, email, password, name, role, departmentId, isActive, companyId) VALUES

-- SUPER ADMIN (RUBIX Staff - companyId = NULL)
(1, 'superadmin@rubix.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'RUBIX SuperAdmin', 'SuperAdmin', NULL, TRUE, NULL),

-- ACE LAW FIRM (Company 1) - Enterprise Plan
(2, 'admin@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Alice Admin', 'Admin', 1, TRUE, 1),
(3, 'manager.hr@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Bob HR Manager', 'Manager', 1, TRUE, 1),
(4, 'manager.marketing@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Carol Marketing Manager', 'Manager', 2, TRUE, 1),
(5, 'manager.accounts@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'David Accounts Manager', 'Manager', 3, TRUE, 1),
(6, 'manager.convey@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Eve Conveyancing Manager', 'Manager', 4, TRUE, 1),
(7, 'manager.litigation@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Frank Litigation Manager', 'Manager', 5, TRUE, 1),
(8, 'pic.convey1@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Grace Conveyancing PIC', 'PIC', 4, TRUE, 1),
(9, 'pic.convey2@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Henry Conveyancing PIC', 'PIC', 4, TRUE, 1),
(10, 'pic.litigation@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Ivy Litigation PIC', 'PIC', 5, TRUE, 1),
(11, 'user.marketing@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Jack Marketing User', 'User', 2, TRUE, 1),
(12, 'user.accounts@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Karen Accounts User', 'User', 3, TRUE, 1),

-- LEGAL SOLUTIONS (Company 2) - Professional Plan
(13, 'admin@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Leo Admin', 'Admin', 6, TRUE, 2),
(14, 'manager.marketing@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Maria Marketing Manager', 'Manager', 7, TRUE, 2),
(15, 'manager.convey@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Nina Conveyancing Manager', 'Manager', 9, TRUE, 2),
(16, 'pic.convey@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Oscar Conveyancing PIC', 'PIC', 9, TRUE, 2),
(17, 'user.accounts@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Paula Accounts User', 'User', 8, TRUE, 2),

-- JUSTICE PARTNERS (Company 3) - Starter Plan
(18, 'admin@justicepartners.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Quinn Admin', 'Admin', 11, TRUE, 3),
(19, 'manager.convey@justicepartners.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Rachel Conveyancing Manager', 'Manager', 14, TRUE, 3),
(20, 'pic.convey@justicepartners.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Sam Conveyancing PIC', 'PIC', 14, TRUE, 3);

-- ============================================
-- 5. CLIENTS
-- ============================================

INSERT INTO clients (id, name, nric, phone, address, email, companyId) VALUES
-- Ace Law Firm clients (Company 1)
(1, 'Ahmad bin Abdullah', '850101-01-1234', '012-3456789', '123 Jalan Bukit, Kuala Lumpur', 'ahmad@email.com', 1),
(2, 'Siti Nurhaliza binti Hassan', '900505-02-5678', '013-9876543', '456 Taman Melawati, Selangor', 'siti@email.com', 1),
(3, 'Tan Wei Ming', '880808-10-9876', '014-5555666', '789 Jalan Ipoh, Kuala Lumpur', 'tanwm@email.com', 1),
(4, 'Rajesh Kumar', '920303-12-3456', '016-7778888', '321 Brickfields, Kuala Lumpur', 'rajesh@email.com', 1),
(5, 'Nurul Izzah binti Ismail', '950201-11-2222', '018-4445555', '200 Damansara Heights, Selangor', 'nurul@email.com', 1),

-- Legal Solutions clients (Company 2)
(6, 'Lee Chong Wei', '820612-08-1111', '017-2223333', '100 Jalan Sultan, Petaling Jaya', 'lcw@email.com', 2),
(7, 'David Lim', '870707-14-3333', '019-6667777', '300 Jalan Ampang, Kuala Lumpur', 'davidlim@email.com', 2),
(8, 'Priya Ramesh', '910404-05-4444', '011-8889999', '400 Mont Kiara, Kuala Lumpur', 'priya@email.com', 2),

-- Justice Partners clients (Company 3)
(9, 'Wong Kar Wai', '780303-10-5555', '012-111222', '500 Jalan Gasing, Petaling Jaya', 'wkw@email.com', 3),
(10, 'Fatimah Zahra', '920505-12-6666', '013-333444', '600 Bandar Utama, Selangor', 'fatimah@email.com', 3);

-- ============================================
-- 6. PROPERTIES
-- ============================================

INSERT INTO properties (
  id, propertyAddress, propertyType, developerName, unitNo,
  purchasePrice, loanAmount, projectName, title, markupPrice, titleType
) VALUES
(1, '123 Taman Harmoni, Kuala Lumpur', 'Apartment', 'Harmoni Developments', 'A-12-05', 550000.00, 440000.00, 'Harmoni Heights', 'Strata Title', NULL, 'Residential'),
(2, '456 Bandar Sejahtera, Selangor', 'Terrace House', 'Sejahtera Builders', '45', 750000.00, 600000.00, 'Sejahtera Gardens', 'Individual Title', NULL, 'Residential'),
(3, '789 Kota Bahagia, Petaling Jaya', 'Semi-D', 'Bahagia Properties', '12', 1200000.00, 960000.00, 'Bahagia Residences', 'Master Title', NULL, 'Residential'),
(4, 'Lot 100, Jalan Industri, Shah Alam', 'Factory', NULL, NULL, 2500000.00, 2000000.00, 'Shah Alam Industrial Park', 'Industrial Title', NULL, 'Commercial'),
(5, '200 Kondominium Megah, Kuala Lumpur', 'Condo', 'Megah Developers', 'B-15-10', 850000.00, 680000.00, 'Megah Towers', 'Strata Title', NULL, 'Residential'),
(6, '300 Taman Setia, Subang Jaya', 'Terrace House', 'Setia Group', '78', 680000.00, 544000.00, 'Setia Eco Park', 'Individual Title', NULL, 'Residential'),
(7, '500 Pangsapuri Gemilang, Petaling Jaya', 'Apartment', 'Gemilang Builders', 'C-05-08', 420000.00, 336000.00, 'Gemilang Residence', 'Strata Title', NULL, 'Residential');

-- ============================================
-- 7. FINANCIALS
-- ============================================

INSERT INTO financials (
  id, totalQuotation, legalFees, subsidiaryFees, disbursement,
  sst, stampDuty, paidToDate, balanceUnpaid, statusPayment, remarks
) VALUES
(1, 15000.00, 8000.00, 2000.00, 1500.00, 600.00, 2900.00, 10000.00, 5000.00, 'Partial', 'Awaiting final payment'),
(2, 20000.00, 10000.00, 3000.00, 2000.00, 800.00, 4200.00, 20000.00, 0.00, 'Paid', 'Fully settled'),
(3, 25000.00, 12000.00, 4000.00, 2500.00, 1000.00, 5500.00, 15000.00, 10000.00, 'Partial', 'Payment plan agreed'),
(4, 30000.00, 15000.00, 5000.00, 3000.00, 1200.00, 5800.00, 0.00, 30000.00, 'Unpaid', 'Invoice sent'),
(5, 18000.00, 9000.00, 2500.00, 1800.00, 720.00, 3980.00, 18000.00, 0.00, 'Paid', 'Completed'),
(6, 22000.00, 11000.00, 3500.00, 2200.00, 880.00, 4420.00, 12000.00, 10000.00, 'Partial', 'Follow up required'),
(7, 12000.00, 6000.00, 1500.00, 1000.00, 480.00, 3020.00, 8000.00, 4000.00, 'Partial', 'Client requested installment');

-- ============================================
-- 8. FILES (Central hub table)
-- ============================================

INSERT INTO files (
  id, refNumber, pic, fileType, dof, handoverDate, fileStatus,
  fileFrom, internalIntroducer, year, department,
  actingFor, bank, spaDate, completionDate,
  clientId, propertyId, financialId, companyId
) VALUES
-- Ace Law Firm files (Company 1)
(1, 'SPA-2024-001', 'Grace Conveyancing PIC', 'SPA', '2024-01-15', '2024-01-20', 'Active', 'Walk-in', 'Jack Marketing User', 2024, 'Conveyancing', 'P', NULL, '2024-01-18', NULL, 1, 1, 1, 1),
(2, 'LOAN-2024-002', 'Henry Conveyancing PIC', 'LOAN', '2024-02-10', '2024-02-12', 'Completed', 'Referral', 'Carol Marketing Manager', 2024, 'Conveyancing', 'P', 'Maybank', NULL, '2024-03-01', 2, 2, 2, 1),
(3, 'POT-2024-003', 'Grace Conveyancing PIC', 'POT', '2024-03-05', '2024-03-08', 'Active', 'Agent', 'Eve Conveyancing Manager', 2024, 'Conveyancing', 'P&V', NULL, NULL, NULL, 3, 3, 3, 1),
(4, 'LIT-2024-004', 'Ivy Litigation PIC', 'Litigation', '2024-04-01', NULL, 'Pending', 'Walk-in', NULL, 2024, 'Litigation', NULL, NULL, NULL, NULL, 4, 4, 4, 1),

-- Legal Solutions files (Company 2)
(5, 'SPA-2024-005', 'Oscar Conveyancing PIC', 'SPA', '2024-05-01', '2024-05-05', 'Active', 'Online', 'Maria Marketing Manager', 2024, 'Conveyancing', 'V', NULL, '2024-05-03', NULL, 6, 5, 5, 2),
(6, 'LOAN-2024-006', 'Oscar Conveyancing PIC', 'LOAN', '2024-06-10', '2024-06-12', 'Completed', 'Referral', 'Leo Admin', 2024, 'Conveyancing', 'P', 'CIMB Bank', NULL, '2024-07-01', 7, 6, 6, 2),

-- Justice Partners files (Company 3)
(7, 'SPA-2024-007', 'Sam Conveyancing PIC', 'SPA', '2024-07-15', '2024-07-18', 'Active', 'Walk-in', 'Quinn Admin', 2024, 'Conveyancing', 'P', NULL, '2024-07-20', NULL, 9, 7, 7, 3);

-- ============================================
-- SUMMARY
-- ============================================

SELECT '✅ ALL DATA SEEDED SUCCESSFULLY!' AS Status;

SELECT 'DATA SUMMARY' AS Info,
  (SELECT COUNT(*) FROM subscriptions) AS Subscriptions,
  (SELECT COUNT(*) FROM companies) AS Companies,
  (SELECT COUNT(*) FROM departments) AS Departments,
  (SELECT COUNT(*) FROM users) AS Users,
  (SELECT COUNT(*) FROM clients) AS Clients,
  (SELECT COUNT(*) FROM properties) AS Properties,
  (SELECT COUNT(*) FROM financials) AS Financials,
  (SELECT COUNT(*) FROM files) AS Files;

-- Show company breakdown
SELECT
  c.name AS Company,
  s.moduleMarketing AS Marketing,
  s.moduleConvey AS Conveyancing,
  s.moduleLitigation AS Litigation,
  s.moduleAccounts AS Accounts,
  s.moduleHR AS HR,
  (SELECT COUNT(*) FROM users WHERE companyId = c.id) AS Users,
  (SELECT COUNT(*) FROM files WHERE companyId = c.id) AS Files,
  (SELECT COUNT(*) FROM clients WHERE companyId = c.id) AS Clients
FROM companies c
JOIN subscriptions s ON c.subscriptionId = s.id
ORDER BY c.id;
