-- ============================================
-- SUPER LAWYER SYSTEM - SEED DATA (PART 1)
-- RUBIX Corporation + Asiah & Hisam
-- ============================================
-- Part 1: Companies, Subscriptions, Departments, Users
-- Run BEFORE seed-stages.sql
-- ============================================

USE super_lawyer;

-- Disable foreign key checks for clean inserts
SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing data
DELETE FROM users;
DELETE FROM departments;
DELETE FROM companies;
DELETE FROM subscriptions;

-- Reset auto-increment counters
ALTER TABLE subscriptions AUTO_INCREMENT = 1;
ALTER TABLE companies AUTO_INCREMENT = 1;
ALTER TABLE departments AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 1;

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
-- 3. DEPARTMENTS (5 departments for Asiah & Hisam)
-- ============================================
-- Note: RUBIX has no departments (SuperAdmin doesn't need them)

INSERT INTO departments (id, name, description, headOfDepartment, color, companyId) VALUES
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
-- PART 1 COMPLETE
-- ============================================

SELECT '✅ Part 1 seed data inserted successfully!' AS Status;

SELECT 'PART 1 SUMMARY' as Info,
  (SELECT COUNT(*) FROM subscriptions) as Subscriptions,
  (SELECT COUNT(*) FROM companies) as Companies,
  (SELECT COUNT(*) FROM departments) as Departments,
  (SELECT COUNT(*) FROM users) as Users;

SELECT '⏭️  NEXT STEP: Run seed-stages.sql to create stage definitions' AS NextStep;
