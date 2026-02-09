-- ============================================
-- SUPER LAWYER SYSTEM - MASTER SEED DATA
-- This is the ONLY seed file to use
-- All old seed files have been moved to database/old-seeds/
-- ============================================

-- Use the super_lawyer database
USE super_lawyer;

-- Disable foreign key checks for clean insert
SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing data (in reverse order due to foreign keys)
TRUNCATE TABLE challenge_results;
TRUNCATE TABLE challenge_participants;
TRUNCATE TABLE challenges;
TRUNCATE TABLE agents;
TRUNCATE TABLE agencies;
TRUNCATE TABLE activity_logs;
TRUNCATE TABLE export_logs;
TRUNCATE TABLE import_logs;
TRUNCATE TABLE notifications;
TRUNCATE TABLE file_metadata;
TRUNCATE TABLE file_stages;
TRUNCATE TABLE stage_masters;
TRUNCATE TABLE files;
TRUNCATE TABLE financials;
TRUNCATE TABLE properties;
TRUNCATE TABLE clients;
TRUNCATE TABLE users;
TRUNCATE TABLE departments;
TRUNCATE TABLE branches;
TRUNCATE TABLE law_firms;
TRUNCATE TABLE ref_number_config;
TRUNCATE TABLE companies;
TRUNCATE TABLE subscriptions;

-- HR Module Tables (truncate in reverse dependency order)
TRUNCATE TABLE hr_documents;
TRUNCATE TABLE kpi_file_contributions;
TRUNCATE TABLE kpi_scores;
TRUNCATE TABLE kpi_targets;
TRUNCATE TABLE kpi_metrics;
TRUNCATE TABLE training_participants;
TRUNCATE TABLE training_programs;
TRUNCATE TABLE performance_reviews;
TRUNCATE TABLE salary_components;
TRUNCATE TABLE leave_applications;
TRUNCATE TABLE leave_balances;
TRUNCATE TABLE leave_types;
TRUNCATE TABLE attendances;
TRUNCATE TABLE employees;

-- ============================================
-- 1. SUBSCRIPTIONS (Feature Flags)
-- ============================================
INSERT INTO subscriptions (id, moduleMarketing, moduleConvey, moduleLitigation, moduleAccounts, moduleHR, maxUsers, maxFiles, isActive) VALUES
(1, TRUE, TRUE, TRUE, TRUE, TRUE, 100, 10000, TRUE), -- Rubix (Full Access)
(2, TRUE, TRUE, FALSE, TRUE, TRUE, 50, 5000, TRUE);  -- Asiah & Hisam (No Litigation)

-- ============================================
-- 2. COMPANIES (Multi-Tenant)
-- ============================================
INSERT INTO companies (id, name, subscriptionId) VALUES
(1, 'Rubix', 1),
(2, 'Asiah & Hisam', 2);

-- ============================================
-- 3. LAW FIRMS
-- ============================================
INSERT INTO law_firms (id, name, shortName, parentFirmId, registrationNumber, address, city, state, postalCode, country, phone, email, companyId, isActive) VALUES
(1, 'Rubix Technology (M) Sdn. Bhd.', 'RBX', NULL, 'LF-2020-001', '123 Legal Street, Kuala Lumpur', 'Kuala Lumpur', 'Wilayah Persekutuan', '50000', 'Malaysia', '+60312345678', 'info@rubix.com', 1, TRUE),
(2, 'Asiah & Hisam', 'AHS', NULL, 'LF-2018-002', '456 Law Avenue, Petaling Jaya', 'Petaling Jaya', 'Selangor', '47800', 'Malaysia', '+60387654321', 'contact@ahs.com', 2, TRUE),
(3, 'Sanco', 'SNC', 2, 'LF-2018-003', '789 Business Street, Petaling Jaya', 'Petaling Jaya', 'Selangor', '47800', 'Malaysia', '+60387654321', 'contact@sanco.com', 2, TRUE);

-- ============================================
-- 4. BRANCHES
-- ============================================
INSERT INTO branches (id, lawFirmId, name, code, address, city, state, postalCode, country, phone, email, isHeadquarters, companyId, isActive) VALUES
(1, 1, 'Rubix HQ', 'RBX-HQ', '123 Legal Street, Kuala Lumpur', 'Kuala Lumpur', 'Wilayah Persekutuan', '50000', 'Malaysia', '+60312345678', 'hq@rubix.com', TRUE, 1, TRUE),
(2, 1, 'Rubix Johor Branch', 'RBX-JHR', '789 Branch Road, Johor Bahru', 'Johor Bahru', 'Johor', '80000', 'Malaysia', '+60723456789', 'johor@rubix.com', FALSE, 1, TRUE),
(3, 2, 'Asiah & Hisam Main Office', 'AHS-HQ', '456 Law Avenue, Petaling Jaya', 'Petaling Jaya', 'Selangor', '47800', 'Malaysia', '+60387654321', 'hq@ahs.com', TRUE, 2, TRUE),
(4, 2, 'Asiah & Hisam Branch Office', 'AHS-JHR', '789 Branch Road, Johor Bahru', 'Johor Bahru', 'Johor', '80000', 'Malaysia', '+60723456789', 'ashjb@ahs.com', FALSE, 2, TRUE),
(5, 3, 'Sanco Bangi', 'SNC-BANGI', '789 Branch Road, Bangi', 'Bangi', 'Selangor', '43650', 'Malaysia', '+60723456789', 'bangi@sanco.com', FALSE, 2, TRUE),
(6, 3, 'Sanco Perak', 'SNC-PRK', '456 Branch Road, Ipoh', 'Ipoh', 'Perak', '30000', 'Malaysia', '+60723456789', 'perak@sanco.com', FALSE, 2, TRUE);

-- ============================================
-- 5. REF NUMBER CONFIG
-- ============================================
INSERT INTO ref_number_config (id, fileType, prefix, currentYear, currentSequence, companyId) VALUES
(1, 'SPA', 'SPA', 2025, 1, 1),
(2, 'LOAN', 'LOAN', 2025, 1, 1),
(3, 'POT', 'POT', 2025, 1, 1),
(4, 'POC', 'POC', 2025, 1, 1),
(5, 'Litigation', 'LIT', 2025, 1, 1),
(6, 'Developer', 'DEV', 2025, 1, 1),
(7, 'SPA', 'SPA', 2025, 1, 2),
(8, 'LOAN', 'LOAN', 2025, 1, 2),
(9, 'POT', 'POT', 2025, 1, 2),
(10, 'POC', 'POC', 2025, 1, 2),
(11, 'Litigation', 'LIT', 2025, 1, 2),
(12, 'Developer', 'DEV', 2025, 1, 2);

-- ============================================
-- 6. DEPARTMENTS (6 departments per company - STANDARDIZED)
-- ============================================
INSERT INTO departments (id, name, description, headOfDepartment, color, companyId) VALUES
-- Rubix Departments
(1, 'HR', 'Human Resources Department', 'Anna HR Manager', '#FF6B6B', 1),
(2, 'Marketing', 'Marketing & Client Acquisition', 'Sarah Marketing Manager', '#4ECDC4', 1),
(3, 'Conveyancing', 'Property & Conveyancing Services', 'Alice Conveyancing Manager', '#95E1D3', 1),
(4, 'Litigation', 'Court Cases & Legal Disputes', 'Richard Litigation Manager', '#F38181', 1),
(5, 'Accounts', 'Finance & Accounting', 'George Accounts Manager', '#FFA07A', 1),
(6, 'Front Desk', 'Reception & Data Entry', 'David Front Desk User', '#B4E7CE', 1),

-- Asiah & Hisam Departments (SAME as Rubix)
(7, 'HR', 'Human Resources Department', 'Linda HR Manager', '#FF6B6B', 2),
(8, 'Marketing', 'Marketing & Client Acquisition', 'Emily Marketing Manager', '#4ECDC4', 2),
(9, 'Conveyancing', 'Property & Conveyancing Services', 'Emily Conveyancing Manager', '#95E1D3', 2),
(10, 'Litigation', 'Court Cases & Legal Disputes', NULL, '#F38181', 2),
(11, 'Accounts', 'Finance & Accounting', 'Tom Accounts Manager', '#FFA07A', 2),
(12, 'Front Desk', 'Reception & Data Entry', 'Rachel Front Desk', '#B4E7CE', 2);

-- ============================================
-- 7. USERS (Passwords: all "SuperLawyer@2025!")
-- Password hash: $2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi
-- Note: Changed from $2y$ (PHP) to $2b$ (Node.js bcryptjs compatible)
-- ============================================
INSERT INTO users (id, email, password, name, role, departmentId, isActive, companyId) VALUES
-- RUBIX USERS
-- SuperAdmin (No company, can access all)
(1, 'superadmin@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Super Admin', 'SuperAdmin', 1, TRUE, NULL),

-- Rubix Admin
(2, 'admin@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'John Admin', 'Admin', 1, TRUE, 1),

-- Rubix Partner (Managing Partner - No department, firm-wide view)
(28, 'partner@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Robert Managing Partner', 'Partner', NULL, TRUE, 1),

-- Rubix Managers (5 departments)
(3, 'manager.hr@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Anna HR Manager', 'Manager', 1, TRUE, 1),
(4, 'manager.marketing@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Sarah Marketing Manager', 'Manager', 2, TRUE, 1),
(5, 'manager.accounts@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'George Accounts Manager', 'Manager', 5, TRUE, 1),
(6, 'manager.convey@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Alice Conveyancing Manager', 'Manager', 3, TRUE, 1),
(7, 'manager.litigation@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Richard Litigation Manager', 'Manager', 4, TRUE, 1),

-- Rubix PICs (File Handlers)
(8, 'pic.hr@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Helen HR PIC', 'PIC', 1, TRUE, 1),
(9, 'pic.marketing@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Mark Marketing PIC', 'PIC', 2, TRUE, 1),
(10, 'pic.accounts@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Lisa Accounts PIC', 'PIC', 5, TRUE, 1),
(11, 'pic.convey@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Hadi Convey PIC', 'PIC', 3, TRUE, 1),
(12, 'pic.litigation@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Haji Litigation PIC', 'PIC', 4, TRUE, 1),

-- Rubix Front Desk (Data Entry)
(13, 'user.frontdesk@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'David Front Desk User', 'User', 6, TRUE, 1),

-- ASIAH & HISAM USERS
-- Admin
(14, 'admin@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Michael Admin', 'Admin', 7, TRUE, 2),

-- Asiah & Hisam Partner (Managing Partner - No department, firm-wide view)
(29, 'partner@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Catherine Managing Partner', 'Partner', NULL, TRUE, 2),

-- Managers (6 departments: HR=7, Marketing=8, Conveyancing=9, Litigation=10, Accounts=11, Front Desk=12)
(15, 'manager.hr@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Linda HR Manager', 'Manager', 7, TRUE, 2),
(16, 'manager.marketing@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Emily Marketing Manager', 'Manager', 8, TRUE, 2),
(17, 'manager.convey@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Emily Conveyancing Manager', 'Manager', 9, TRUE, 2),
(18, 'manager.litigation@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Robert Litigation Manager', 'Manager', 10, TRUE, 2),
(19, 'manager.accounts@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Tom Accounts Manager', 'Manager', 11, TRUE, 2),

-- PICs (6 departments)
(20, 'pic.hr@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Nina HR PIC', 'PIC', 7, TRUE, 2),
(21, 'pic.marketing@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Oscar Marketing PIC', 'PIC', 8, TRUE, 2),
(22, 'pic.convey@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Nurul Convey PIC', 'PIC', 9, TRUE, 2),
(23, 'pic.litigation@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Penny Litigation PIC', 'PIC', 10, TRUE, 2),
(24, 'pic.accounts@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Quinn Accounts PIC', 'PIC', 11, TRUE, 2),

-- Front Desk
(25, 'user.frontdesk@ahs.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Rachel Front Desk', 'User', 12, TRUE, 2),

-- Additional Conveyancing PICs for testing PIC Management (Rubix)
(26, 'pic.convey2@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Halim Convey PIC', 'PIC', 3, TRUE, 1),
(27, 'pic.convey3@rubix.com', '$2b$12$0KNPKUWsSwzCvMwOktS6I.Qrtg3PKPzk.6yVHYerAI6jsv0sTfKNi', 'Hassan Convey PIC', 'PIC', 3, TRUE, 1);

-- ============================================
-- 8. CLIENTS (Sample data - 20 clients for testing)
-- ============================================
INSERT INTO clients (id, name, nric, phone, email, address, companyId) VALUES
-- RUBIX CLIENTS (1-15)
(1, 'Ahmad bin Abdullah', '800101-01-1234', '+60123456789', 'ahmad@example.com', '123 Jalan Raja, Kuala Lumpur', 1),
(2, 'Siti Nurhaliza', '850215-14-5678', '+60187654321', 'siti@example.com', '456 Lorong Maarof, Bangsar', 1),
(3, 'Tan Chong Huat', '750530-10-9012', '+60198765432', 'tan@example.com', '789 Jalan Ampang, KL', 1),
(4, 'Kumar Suppiah', '900812-05-3456', '+60176543210', 'kumar@example.com', '321 Jalan Brickfields, KL', 1),
(5, 'Lim Mei Ling', '881225-07-7890', '+60165432109', 'lim@example.com', '654 Jalan Petaling, Chinatown', 1),
(6, 'Wong Kar Wai', '870920-08-3456', '+60122334455', 'wong@example.com', '111 Jalan Imbi, KL', 1),
(7, 'Nurul Ain', '910305-14-6789', '+60133445566', 'nurul@example.com', '222 Jalan Tun Razak, KL', 1),
(8, 'Chen Wei Ming', '840715-10-5432', '+60144556677', 'chen@example.com', '333 Jalan Sultan Ismail, KL', 1),
(9, 'Raj Kumar', '890601-05-8765', '+60155667788', 'raj@example.com', '444 Jalan Bukit Bintang, KL', 1),
(10, 'Nur Aisyah', '930822-14-2345', '+60166778899', 'aisyah@example.com', '555 Jalan Cheras, KL', 1),
(11, 'David Tan', '860410-10-6789', '+60177889900', 'david@example.com', '666 Jalan Pudu, KL', 1),
(12, 'Salmah binti Ali', '880925-14-4321', '+60188990011', 'salmah@example.com', '777 Jalan Kepong, KL', 1),
(13, 'Lee Chong Wei', '850115-10-8901', '+60199001122', 'leecw@example.com', '888 Jalan Setiawangsa, KL', 1),
(14, 'Farah Natasha', '920730-14-5678', '+60111223344', 'farah@example.com', '999 Jalan Sentul, KL', 1),
(15, 'Muthu Krisnan', '870520-05-9012', '+60122334455', 'muthu@example.com', '1010 Jalan Segambut, KL', 1),

-- ASIAH & HISAM CLIENTS (16-25)
(16, 'Fatimah binti Hassan', '920405-06-2345', '+60123334444', 'fatimah@example.com', '987 Jalan Klang Lama, Selangor', 2),
(17, 'Lim Guan Hock', '810912-10-7654', '+60134445555', 'limgh@example.com', '123 Jalan PJ, Petaling Jaya', 2),
(18, 'Ravi Chandran', '890625-05-3210', '+60145556666', 'ravi@example.com', '456 Jalan SS2, PJ', 2),
(19, 'Nora Fateha', '910808-14-9876', '+60156667777', 'nora@example.com', '789 Jalan Sea Park, PJ', 2),
(20, 'Tan Siew Lan', '850330-14-6543', '+60167778888', 'tansl@example.com', '321 Jalan Gasing, PJ', 2),
(21, 'Hassan Ibrahim', '880715-01-2109', '+60178889999', 'hassan@example.com', '654 Jalan Damansara, PJ', 2),
(22, 'Chong Mei Fong', '920201-14-8765', '+60189990000', 'chongmf@example.com', '987 Jalan Paramount, PJ', 2),
(23, 'Suresh Kumar', '870425-05-4321', '+60191110000', 'suresh@example.com', '1122 Jalan Kelana Jaya, PJ', 2),
(24, 'Zainab Zainal', '900912-14-6789', '+60112223333', 'zainab@example.com', '2233 Jalan SS15, Subang', 2),
(25, 'Ooi Beng Huat', '860520-10-9012', '+60123334444', 'ooibh@example.com', '3344 Jalan USJ, Subang', 2);

-- ============================================
-- 9. PROPERTIES (Sample data - 20 properties)
-- ============================================
INSERT INTO properties (id, propertyAddress, propertyType, unitNo, developerName, purchasePrice, loanAmount, markupPrice, consent, title, titleType, companyId) VALUES
-- RUBIX PROPERTIES (1-15)
(1, 'Lot 123, Jalan Conlay, KL', 'Condominium', 'A-12-05', 'EcoWorld Development', 800000.00, 600000.00, 850000.00, 'Approved', 'Individual Title', 'Freehold', 1),
(2, 'No. 45, Jalan Bangsar, KL', 'Landed House', NULL, NULL, 1500000.00, 1200000.00, 1600000.00, 'Pending', 'Master Title', 'Leasehold', 1),
(3, 'Unit 789, Mont Kiara, KL', 'Apartment', 'B-08-12', 'UEM Sunrise', 650000.00, 500000.00, 680000.00, 'Approved', 'Strata Title', 'Freehold', 1),
(4, 'Lot 56, Setapak, KL', 'Commercial', 'G-01', 'IJM Land', 950000.00, 700000.00, 1000000.00, 'Approved', 'Individual Title', 'Freehold', 1),
(5, 'No. 12, Subang Jaya', 'Terrace House', NULL, 'Sunway Property', 750000.00, 550000.00, 800000.00, 'Pending', 'Master Title', 'Freehold', 1),
(6, 'Unit 456, KLCC, KL', 'Serviced Apartment', 'C-22-08', 'Mah Sing Group', 1200000.00, 900000.00, 1250000.00, 'Approved', 'Strata Title', 'Freehold', 1),
(7, 'Lot 88, Damansara Heights', 'Semi-D', NULL, 'Sunrise Bhd', 2200000.00, 1500000.00, 2300000.00, 'Pending', 'Individual Title', 'Freehold', 1),
(8, 'No. 15, Taman Tun Dr Ismail', 'Bungalow', NULL, NULL, 3500000.00, 2500000.00, 3600000.00, 'Approved', 'Individual Title', 'Freehold', 1),
(9, 'Unit 321, Cyberjaya', 'Studio', 'D-10-05', 'SP Setia', 350000.00, 280000.00, 380000.00, 'Approved', 'Strata Title', 'Leasehold', 1),
(10, 'Lot 77, Cheras', 'Shop Office', 'G-05', 'Eco World', 1800000.00, 1300000.00, 1900000.00, 'Pending', 'Strata Title', 'Freehold', 1),
(11, 'Unit 555, Wangsa Maju', 'Flat', 'E-15-12', 'PNB', 250000.00, 200000.00, 280000.00, 'Approved', 'Strata Title', 'Leasehold', 1),
(12, 'No. 99, Bukit Jalil', 'Cluster House', NULL, 'IOI Properties', 900000.00, 700000.00, 950000.00, 'Approved', 'Strata Title', 'Freehold', 1),
(13, 'Lot 22, Kota Kemuning', 'Semi-D', NULL, 'Gamuda Land', 1400000.00, 1000000.00, 1450000.00, 'Pending', 'Individual Title', 'Freehold', 1),
(14, 'Unit 888, The Sentral Residences', 'Luxury Condo', 'F-35-10', 'Mitsui Fudosan', 2800000.00, 2000000.00, 2900000.00, 'Approved', 'Strata Title', 'Freehold', 1),
(15, 'Lot 33, Shah Alam', 'Factory', NULL, 'I-Berhad', 5000000.00, 3500000.00, 5200000.00, 'Pending', 'Individual Title', 'Freehold', 1),

-- ASIAH & HISAM PROPERTIES (16-20)
(16, 'Unit 111, Sunway Pyramid', 'SOHO', 'G-20-03', 'Sunway Property', 600000.00, 450000.00, 650000.00, 'Approved', 'Strata Title', 'Freehold', 2),
(17, 'No. 88, SS2 PJ', 'Terrace House', NULL, NULL, 850000.00, 650000.00, 900000.00, 'Pending', 'Individual Title', 'Freehold', 2),
(18, 'Lot 45, Kelana Jaya', 'Semi-D', NULL, 'Paramount Property', 1600000.00, 1200000.00, 1700000.00, 'Approved', 'Individual Title', 'Freehold', 2),
(19, 'Unit 222, The Curve', 'Retail Space', 'G-08', 'Boustead Holdings', 2500000.00, 1800000.00, 2600000.00, 'Approved', 'Strata Title', 'Freehold', 2),
(20, 'No. 77, Bandar Utama', 'Bungalow', NULL, NULL, 4200000.00, 3000000.00, 4300000.00, 'Pending', 'Individual Title', 'Freehold', 2);

-- ============================================
-- 10. FINANCIALS (Sample data - 25 records)
-- ============================================
INSERT INTO financials (id, fileId, totalQuotation, legalFees, disbursement, sst, stampDuty, balanceUnpaid, paidToDate, statusPayment, companyId) VALUES
-- RUBIX FINANCIALS (1-18) - fileId matches file id (1-to-1 relationship)
(1, 1, 15000.00, 8000.00, 3000.00, 480.00, 3520.00, 5000.00, 10000.00, 'Partially Paid', 1),
(2, 2, 25000.00, 15000.00, 5000.00, 1200.00, 3800.00, 0.00, 25000.00, 'Fully Paid', 1),
(3, 3, 12000.00, 7000.00, 2500.00, 570.00, 1930.00, 12000.00, 0.00, 'Unpaid', 1),
(4, 4, 18000.00, 10000.00, 4000.00, 840.00, 3160.00, 8000.00, 10000.00, 'Partially Paid', 1),
(5, 5, 20000.00, 12000.00, 4500.00, 990.00, 2510.00, 15000.00, 5000.00, 'Partially Paid', 1),
(6, 6, 22000.00, 13000.00, 4800.00, 1074.00, 3126.00, 0.00, 22000.00, 'Fully Paid', 1),
(7, 7, 35000.00, 20000.00, 7000.00, 1620.00, 6380.00, 20000.00, 15000.00, 'Partially Paid', 1),
(8, 8, 45000.00, 25000.00, 9000.00, 2040.00, 8960.00, 0.00, 45000.00, 'Fully Paid', 1),
(9, 9, 8000.00, 5000.00, 1500.00, 390.00, 1110.00, 8000.00, 0.00, 'Unpaid', 1),
(10, 10, 28000.00, 16000.00, 6000.00, 1320.00, 4680.00, 10000.00, 18000.00, 'Partially Paid', 1),
(11, 11, 10000.00, 6000.00, 2000.00, 480.00, 1520.00, 5000.00, 5000.00, 'Partially Paid', 1),
(12, 12, 16000.00, 9000.00, 3500.00, 750.00, 2750.00, 0.00, 16000.00, 'Fully Paid', 1),
(13, 13, 32000.00, 18000.00, 6500.00, 1470.00, 6030.00, 15000.00, 17000.00, 'Partially Paid', 1),
(14, 14, 50000.00, 28000.00, 10000.00, 2280.00, 9720.00, 0.00, 50000.00, 'Fully Paid', 1),
(15, 15, 75000.00, 40000.00, 15000.00, 3300.00, 16700.00, 40000.00, 35000.00, 'Partially Paid', 1),
(16, 16, 14000.00, 8000.00, 3000.00, 660.00, 2340.00, 14000.00, 0.00, 'Unpaid', 1),
(17, 17, 19000.00, 11000.00, 4000.00, 900.00, 3100.00, 8000.00, 11000.00, 'Partially Paid', 1),
(18, 18, 24000.00, 14000.00, 5000.00, 1140.00, 3860.00, 0.00, 24000.00, 'Fully Paid', 1),

-- ASIAH & HISAM FINANCIALS (19-25) - fileId matches file id (1-to-1 relationship)
(19, 19, 11000.00, 6500.00, 2200.00, 522.00, 1778.00, 6000.00, 5000.00, 'Partially Paid', 2),
(20, 20, 17000.00, 10000.00, 3500.00, 810.00, 2690.00, 0.00, 17000.00, 'Fully Paid', 2),
(21, 21, 30000.00, 17000.00, 6500.00, 1410.00, 5090.00, 15000.00, 15000.00, 'Partially Paid', 2),
(22, 22, 42000.00, 24000.00, 8500.00, 1950.00, 7550.00, 0.00, 42000.00, 'Fully Paid', 2),
(23, 23, 65000.00, 35000.00, 13000.00, 2880.00, 14120.00, 30000.00, 35000.00, 'Partially Paid', 2),
(24, 24, 13000.00, 7500.00, 2800.00, 618.00, 2082.00, 7000.00, 6000.00, 'Partially Paid', 2),
(25, 25, 21000.00, 12000.00, 4500.00, 990.00, 3510.00, 0.00, 21000.00, 'Fully Paid', 2);

-- ============================================
-- 11. FILES (Comprehensive - All file types for both companies)
-- ============================================
INSERT INTO files (id, refNumber, fileType, picId, dof, handoverDate, fileStatus, department, year, clientId, propertyId, pairingFile, actingFor, bank, bankBranch, agentBanker, agencyBank, loanSolicitor, purchaserSolicitor, vendorSolicitor, dateReceivedLI, dateClosedFile, spaDate, completionDate, estimatedCompDate, companyId) VALUES
-- RUBIX FILES (1-18) - All file types with PICs assigned
-- SPA Files (Conveyancing Department) - financialId removed, use financials.fileId instead
(1, 'RBX/SPA/2025/01/001', 'SPA','2025-01-15 10:00:00', '2025-01-20 14:00:00', 'In Progress', 'Conveyancing', 2025, 1, 1, 'RBX/LOAN/2025/01/001', 'Purchaser', 'Maybank', 'KLCC Branch', 'Ahmad Banker', 'Maybank Islamic', NULL, 'Messrs. Rubix Legal', 'Messrs. Vendor Solicitors', '2025-01-18 09:00:00', NULL, '2025-02-01', '2025-06-01', '2025-05-30', 1),
(2, 'RBX/SPA/2025/02/001', 'SPA','2025-02-20 09:00:00', '2025-02-25 10:00:00', 'In Progress', 'Conveyancing', 2025, 6, 6, 'RBX/LOAN/2025/02/001', 'Purchaser', 'CIMB Bank', 'Mid Valley Branch', 'Sarah Banker', NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. ABC Solicitors', '2025-02-22 11:00:00', NULL, '2025-03-15', '2025-07-15', '2025-07-10', 1),
(3, 'RBX/SPA/2025/03/001', 'SPA', 27, '2025-03-10 08:30:00', '2025-03-15 09:00:00', 'Completed', 'Conveyancing', 2025, 11,NULL, 'Purchaser & Vendor', 'Hong Leong Bank', 'KL Branch', 'David Officer', NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. XYZ Lawyers', '2025-03-12 10:00:00', '2025-06-20 14:00:00', '2025-04-01', '2025-06-20', '2025-06-15', 1),

-- LOAN Files (Conveyancing Department)
(4, 'RBX/LOAN/2025/01/001', 'LOAN','2025-01-15 11:00:00', '2025-01-20 15:00:00', 'In Progress', 'Conveyancing', 2025, 1, 1, 2, 'RBX/SPA/2025/01/001', 'Bank', 'Maybank', 'KLCC Branch', 'Ahmad Banker', 'Maybank Islamic', 'Messrs. Bank Panel Solicitors', NULL, NULL, '2025-01-19 10:00:00', NULL, NULL, NULL, NULL, 1),
(5, 'RBX/LOAN/2025/02/001', 'LOAN','2025-02-20 10:00:00', '2025-02-25 11:00:00', 'In Progress', 'Conveyancing', 2025, 6, 6, 7, 'RBX/SPA/2025/02/001', 'Bank', 'CIMB Bank', 'Mid Valley Branch', 'Sarah Banker', 'CIMB Islamic', 'Messrs. CIMB Panel', NULL, NULL, '2025-02-23 09:00:00', NULL, NULL, NULL, NULL, 1),
(6, 'RBX/LOAN/2025/04/001', 'LOAN', 27, '2025-04-05 09:30:00', '2025-04-10 10:00:00', 'In Progress', 'Conveyancing', 2025, 14, 14,NULL, 'Bank', 'RHB Bank', 'Bangsar Branch', 'Emily Banker', NULL, 'Messrs. RHB Panel Law', NULL, NULL, '2025-04-08 11:00:00', NULL, NULL, NULL, NULL, 1),

-- POT Files (Conveyancing Department)
(7, 'RBX/POT/2025/02/001', 'POT', 11, '2025-02-10 09:00:00', '2025-02-12 10:00:00', 'In Progress', 'Conveyancing', 2025, 2, 2,NULL, 'Purchaser & Vendor', 'CIMB Bank', 'Bangsar Branch', 'Siti Agent', NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. Vendor Law Firm', '2025-02-15 11:00:00', NULL, '2025-03-01', '2025-08-01', '2025-07-30', 1),
(8, 'RBX/POT/2025/03/001', 'POT', 26, '2025-03-20 08:00:00', '2025-03-25 09:00:00', 'In Progress', 'Conveyancing', 2025, 7, 7,NULL, 'Purchaser', 'Public Bank', 'Wangsa Maju Branch', 'Kumar Agent', NULL, NULL, 'Messrs. Rubix Legal', NULL, '2025-03-22 10:00:00', NULL, '2025-04-15', '2025-09-15', '2025-09-10', 1),

-- POC Files (Conveyancing Department)
(9, 'RBX/POC/2025/01/001', 'POC', 27, '2025-01-25 10:00:00', '2025-01-30 11:00:00', 'Completed', 'Conveyancing', 2025, 3, 3,NULL, 'Bank', 'AmBank', 'Subang Branch', 'Lina Officer', NULL, 'Messrs. AmBank Panel', NULL, NULL, '2025-01-28 09:00:00', '2025-05-10 15:00:00', NULL, '2025-05-10', '2025-05-05', 1),
(10, 'RBX/POC/2025/04/001', 'POC', 11, '2025-04-15 09:00:00', '2025-04-20 10:00:00', 'In Progress', 'Conveyancing', 2025, 9, 9,NULL, 'Bank', 'Bank Islam', 'Shah Alam Branch', 'Fatimah Agent', NULL, 'Messrs. Bank Islam Panel', NULL, NULL, '2025-04-18 11:00:00', NULL, NULL, '2025-10-15', '2025-10-10', 1),

-- Developer Files (Conveyancing Department)
(11, 'RBX/DEV/2025/04/001', 'Developer', 26, '2025-04-01 10:00:00', '2025-04-03 11:00:00', 'In Progress', 'Conveyancing', 2025, 4, 4,NULL, 'Developer', 'Public Bank', 'Mont Kiara Branch', 'Kumar Officer', NULL, NULL, NULL, 'Messrs. Developer Solicitors', NULL, NULL, NULL, NULL, NULL, 1),
(12, 'RBX/DEV/2025/05/001', 'Developer', 27, '2025-05-10 08:00:00', '2025-05-15 09:00:00', 'In Progress', 'Conveyancing', 2025, 8, 8,NULL, 'Developer', 'Maybank', 'TTDI Branch', 'Hassan Dev Manager', NULL, NULL, NULL, 'Messrs. EcoWorld Legal', NULL, NULL, NULL, NULL, NULL, 1),
(13, 'RBX/DEV/2025/06/001', 'Developer', 11, '2025-06-01 09:00:00', '2025-06-05 10:00:00', 'In Progress', 'Conveyancing', 2025, 13, 13,NULL, 'Developer', 'RHB Bank', 'Kota Kemuning Branch', 'Ali Dev Officer', NULL, NULL, NULL, 'Messrs. Gamuda Legal Panel', NULL, NULL, NULL, NULL, NULL, 1),

-- Litigation Files (Litigation Department)
(14, 'RBX/LIT/2025/03/001', 'Litigation', 12, '2025-03-05 08:00:00', '2025-03-07 09:00:00', 'In Progress', 'Litigation', 2025,NULL, 12, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. Opponent Solicitors', NULL, NULL, NULL, NULL, NULL, 1),
(15, 'RBX/LIT/2025/04/001', 'Litigation', 12, '2025-04-20 10:00:00', '2025-04-25 11:00:00', 'In Progress', 'Litigation', 2025,NULL, 16, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. Defendant Lawyers', NULL, NULL, NULL, NULL, NULL, 1),
(16, 'RBX/LIT/2025/05/001', 'Litigation', 12, '2025-05-15 09:00:00', '2025-05-20 10:00:00', 'In Progress', 'Litigation', 2025,NULL, 17, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. Respondent Attorneys', NULL, NULL, NULL, NULL, NULL, 1),

-- Additional files for variety
(17, 'RBX/SPA/2025/06/001', 'SPA', 11, '2025-06-10 10:00:00', '2025-06-15 11:00:00', 'In Progress', 'Conveyancing', 2025, 15, 15,NULL, 'Purchaser', 'Affin Bank', 'Shah Alam Branch', 'Nora Agent', NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. Seller Solicitors', '2025-06-12 09:00:00', NULL, '2025-07-01', '2025-12-01', '2025-11-25', 1),
(18, 'RBX/POT/2025/07/001', 'POT', 27, '2025-07-01 09:00:00', '2025-07-05 10:00:00', 'In Progress', 'Conveyancing', 2025, 5, 5,NULL, 'Purchaser', 'Bank Muamalat', 'Subang Branch', 'Zainab Officer', NULL, NULL, 'Messrs. Rubix Legal', 'Messrs. Transfer Lawyers', '2025-07-03 11:00:00', NULL, '2025-08-01', '2025-01-01', '2025-12-25', 1),

-- ASIAH & HISAM FILES (19-25) - All file types
-- SPA Files
(19, 'AHS/SPA/2025/02/001', 'SPA','2025-02-15 09:00:00', '2025-02-20 10:00:00', 'In Progress', 'Conveyancing', 2025, 16, 16, 19, 'AHS/LOAN/2025/02/001', 'Purchaser', 'Hong Leong Bank', 'Sunway Branch', 'Jason Banker', NULL, NULL, 'Messrs. Asiah & Hisam', 'Messrs. Seller Solicitors', '2025-02-18 11:00:00', NULL, '2025-03-10', '2025-07-10', '2025-07-05', 2),
(20, 'AHS/SPA/2025/03/001', 'SPA', 22, '2025-03-25 08:00:00', '2025-03-30 09:00:00', 'In Progress', 'Conveyancing', 2025, 20, 17,NULL, 'Purchaser & Vendor', 'RHB Bank', 'PJ Branch', 'Michelle Agent', NULL, NULL, 'Messrs. Asiah & Hisam', 'Messrs. Vendor Lawyers', '2025-03-28 10:00:00', NULL, '2025-04-20', '2025-08-20', '2025-08-15', 2),

-- LOAN Files
(21, 'AHS/LOAN/2025/02/001', 'LOAN','2025-02-15 10:00:00', '2025-02-20 11:00:00', 'In Progress', 'Conveyancing', 2025, 16, 16, 21, 'AHS/SPA/2025/02/001', 'Bank', 'Hong Leong Bank', 'Sunway Branch', 'Jason Banker', 'Hong Leong Islamic', 'Messrs. HLB Panel', NULL, NULL, '2025-02-19 09:00:00', NULL, NULL, NULL, NULL, 2),

-- POT Files
(22, 'AHS/POT/2025/04/001', 'POT', 22, '2025-04-10 09:00:00', '2025-04-15 10:00:00', 'In Progress', 'Conveyancing', 2025, 18, 18,NULL, 'Purchaser', 'Maybank', 'Kelana Jaya Branch', 'Ahmad Agent', NULL, NULL, 'Messrs. Asiah & Hisam', NULL, '2025-04-12 11:00:00', NULL, '2025-05-05', '2025-10-05', '2025-10-01', 2),

-- POC Files
(23, 'AHS/POC/2025/05/001', 'POC', 22, '2025-05-20 10:00:00', '2025-05-25 11:00:00', 'In Progress', 'Conveyancing', 2025, 22, 19,NULL, 'Bank', 'CIMB Bank', 'Paramount Branch', 'Siti Banker', NULL, 'Messrs. CIMB Panel Law', NULL, NULL, '2025-05-23 09:00:00', NULL, NULL, '2025-11-20', '2025-11-15', 2),

-- Developer Files
(24, 'AHS/DEV/2025/06/001', 'Developer', 22, '2025-06-15 08:00:00', '2025-06-20 09:00:00', 'In Progress', 'Conveyancing', 2025, 25, 20,NULL, 'Developer', 'Public Bank', 'Bandar Utama Branch', 'Kumar Dev Manager', NULL, NULL, NULL, 'Messrs. Developer Panel', NULL, NULL, NULL, NULL, NULL, 2),

-- Litigation Files
(25, 'AHS/LIT/2025/05/001', 'Litigation', 23, '2025-05-10 09:00:00', '2025-05-15 10:00:00', 'In Progress', 'Litigation', 2025,NULL, 25, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Messrs. Asiah & Hisam', 'Messrs. Defense Attorneys', NULL, NULL, NULL, NULL, NULL, 2);

-- ============================================
-- 12. STAGE MASTERS (Following docs/stage.md structure)
-- ============================================
INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, sequenceOrder) VALUES
-- CONVEYANCING STAGES (17 stages) - For SPA, LOAN, Developer files
(1, 'CONVEY-01', 'Initial File Opening & Setup', 'The law firm opens the case file, assigns it internally, contacts the client, and begins preparing documents including early drafting.', 'CONVEYANCING', 1),
(1, 'CONVEY-02', 'Consent & MOT Prep', 'The firm applies for necessary consents like developer consent, PR1MA consent, or prepares for transfer of ownership (MOT).', 'CONVEYANCING', 2),
(1, 'CONVEY-03', 'Agreement Execution', 'All parties (buyer, seller, borrower) sign the Sale and Purchase Agreement (SPA) and Loan Agreement (LA), which are then stamped.', 'CONVEYANCING', 3),
(1, 'CONVEY-04', 'Developer & SPA Solicitor Correspondence', 'The firm communicates with the developer or liquidator to obtain required property documents such as Letter of No Objection (LONO) or Redemption Statement (RS).', 'CONVEYANCING', 4),
(1, 'CONVEY-05', 'Loan Agreement Execution', 'The firm finalizes execution of the Loan Agreement and submits it as per the bank''s legal documentation process.', 'CONVEYANCING', 5),
(1, 'CONVEY-06', 'FA Stamping', 'Stamp duty for the Facility Agreement is paid and the stamped documents are forwarded to the lending bank.', 'CONVEYANCING', 6),
(1, 'CONVEY-07', 'Consent & Low-Cost Application', 'Applications for developer consent and low-cost housing approvals are submitted and monitored.', 'CONVEYANCING', 7),
(1, 'CONVEY-08', 'Kaveat Registration', 'The firm registers a caveat on behalf of the bank to protect the bank''s interest in the property.', 'CONVEYANCING', 8),
(1, 'CONVEY-09', 'Redeem Preparation', 'The firm compiles all necessary documents to allow the buyer''s bank to redeem (settle) the seller''s outstanding loan.', 'CONVEYANCING', 9),
(1, 'CONVEY-10', 'Redeem Execution', 'The buyer''s bank disburses the redemption sum to the seller''s bank to remove the existing charge.', 'CONVEYANCING', 10),
(1, 'CONVEY-11', 'Discharge of Charge Process', 'The seller''s bank provides discharge documents, and the firm ensures they are received and forwarded for title updates.', 'CONVEYANCING', 11),
(1, 'CONVEY-12', 'Stamp Duty & Adjudication', 'Stamp duty for transfer documents (Form 16A/16N, DRR) is calculated, paid, and documents are stamped.', 'CONVEYANCING', 12),
(1, 'CONVEY-13', 'Blanket Consent & PA', 'The firm obtains blanket consent from the developer and files additional documents like Power of Attorney.', 'CONVEYANCING', 13),
(1, 'CONVEY-14', 'Land Office Presentation', 'The complete set of title transfer documents is presented to the Land Office for official processing.', 'CONVEYANCING', 14),
(1, 'CONVEY-15', 'Bank Payment Processing (BPP)', 'The firm advises the bank to prepare the final disbursement (BPP) to the seller after presentation.', 'CONVEYANCING', 15),
(1, 'CONVEY-16', 'Bank Disbursement BPP', 'The buyer''s bank releases the balance purchase price to the seller and confirms it to the firm.', 'CONVEYANCING', 16),
(1, 'CONVEY-17', 'Finalization & Vacant Possession', 'The firm arranges for vacant possession (handover of keys) and sends original documents for safekeeping.', 'CONVEYANCING', 17),

-- POT/POC STAGES (13 stages) - For POT and POC files
(1, 'POT-POC-01', 'REQUEST DOCS (CLIENT)', 'Requesting initial documents from the client to begin the process.', 'POT_POC', 1),
(1, 'POT-POC-02', 'DRAFTING DOCS & SET APPOINTMENT', 'Preparing all necessary legal documents and scheduling an appointment for signing.', 'POT_POC', 2),
(1, 'POT-POC-03', 'SIGNING', 'All relevant parties are signing the legal documents.', 'POT_POC', 3),
(1, 'POT-POC-04', 'SUBMIT EXECUTION MOT (DEV)', 'Submitting the executed Memorandum of Transfer (MOT) to the developer.', 'POT_POC', 4),
(1, 'POT-POC-05', 'SUBMIT EXECUTION MOC (BANK)', 'Submitting the executed Memorandum of Charge (MOC) to the bank.', 'POT_POC', 5),
(1, 'POT-POC-06', 'REQUEST ORI TITLE (DEV)', 'Requesting the original title document from the developer.', 'POT_POC', 6),
(1, 'POT-POC-07', 'REQUEST SETTLEMENT OF LEGAL FEES, QUIT RENT & ASSESEMENT', 'Requesting final payment for legal fees and settlement of quit rent and assessment taxes.', 'POT_POC', 7),
(1, 'POT-POC-08', 'STAMPING LHDN (14A & 16A)', 'Getting the transfer (14A) and charge (16A) forms stamped by the Inland Revenue Board (LHDN).', 'POT_POC', 8),
(1, 'POT-POC-09', 'REQUEST ORIGINAL FA (BANK)', 'Requesting the original Facility Agreement from the financing bank.', 'POT_POC', 9),
(1, 'POT-POC-10', 'PRESENTATION / REGISTRATION LAND OFFICE', 'Presenting all stamped documents to the Land Office for official registration of transfer and charge.', 'POT_POC', 10),
(1, 'POT-POC-11', 'SAFEKEEPING', 'Placing all original and registered documents into secure storage.', 'POT_POC', 11),
(1, 'POT-POC-12', 'COMPLETED', 'The entire process is complete and the file is closed.', 'POT_POC', 12),

-- CIVIL/SYARIAH/LITIGATION STAGES (15 comprehensive stages)
(1, 'LIT-01', 'First Meeting & Case Assessment', 'Initial consultation with client to understand the case, review facts, and determine legal strategy.', 'CIVIL_SYARIAH', 1),
(1, 'LIT-02', 'Document Collection & Review', 'Gathering all relevant documents, contracts, correspondence, and evidence from the client.', 'CIVIL_SYARIAH', 2),
(1, 'LIT-03', 'Legal Research & Case Preparation', 'Conducting legal research, reviewing precedents, and preparing the legal framework for the case.', 'CIVIL_SYARIAH', 3),
(1, 'LIT-04', 'Drafting Court Documents', 'Preparing Statement of Claim, Defence, Affidavits, or other court pleadings as required.', 'CIVIL_SYARIAH', 4),
(1, 'LIT-05', 'Filing & Service of Documents', 'Filing court documents with the court registry and serving copies to the opposing party.', 'CIVIL_SYARIAH', 5),
(1, 'LIT-06', 'Case Management / Mention', 'Attending case management hearings or mentions to receive court directions and timelines.', 'CIVIL_SYARIAH', 6),
(1, 'LIT-07', 'Discovery & Inspection', 'Exchange of documents between parties, list of documents, and inspection of evidence.', 'CIVIL_SYARIAH', 7),
(1, 'LIT-08', 'Witness Statements & Expert Reports', 'Preparation of witness statements, affidavits, and obtaining expert reports if required.', 'CIVIL_SYARIAH', 8),
(1, 'LIT-09', 'Pre-Trial Conference', 'Attending pre-trial conference to narrow down issues, explore settlement, and prepare for trial.', 'CIVIL_SYARIAH', 9),
(1, 'LIT-10', 'Settlement Negotiations', 'Negotiating with opposing counsel to explore out-of-court settlement options.', 'CIVIL_SYARIAH', 10),
(1, 'LIT-11', 'Trial Preparation', 'Final preparation for trial including witness preparation, organizing exhibits, and trial bundles.', 'CIVIL_SYARIAH', 11),
(1, 'LIT-12', 'Trial / Hearing', 'Attending court trial or hearing, presenting evidence, examining witnesses, and making submissions.', 'CIVIL_SYARIAH', 12),
(1, 'LIT-13', 'Judgment & Orders', 'Receiving the court judgment or orders, reviewing the decision and implications.', 'CIVIL_SYARIAH', 13),
(1, 'LIT-14', 'Post-Judgment Actions', 'Taking necessary actions post-judgment: enforcement, appeal preparation, or cost taxation.', 'CIVIL_SYARIAH', 14),
(1, 'LIT-15', 'Case Completion & File Closure', 'Final steps including cost recovery, archiving documents, and closing the litigation file.', 'CIVIL_SYARIAH', 15),

-- SMALL ESTATE STAGES (10 stages)
(1, 'SE-01', 'Meeting Determination & Appointment Confirmation', 'Initial meeting with the client to understand the issue, discuss strategy, and confirm our appointment.', 'SMALL_ESTATE', 1),
(1, 'SE-02', 'Submission of Final & Complete Documents', 'Collection of all necessary and final documents from the client and heirs.', 'SMALL_ESTATE', 2),
(1, 'SE-03', 'Drafting, System Entry & Filing', 'Preparing drafts (Form A), entering details into the system (Myland), and filing the application.', 'SMALL_ESTATE', 3),
(1, 'SE-04', 'Draft Review & Confirmation by Client', 'Client and heirs review and confirm the accuracy of the prepared drafts.', 'SMALL_ESTATE', 4),
(1, 'SE-05', 'Follow-up on Hearing Date (Recurring)', 'Contacting the registrar every 2 weeks to check for the hearing date status.', 'SMALL_ESTATE', 5),
(1, 'SE-06', 'Receive Hearing Date via Land Office System', 'The hearing date is officially received and recorded from the Land Office system.', 'SMALL_ESTATE', 6),
(1, 'SE-07', 'Completing Attendance Docs & Oath Affirmation', 'Preparing attendance forms and Commissioner for Oaths affirmations for the heirs.', 'SMALL_ESTATE', 7),
(1, 'SE-08', 'Small Estate Hearing', 'Attending the hearing, bringing all supporting documents and original assets for the magistrate.', 'SMALL_ESTATE', 8),
(1, 'SE-09', 'Payment of Order', 'Making the required payment for the official order at the Land Office.', 'SMALL_ESTATE', 9),
(1, 'SE-10', 'Order Stamping & Confirmation by Land Office', 'Receiving the stamped and officially recognized order, then delivering it to the client.', 'SMALL_ESTATE', 10),

-- ORDER FOR SALE STAGES (10 stages)
(1, 'OFS-01', 'Meeting Determination & Appointment Confirmation', 'Initial meeting with the client to understand the case, strategize, and confirm our appointment.', 'ORDER_FOR_SALE', 1),
(1, 'OFS-02', 'Submission of Final & Complete Documents', 'Collection of all necessary and final documents from the client and heirs.', 'ORDER_FOR_SALE', 2),
(1, 'OFS-03', 'Drafting, System Entry & Filing', 'Reviewing documents, drafting the summons and all affidavits, and filing with the court.', 'ORDER_FOR_SALE', 3),
(1, 'OFS-04', 'Draft Review & Confirmation by Client', 'Client reviews and confirms all court documents and affidavits before they are finalized and filed.', 'ORDER_FOR_SALE', 4),
(1, 'OFS-05', 'Follow-up on Hearing Date (Recurring)', 'Checking the court system every 2 weeks for the updated hearing schedule.', 'ORDER_FOR_SALE', 5),
(1, 'OFS-06', 'Receive Hearing Date via Court System', 'The official hearing date is received and recorded from the court system.', 'ORDER_FOR_SALE', 6),
(1, 'OFS-07', 'First Hearing at Court', 'Lawyer appears before the magistrate/judge to receive further directions from the court.', 'ORDER_FOR_SALE', 7),
(1, 'OFS-08', 'Hearing for Order for Sale Application', 'Lawyer presents the application, bringing all supporting documents for the court''s decision.', 'ORDER_FOR_SALE', 8),
(1, 'OFS-09', 'Drafting of Order & Payment', 'Preparing the draft order for the court and making the necessary payment.', 'ORDER_FOR_SALE', 9),
(1, 'OFS-10', 'Order Stamping & Confirmation by Court', 'Receiving the officially sealed order from the court and proceeding with the subsequent sale process.', 'ORDER_FOR_SALE', 10),

-- LETTER OF DEMAND STAGES (7 stages)
(1, 'LOD-01', 'Meeting & Appointment Confirmation', 'Initial meeting with the client to understand the issue, review facts, and confirm our appointment.', 'LETTER_OF_DEMAND', 1),
(1, 'LOD-02', 'Submission of Complete Documents', 'Gathering all relevant and final documents from the client.', 'LETTER_OF_DEMAND', 2),
(1, 'LOD-03', 'Drafting Preparation', 'Preparing the draft Letter of Demand based on the documents and case facts.', 'LETTER_OF_DEMAND', 3),
(1, 'LOD-04', 'Draft Review & Confirmation by Client', 'The client reviews and approves the final draft of the Letter of Demand.', 'LETTER_OF_DEMAND', 4),
(1, 'LOD-05', 'Service to the Demanded Party', 'Sending the official letter to the party from whom payment or action is being demanded.', 'LETTER_OF_DEMAND', 5),
(1, 'LOD-06', 'Monitor for Reply (If any)', 'Awaiting a response from the demanded party; may involve negotiations or settlement discussions.', 'LETTER_OF_DEMAND', 6),
(1, 'LOD-07', 'File Closure or Further Legal Action', 'Closing the file if the matter is resolved, or proceeding with further legal action if required.', 'LETTER_OF_DEMAND', 7);
-- Replicate ALL stages for Asiah & Hisam (company 2)
INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, sequenceOrder)
SELECT 2, stageCode, stageName, stageDescription, category, sequenceOrder
FROM stage_masters WHERE companyId = 1;

-- ============================================
-- 13. FILE STAGES (Complete progress tracking for all files)
-- ============================================
INSERT INTO file_stages (fileId, stageId, status, requiresApproval, startDate, submittedDate, completedDate, remarks, companyId) VALUES
-- ==========================================
-- RUBIX FILE STAGES (Company 1)
-- ==========================================

-- FILE 1: SPA-2025-001 (Active - 4 stages completed, currently at stage 4)
(1, 1, 'Completed', FALSE, '2025-01-15 10:00:00', '2025-01-16 09:00:00', '2025-01-16 11:00:00', 'File opened and assigned to Bob', 1),
(1, 2, 'Completed', FALSE, '2025-01-17 09:00:00', '2025-01-19 14:00:00', '2025-01-20 15:00:00', 'Consent application submitted', 1),
(1, 3, 'Completed', TRUE, '2025-01-21 10:00:00', '2025-01-29 15:00:00', '2025-01-30 16:00:00', 'SPA and LA signed by all parties', 1),
(1, 4, 'In Progress', TRUE, '2025-02-01 09:00:00', '2025-02-05 10:00:00', NULL, 'Awaiting developer response for LONO', 1),

-- FILE 2: SPA-2025-002 (In Progress - 2 stages completed)
(2, 1, 'Completed', FALSE, '2025-02-20 09:00:00', '2025-02-21 08:00:00', '2025-02-21 10:00:00', 'File setup completed', 1),
(2, 2, 'In Progress', FALSE, '2025-02-22 08:00:00', '2025-02-25 14:00:00', NULL, 'Working on consent applications', 1),

-- FILE 3: SPA-2025-003 (Completed - All 17 stages)
(3, 1, 'Completed', FALSE, '2025-03-10 08:30:00', '2025-03-11 08:00:00', '2025-03-11 09:00:00', 'File opened', 1),
(3, 2, 'Completed', FALSE, '2025-03-12 09:00:00', '2025-03-14 16:00:00', '2025-03-15 10:00:00', 'Consent obtained', 1),
(3, 3, 'Completed', TRUE, '2025-03-16 10:00:00', '2025-03-19 14:00:00', '2025-03-20 11:00:00', 'Agreement executed', 1),
(3, 4, 'Completed', FALSE, '2025-03-21 09:00:00', '2025-04-04 16:00:00', '2025-04-05 14:00:00', 'Documents received', 1),
(3, 5, 'Completed', FALSE, '2025-04-06 09:00:00', '2025-04-09 15:00:00', '2025-04-10 10:00:00', 'LA executed', 1),
(3, 6, 'Completed', FALSE, '2025-04-11 08:00:00', '2025-04-14 14:00:00', '2025-04-15 15:00:00', 'FA stamped', 1),
(3, 7, 'Completed', FALSE, '2025-04-16 09:00:00', '2025-04-19 16:00:00', '2025-04-20 10:00:00', 'Applications submitted', 1),
(3, 8, 'Completed', FALSE, '2025-04-21 10:00:00', '2025-04-24 15:00:00', '2025-04-25 11:00:00', 'Caveat registered', 1),
(3, 9, 'Completed', FALSE, '2025-04-26 09:00:00', '2025-05-04 16:00:00', '2025-05-05 14:00:00', 'Redemption prepared', 1),
(3, 10, 'Completed', FALSE, '2025-05-06 08:00:00', '2025-05-09 14:00:00', '2025-05-10 15:00:00', 'Redemption executed', 1),
(3, 11, 'Completed', TRUE, '2025-05-11 09:00:00', '2025-05-19 15:00:00', '2025-05-20 10:00:00', 'Discharge processed', 1),
(3, 12, 'Completed', FALSE, '2025-05-21 10:00:00', '2025-05-27 16:00:00', '2025-05-28 11:00:00', 'Documents stamped', 1),
(3, 13, 'Completed', FALSE, '2025-05-29 09:00:00', '2025-06-04 15:00:00', '2025-06-05 10:00:00', 'Blanket consent obtained', 1),
(3, 14, 'Completed', FALSE, '2025-06-06 08:00:00', '2025-06-11 16:00:00', '2025-06-12 14:00:00', 'Presented to Land Office', 1),
(3, 15, 'Completed', FALSE, '2025-06-13 09:00:00', '2025-06-14 15:00:00', '2025-06-15 10:00:00', 'BPP advised', 1),
(3, 16, 'Completed', FALSE, '2025-06-16 10:00:00', '2025-06-17 16:00:00', '2025-06-18 11:00:00', 'Bank disbursed', 1),
(3, 17, 'Completed', FALSE, '2025-06-19 09:00:00', '2025-06-20 13:00:00', '2025-06-20 14:00:00', 'VP completed, file closed', 1),

-- FILE 4: LOAN-2025-001 (Active - 6 stages, sequential from 1-6)
(4, 1, 'Completed', FALSE, '2025-01-15 11:00:00', '2025-01-16 10:00:00', '2025-01-16 12:00:00', 'Loan file opened', 1),
(4, 2, 'Completed', FALSE, '2025-01-17 09:00:00', '2025-01-18 14:00:00', '2025-01-18 15:00:00', 'Consent obtained', 1),
(4, 3, 'Completed', TRUE, '2025-01-19 08:00:00', '2025-01-20 10:00:00', '2025-01-20 11:00:00', 'SPA and LA signed', 1),
(4, 4, 'Completed', TRUE, '2025-01-21 09:00:00', '2025-01-22 14:00:00', '2025-01-22 15:00:00', 'LONO to developer', 1),
(4, 5, 'Completed', FALSE, '2025-01-23 09:00:00', '2025-01-24 14:00:00', '2025-01-24 16:00:00', 'LA executed', 1),
(4, 6, 'In Progress', FALSE, '2025-01-25 08:00:00', '2025-01-26 10:00:00', NULL, 'FA stamping in progress', 1),

-- FILE 5: LOAN-2025-002 (In Progress - 5 stages sequential, currently at stage 5)
(5, 1, 'Completed', FALSE, '2025-02-20 10:00:00', '2025-02-21 09:00:00', '2025-02-21 11:00:00', 'File setup', 1),
(5, 2, 'Completed', FALSE, '2025-02-22 08:00:00', '2025-02-23 10:00:00', '2025-02-23 11:00:00', 'Consent processed', 1),
(5, 3, 'Completed', TRUE, '2025-02-24 09:00:00', '2025-02-25 14:00:00', '2025-02-25 15:00:00', 'Agreements signed', 1),
(5, 4, 'Completed', TRUE, '2025-02-26 08:00:00', '2025-02-27 10:00:00', '2025-02-27 11:00:00', 'LONO sent', 1),
(5, 5, 'In Progress', FALSE, '2025-02-28 08:00:00', '2025-03-01 10:00:00', NULL, 'Working on LA execution', 1),

-- FILE 6: LOAN-2025-003 (Pending - 1 stage)
(6, 1, 'Pending', FALSE, '2025-04-05 09:30:00', NULL, NULL, 'Awaiting client documents', 1),

-- FILE 7: POT-2025-001 (In Progress - 4 stages starting from stage 1)
(7, 18, 'Completed', FALSE, '2025-02-10 09:00:00', '2025-02-11 10:00:00', '2025-02-11 11:00:00', 'Documents requested from client', 1),
(7, 19, 'Completed', FALSE, '2025-02-12 08:00:00', '2025-02-14 15:00:00', '2025-02-14 16:00:00', 'Documents drafted, appointment set', 1),
(7, 20, 'Completed', TRUE, '2025-02-15 10:00:00', '2025-02-15 11:30:00', '2025-02-15 12:00:00', 'All parties signed documents', 1),
(7, 21, 'In Progress', TRUE, '2025-02-16 09:00:00', '2025-02-17 10:00:00', NULL, 'MOT submitted to developer, awaiting confirmation', 1),

-- FILE 8: POT-2025-002 (Active - 3 stages starting from stage 1)
(8, 18, 'Completed', FALSE, '2025-03-20 08:00:00', '2025-03-21 09:00:00', '2025-03-21 10:00:00', 'Docs requested', 1),
(8, 19, 'Completed', FALSE, '2025-03-22 10:00:00', '2025-03-24 11:00:00', '2025-03-24 12:00:00', 'Docs drafted', 1),
(8, 20, 'In Progress', TRUE, '2025-03-25 09:00:00', '2025-03-26 10:00:00', NULL, 'Arranging signing appointment', 1),

-- FILE 9: POC-2025-001 (Completed - All 12 POT/POC stages sequential 18-29)
(9, 18, 'Completed', FALSE, '2025-01-25 10:00:00', '2025-01-26 11:00:00', '2025-01-26 12:00:00', 'Documents requested', 1),
(9, 19, 'Completed', FALSE, '2025-01-27 09:00:00', '2025-01-28 14:00:00', '2025-01-28 15:00:00', 'Docs drafted', 1),
(9, 20, 'Completed', TRUE, '2025-01-29 10:00:00', '2025-01-29 11:00:00', '2025-01-29 11:30:00', 'Signed', 1),
(9, 21, 'Completed', TRUE, '2025-01-30 09:00:00', '2025-02-04 14:00:00', '2025-02-05 10:00:00', 'MOT submitted to developer', 1),
(9, 22, 'Completed', FALSE, '2025-02-06 08:00:00', '2025-02-14 15:00:00', '2025-02-15 10:00:00', 'MOC submitted to bank', 1),
(9, 23, 'Completed', FALSE, '2025-02-16 09:00:00', '2025-02-27 14:00:00', '2025-02-28 11:00:00', 'Original title requested', 1),
(9, 24, 'Completed', FALSE, '2025-03-01 08:00:00', '2025-03-14 15:00:00', '2025-03-15 15:00:00', 'Forms stamped by LHDN', 1),
(9, 25, 'Completed', FALSE, '2025-03-16 09:00:00', '2025-03-17 14:00:00', '2025-03-18 10:00:00', 'Redemption statement obtained', 1),
(9, 26, 'Completed', FALSE, '2025-03-19 09:00:00', '2025-03-20 14:00:00', '2025-03-21 10:00:00', 'Original FA received', 1),
(9, 27, 'Completed', FALSE, '2025-03-22 09:00:00', '2025-05-04 16:00:00', '2025-05-05 14:00:00', 'Presented to Land Office', 1),
(9, 28, 'Completed', FALSE, '2025-05-08 10:00:00', '2025-05-09 15:00:00', '2025-05-10 11:00:00', 'Documents in safekeeping', 1),
(9, 29, 'Completed', FALSE, '2025-05-10 15:00:00', '2025-05-10 15:00:00', '2025-05-10 15:30:00', 'File completed', 1),

-- FILE 10: POC-2025-002 (Active - 2 stages)
(10, 18, 'Completed', FALSE, '2025-04-15 09:00:00', '2025-04-16 10:00:00', '2025-04-16 11:00:00', 'Initial docs collected', 1),
(10, 19, 'In Progress', FALSE, '2025-04-17 08:00:00', '2025-04-18 10:00:00', NULL, 'Drafting in progress', 1),

-- FILE 11: DEV-2025-001 (Pending - 1 stage)
(11, 1, 'Pending', FALSE, '2025-04-01 10:00:00', NULL, NULL, 'Developer file initiated', 1),

-- FILE 12: DEV-2025-002 (Active - 2 stages)
(12, 1, 'Completed', FALSE, '2025-05-10 08:00:00', '2025-05-11 09:00:00', '2025-05-11 10:00:00', 'File opened', 1),
(12, 2, 'In Progress', FALSE, '2025-05-12 10:00:00', '2025-05-13 11:00:00', NULL, 'Working on consents', 1),

-- FILE 13: DEV-2025-003 (In Progress - 3 stages)
(13, 1, 'Completed', FALSE, '2025-06-01 09:00:00', '2025-06-02 10:00:00', '2025-06-02 11:00:00', 'File setup', 1),
(13, 2, 'Completed', FALSE, '2025-06-03 08:00:00', '2025-06-05 11:00:00', '2025-06-05 12:00:00', 'Consent obtained', 1),
(13, 3, 'In Progress', TRUE, '2025-06-06 09:00:00', '2025-06-07 10:00:00', NULL, 'Preparing agreements', 1),

-- FILE 14: LIT-2025-001 (Active - 7 stages completed, currently at stage 8)
(14, 30, 'Completed', FALSE, '2025-03-05 08:00:00', '2025-03-06 09:00:00', '2025-03-07 09:00:00', 'First meeting completed', 1),
(14, 31, 'Completed', FALSE, '2025-03-08 09:00:00', '2025-03-12 14:00:00', '2025-03-13 10:00:00', 'All documents collected', 1),
(14, 32, 'Completed', FALSE, '2025-03-14 08:00:00', '2025-03-20 15:00:00', '2025-03-21 11:00:00', 'Legal research completed', 1),
(14, 33, 'Completed', FALSE, '2025-03-22 09:00:00', '2025-03-28 16:00:00', '2025-03-29 10:00:00', 'Statement of Claim drafted', 1),
(14, 34, 'Completed', FALSE, '2025-04-01 08:00:00', '2025-04-03 14:00:00', '2025-04-04 09:00:00', 'Documents filed and served', 1),
(14, 35, 'Completed', FALSE, '2025-04-15 09:00:00', '2025-04-15 10:00:00', '2025-04-15 10:30:00', 'Case management attended', 1),
(14, 36, 'Completed', FALSE, '2025-04-20 08:00:00', '2025-05-10 15:00:00', '2025-05-11 11:00:00', 'Discovery completed', 1),
(14, 37, 'In Progress', FALSE, '2025-05-12 09:00:00', '2025-05-20 14:00:00', NULL, 'Preparing witness statements', 1),

-- FILE 15: LIT-2025-002 (In Progress - 4 stages completed, currently at stage 5)
(15, 30, 'Completed', FALSE, '2025-04-20 10:00:00', '2025-04-21 11:00:00', '2025-04-22 09:00:00', 'Initial meeting done', 1),
(15, 31, 'Completed', FALSE, '2025-04-23 08:00:00', '2025-04-28 14:00:00', '2025-04-29 10:00:00', 'Documents gathered', 1),
(15, 32, 'Completed', FALSE, '2025-04-30 09:00:00', '2025-05-08 15:00:00', '2025-05-09 11:00:00', 'Research completed', 1),
(15, 33, 'Completed', FALSE, '2025-05-10 08:00:00', '2025-05-18 16:00:00', '2025-05-19 10:00:00', 'Defence drafted', 1),
(15, 34, 'In Progress', FALSE, '2025-05-20 09:00:00', '2025-05-25 14:00:00', NULL, 'Filing documents with court', 1),

-- FILE 16: LIT-2025-003 (Pending - 1 stage)
(16, 30, 'Pending', FALSE, '2025-05-15 09:00:00', NULL, NULL, 'Awaiting client instructions', 1),

-- FILE 17: SPA-2025-004 (Active - 2 stages)
(17, 1, 'Completed', FALSE, '2025-06-10 10:00:00', '2025-06-11 11:00:00', '2025-06-11 12:00:00', 'File initiated', 1),
(17, 2, 'In Progress', FALSE, '2025-06-12 09:00:00', '2025-06-13 10:00:00', NULL, 'Processing consents', 1),

-- FILE 18: POT-2025-003 (Pending - 1 stage)
(18, 18, 'Pending', FALSE, '2025-07-01 09:00:00', NULL, NULL, 'Awaiting client documents', 1),

-- ==========================================
-- ASIAH & HISAM FILE STAGES (Company 2)
-- ==========================================

-- FILE 19: SPA-2025-001 (Active - 3 stages) - Stage IDs 72-88 (company 2 CONVEYANCING)
(19, 72, 'Completed', FALSE, '2025-02-15 09:00:00', '2025-02-16 10:00:00', '2025-02-16 11:00:00', 'File opened by Patricia', 2),
(19, 73, 'Completed', FALSE, '2025-02-17 08:00:00', '2025-02-20 14:00:00', '2025-02-20 15:00:00', 'Consent prep underway', 2),
(19, 74, 'In Progress', FALSE, '2025-02-21 09:00:00', '2025-02-22 10:00:00', NULL, 'Preparing for SPA signing', 2),

-- FILE 20: SPA-2025-002 (In Progress - 2 stages)
(20, 72, 'Completed', FALSE, '2025-03-25 08:00:00', '2025-03-26 09:00:00', '2025-03-26 10:00:00', 'File setup complete', 2),
(20, 73, 'In Progress', FALSE, '2025-03-27 10:00:00', '2025-03-28 11:00:00', NULL, 'Working on MOT prep', 2),

-- FILE 21: LOAN-2025-001 (Active - 6 stages sequential 72-77)
(21, 72, 'Completed', FALSE, '2025-02-15 10:00:00', '2025-02-16 11:00:00', '2025-02-16 12:00:00', 'Loan file opened', 2),
(21, 73, 'Completed', FALSE, '2025-02-17 09:00:00', '2025-02-18 14:00:00', '2025-02-18 15:00:00', 'Consent processed', 2),
(21, 74, 'Completed', FALSE, '2025-02-19 08:00:00', '2025-02-20 10:00:00', '2025-02-20 11:00:00', 'SPA and LA signed', 2),
(21, 75, 'Completed', FALSE, '2025-02-21 09:00:00', '2025-02-22 10:00:00', '2025-02-22 11:00:00', 'LONO sent to developer', 2),
(21, 76, 'Completed', FALSE, '2025-02-23 08:00:00', '2025-02-24 14:00:00', '2025-02-24 15:00:00', 'LA executed', 2),
(21, 77, 'In Progress', FALSE, '2025-02-25 08:00:00', '2025-02-26 10:00:00', NULL, 'FA stamping in progress', 2),

-- FILE 22: POT-2025-001 (Active - 3 stages) - Stage IDs 89-100 (company 2 POT_POC)
(22, 89, 'Completed', FALSE, '2025-04-10 09:00:00', '2025-04-11 10:00:00', '2025-04-11 11:00:00', 'Documents requested', 2),
(22, 90, 'Completed', FALSE, '2025-04-12 08:00:00', '2025-04-14 11:00:00', '2025-04-14 12:00:00', 'Docs drafted and appointment set', 2),
(22, 91, 'In Progress', FALSE, '2025-04-15 10:00:00', '2025-04-16 11:00:00', NULL, 'Signing in progress', 2),

-- FILE 23: POC-2025-001 (Pending - 1 stage)
(23, 89, 'Pending', FALSE, '2025-05-20 10:00:00', NULL, NULL, 'Awaiting initial documents', 2),

-- FILE 24: DEV-2025-001 (Active - 2 stages)
(24, 72, 'Completed', FALSE, '2025-06-15 08:00:00', '2025-06-16 09:00:00', '2025-06-16 10:00:00', 'Developer file opened', 2),
(24, 73, 'In Progress', FALSE, '2025-06-17 10:00:00', '2025-06-18 11:00:00', NULL, 'Processing developer consents', 2),

-- FILE 25: LIT-2025-001 (Active - 3 stages, currently at stage 4) - Stage IDs 101-115 (company 2 CIVIL_SYARIAH)
(25, 101, 'Completed', FALSE, '2025-05-10 09:00:00', '2025-05-11 10:00:00', '2025-05-12 11:00:00', 'First meeting completed', 2),
(25, 102, 'Completed', FALSE, '2025-05-13 08:00:00', '2025-05-18 14:00:00', '2025-05-19 10:00:00', 'Documents collected', 2),
(25, 103, 'Completed', FALSE, '2025-05-20 09:00:00', '2025-05-28 15:00:00', '2025-05-29 11:00:00', 'Legal research done', 2),
(25, 104, 'In Progress', FALSE, '2025-05-30 08:00:00', '2025-06-05 14:00:00', NULL, 'Drafting court documents', 2);

-- ============================================
-- 14. MARKETING TABLES
-- ============================================

-- Agencies (External Law Firms)
INSERT INTO agencies (id, companyId, agencyCode, agencyName, contact, email, address, isActive, totalFilesReceived) VALUES
-- RUBIX AGENCIES
(1, 1, 'AG001', 'Legal Associates Sdn Bhd', '+60123456789', 'contact@legalassoc.com', '123 Legal Avenue, Kuala Lumpur', TRUE, 25),
(2, 1, 'AG002', 'Law Partners & Co', '+60198765432', 'info@lawpartners.com', '456 Court Street, Petaling Jaya', TRUE, 18),
(3, 1, 'AG003', 'Prime Solicitors LLP', '+60176543210', 'admin@primelaw.com', '789 Advocate Road, KL', TRUE, 15),
(4, 1, 'AG004', 'City Legal Consultants', '+60165432109', 'contact@citylegal.com', '321 Business Park, Bangsar', TRUE, 12),
(5, 1, 'AG005', 'Metro Law Firm', '+60134567890', 'info@metrolaw.com', '654 Tower Street, KLCC', TRUE, 8),

-- ASIAH & HISAM AGENCIES
(6, 2, 'AG006', 'Justice Law Firm', '+60123334444', 'admin@justicelaw.com', '987 Legal Row, Selangor', TRUE, 10),
(7, 2, 'AG007', 'Paramount Advocates', '+60134445555', 'contact@paramount.com', '111 Law Plaza, PJ', TRUE, 7),
(8, 2, 'AG008', 'Corporate Legal Solutions', '+60145556666', 'info@corpsolve.com', '222 Business Centre, Subang', TRUE, 5);

-- Agents (Internal Staff/Introducers)
INSERT INTO agents (id, companyId, agentCode, agentName, contact, email, departmentId, isActive, totalFilesIntroduced) VALUES
-- RUBIX AGENTS
(1, 1, 'AGT001', 'Sarah Marketing Agent', '+60123456789', 'sarah.agent@rubix.com', 2, TRUE, 35),
(2, 1, 'AGT002', 'Mark Business Developer', '+60198765432', 'mark.bd@rubix.com', 2, TRUE, 28),
(3, 1, 'AGT003', 'Helen Sales Executive', '+60176543210', 'helen.sales@rubix.com', 2, TRUE, 22),
(4, 1, 'AGT004', 'David Client Relations', '+60165432109', 'david.cr@rubix.com', 2, TRUE, 18),
(5, 1, 'AGT005', 'Lisa Network Manager', '+60134567890', 'lisa.network@rubix.com', 2, TRUE, 15),

-- ASIAH & HISAM AGENTS
(6, 2, 'AGT006', 'Emily Introducer', '+60123334444', 'emily@ahs.com', 8, TRUE, 16),
(7, 2, 'AGT007', 'Tom Partnership Lead', '+60134445555', 'tom@ahs.com', 8, TRUE, 12),
(8, 2, 'AGT008', 'Rachel Referral Specialist', '+60145556666', 'rachel.ref@ahs.com', 8, TRUE, 9);

-- Challenges (Marketing Challenges)
INSERT INTO challenges (id, companyId, challengeName, challengeType, description, startDate, endDate, targetMetric, targetValue, prizeDetails, isActive) VALUES
-- RUBIX CHALLENGES
(1, 1, 'Q1 2025 File Challenge', 'Quarterly', 'Achieve 100 files in Q1 2025 to win the quarterly prize', '2025-01-01', '2025-03-31', 'totalFiles', 100.00, 'RM 5,000 cash prize + Trophy', TRUE),
(2, 1, 'Travel Challenge 2025', 'Travel', 'Top 3 agents with most stamping files win international travel package', '2025-01-01', '2025-12-31', 'stampingFiles', 50.00, 'Singapore/Bangkok trip for 2 (3D2N)', TRUE),
(3, 1, 'Monthly Revenue Feb 2025', 'Monthly', 'Highest revenue generator in February 2025 wins monthly bonus', '2025-02-01', '2025-02-28', 'revenue', 100000.00, 'RM 3,000 cash bonus', TRUE),
(4, 1, 'Q2 2025 Stamping Challenge', 'Quarterly', 'Most stamping files in Q2 2025', '2025-04-01', '2025-06-30', 'stampingFiles', 30.00, 'RM 2,500 bonus + Certificate', TRUE),

-- ASIAH & HISAM CHALLENGES
(5, 2, 'Q1 2025 Growth Challenge', 'Quarterly', 'Achieve 50 files in Q1 2025', '2025-01-01', '2025-03-31', 'totalFiles', 50.00, 'RM 3,000 prize', TRUE),
(6, 2, 'Monthly Best Performer', 'Monthly', 'Best performing agent in March 2025', '2025-03-01', '2025-03-31', 'totalFiles', 15.00, 'RM 1,500 cash', FALSE),
(7, 2, 'Revenue Challenge 2025', 'Custom', 'Total revenue target for the year', '2025-01-01', '2025-12-31', 'revenue', 500000.00, 'Year-end bonus + Trip', TRUE);

-- Challenge Participants
INSERT INTO challenge_participants (id, challengeId, participantType, agencyId, agentId) VALUES
-- RUBIX Q1 2025 Challenge - Agents
(1, 1, 'agent', NULL, 1),
(2, 1, 'agent', NULL, 2),
(3, 1, 'agent', NULL, 3),
(4, 1, 'agent', NULL, 4),

-- RUBIX Travel Challenge - Top Performers
(5, 2, 'agent', NULL, 1),
(6, 2, 'agent', NULL, 2),
(7, 2, 'agent', NULL, 3),

-- RUBIX Monthly Revenue - All agents
(8, 3, 'agent', NULL, 1),
(9, 3, 'agent', NULL, 2),
(10, 3, 'agent', NULL, 5),

-- RUBIX Q2 Stamping - Agencies
(11, 4, 'agency', 1, NULL),
(12, 4, 'agency', 2, NULL),
(13, 4, 'agency', 3, NULL),

-- ASIAH & HISAM Q1 Challenge - Agents
(14, 5, 'agent', NULL, 6),
(15, 5, 'agent', NULL, 7),
(16, 5, 'agent', NULL, 8),

-- ASIAH & HISAM Revenue Challenge - Agencies
(17, 7, 'agency', 6, NULL),
(18, 7, 'agency', 7, NULL);

-- Challenge Results (Performance Cache)
INSERT INTO challenge_results (id, challengeId, participantType, agencyId, agentId, totalFiles, completedFiles, stampingFiles, totalRevenue, ranking, score) VALUES
-- RUBIX Q1 2025 Challenge Results
(1, 1, 'agent', NULL, 1, 35, 28, 22, 350000.00, 1, 35.00),
(2, 1, 'agent', NULL, 2, 28, 22, 18, 280000.00, 2, 28.00),
(3, 1, 'agent', NULL, 3, 22, 18, 14, 220000.00, 3, 22.00),
(4, 1, 'agent', NULL, 4, 18, 15, 12, 180000.00, 4, 18.00),

-- RUBIX Travel Challenge Results
(5, 2, 'agent', NULL, 1, 35, 28, 22, 350000.00, 1, 22.00),
(6, 2, 'agent', NULL, 2, 28, 22, 18, 280000.00, 2, 18.00),
(7, 2, 'agent', NULL, 3, 22, 18, 14, 220000.00, 3, 14.00),

-- RUBIX Monthly Revenue Challenge
(8, 3, 'agent', NULL, 1, 12, 10, 8, 120000.00, 1, 120000.00),
(9, 3, 'agent', NULL, 2, 10, 8, 6, 95000.00, 2, 95000.00),
(10, 3, 'agent', NULL, 5, 8, 6, 5, 78000.00, 3, 78000.00),

-- RUBIX Q2 Stamping Challenge - Agencies
(11, 4, 'agency',NULL, 25, 20, 15, 250000.00, 1, 15.00),
(12, 4, 'agency',NULL, 18, 15, 12, 180000.00, 2, 12.00),
(13, 4, 'agency',NULL, 15, 12, 10, 150000.00, 3, 10.00),

-- ASIAH & HISAM Q1 Challenge Results
(14, 5, 'agent', NULL, 6, 16, 12, 10, 160000.00, 1, 16.00),
(15, 5, 'agent', NULL, 7, 12, 10, 8, 120000.00, 2, 12.00),
(16, 5, 'agent', NULL, 8, 9, 7, 6, 90000.00, 3, 9.00),

-- ASIAH & HISAM Revenue Challenge - Agencies
(17, 7, 'agency',NULL, 10, 8, 6, 100000.00, 1, 100000.00),
(18, 7, 'agency',NULL, 7, 6, 5, 70000.00, 2, 70000.00);

-- Update files with agency and agent relationships
UPDATE files SET agencyId = 1, agentId = 1 WHERE id IN (1, 4);
UPDATE files SET agencyId = 2, agentId = 2 WHERE id IN (2, 5);
UPDATE files SET agencyId = 3, agentId = 3 WHERE id IN (3, 7);
UPDATE files SET agencyId = 1, agentId = 4 WHERE id IN (8, 11);
UPDATE files SET agencyId = 4, agentId = 1 WHERE id IN (6, 12);
UPDATE files SET agencyId = 2, agentId = 5 WHERE id IN (9, 13);
UPDATE files SET agencyId = 5, agentId = 2 WHERE id IN (10, 14);
UPDATE files SET agencyId = 6, agentId = 6 WHERE id IN (19, 22);
UPDATE files SET agencyId = 7, agentId = 7 WHERE id IN (20, 23);
UPDATE files SET agencyId = 6, agentId = 8 WHERE id IN (21, 24);

-- ============================================
-- 18. ACTIVITY LOGS (Sample data with new module/description fields)
-- ============================================
INSERT INTO activity_logs (userId, companyId, action, module, description, entityType, entityId, ipAddress, createdAt) VALUES
-- Rubix Company Activities - Front Desk (David Front Desk User - userId 13)
(13, 1, 'create', 'Files', 'Created new file SPA-2025-001 (SPA)', 'file', 1, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(13, 1, 'create', 'Clients', 'Created client "Ahmad bin Abdullah"', 'client', 1, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(13, 1, 'create', 'Files', 'Created new file LOAN-2025-002 (LOAN)', 'file', 2, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 28 DAY)),
(13, 1, 'update', 'Files', 'Updated file SPA-2025-001 details', 'file', 1, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 27 DAY)),

-- PIC Activities (Hadi Convey PIC - userId 11) - Submit for approval
(11, 1, 'submit', 'Submissions', 'Submitted stage "SPA/LA Execution" for approval (File: SPA-2025-001)', 'submission', 1, '192.168.1.101', DATE_SUB(NOW(), INTERVAL 25 DAY)),

-- Manager Activities (Alice Conveyancing Manager - userId 6) - Approve submissions
(6, 1, 'approve', 'Submissions', 'Approved stage "SPA/LA Execution" for file SPA-2025-001', 'submission', 1, '192.168.1.105', DATE_SUB(NOW(), INTERVAL 24 DAY)),

-- PIC Completes stage after approval
(11, 1, 'complete', 'Stages', 'Completed stage "SPA/LA Execution" (File: SPA-2025-001)', 'file_stage', 3, '192.168.1.101', DATE_SUB(NOW(), INTERVAL 23 DAY)),

-- Front Desk - Client Management
(13, 1, 'update', 'Clients', 'Updated client "Ahmad bin Abdullah" contact details', 'client', 1, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 20 DAY)),
(13, 1, 'create', 'Clients', 'Created client "Fatimah binti Hassan"', 'client', 2, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 19 DAY)),
(13, 1, 'delete', 'Clients', 'Deleted client "Test Client" (with 1 file)', 'client', 25, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(13, 1, 'restore', 'Clients', 'Restored client "Test Client" (with 1 file)', 'client', 25, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 9 DAY)),

-- Front Desk - File Management
(13, 1, 'create', 'Files', 'Created new file POT-2025-001 (POT)', 'file', 7, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 18 DAY)),
(13, 1, 'update', 'Files', 'Updated file LOAN-2025-002 property details', 'file', 2, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 17 DAY)),
(13, 1, 'delete', 'Files', 'Deleted file POT-2025-003', 'file', 15, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(13, 1, 'restore', 'Files', 'Restored file POT-2025-003', 'file', 15, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 7 DAY)),

-- Accounts Activities (Ismail Accounts - userId 9)
(9, 1, 'update', 'Financials', 'Updated payment status to "Partially Paid"', 'financial', 1, '192.168.1.110', DATE_SUB(NOW(), INTERVAL 16 DAY)),
(9, 1, 'update', 'Financials', 'Updated total quotation amount for file SPA-2025-001', 'financial', 1, '192.168.1.110', DATE_SUB(NOW(), INTERVAL 15 DAY)),

-- Marketing Activities (Farah Marketing - userId 6)
(6, 1, 'create', 'Clients', 'Created client "Rahman Trading Sdn Bhd" from marketing campaign', 'client', 5, '192.168.1.108', DATE_SUB(NOW(), INTERVAL 14 DAY)),
(6, 1, 'update', 'Clients', 'Updated client "Rahman Trading Sdn Bhd" business license', 'client', 5, '192.168.1.108', DATE_SUB(NOW(), INTERVAL 13 DAY)),

-- Asiah & Hisam Company Activities - Front Desk (Rachel Front Desk - userId 25)
(25, 2, 'create', 'Files', 'Created new file SPA-2025-019 (SPA)', 'file', 19, '192.168.2.100', DATE_SUB(NOW(), INTERVAL 12 DAY)),
(25, 2, 'create', 'Clients', 'Created client "Lee Property Holdings"', 'client', 11, '192.168.2.100', DATE_SUB(NOW(), INTERVAL 12 DAY)),

-- PIC submits for approval (Company 2 - Nurul Convey PIC - userId 22)
(22, 2, 'submit', 'Submissions', 'Submitted stage "Document Preparation" for approval (File: SPA-2025-019)', 'submission', 2, '192.168.2.101', DATE_SUB(NOW(), INTERVAL 11 DAY)),

-- Manager approves (Company 2 - Emily Conveyancing Manager - userId 17)
(17, 2, 'approve', 'Submissions', 'Approved stage "Document Preparation" for file SPA-2025-019', 'submission', 2, '192.168.2.105', DATE_SUB(NOW(), INTERVAL 10 DAY)),

-- PIC completes stage after approval
(22, 2, 'complete', 'Stages', 'Completed stage "Document Preparation" (File: SPA-2025-019)', 'file_stage', 50, '192.168.2.101', DATE_SUB(NOW(), INTERVAL 9 DAY)),

-- Recent Activities (Last 7 days) - Front Desk
(13, 1, 'create', 'Files', 'Created new file SPA-2025-003 (SPA)', 'file', 3, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(13, 1, 'update', 'Files', 'Updated file SPA-2025-003 client information', 'file', 3, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 5 DAY)),

-- Accounts updates
(10, 1, 'update', 'Financials', 'Updated payment received RM 5,000 for file SPA-2025-003', 'financial', 3, '192.168.1.110', DATE_SUB(NOW(), INTERVAL 3 DAY)),

-- Today's Activities - Front Desk
(13, 1, 'create', 'Files', 'Created new file LOAN-2025-010 (LOAN)', 'file', 10, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
(13, 1, 'create', 'Clients', 'Created client "Sarah binti Ahmad"', 'client', 26, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(13, 1, 'update', 'Files', 'Updated file LOAN-2025-010 property and financial details', 'file', 10, '192.168.1.100', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(10, 1, 'update', 'Financials', 'Updated payment status to "Fully Paid" for file LOAN-2025-005', 'financial', 5, '192.168.1.110', DATE_SUB(NOW(), INTERVAL 30 MINUTE));

-- ============================================
-- HR MODULE SEED DATA
-- ============================================

-- Employees (5 staff members for Rubix company)
INSERT INTO employees (id, userId, fullName, icNumber, dateOfBirth, gender, maritalStatus, nationality, employeeNumber, jobTitle, jobGrade, joinDate, confirmationDate, employmentStatus, basicSalary, emergencyContactName, emergencyContactRelationship, emergencyContactPhone, bankName, bankAccountNumber, epfNumber, socsoNumber, taxNumber, companyId) VALUES
(1, 2, 'Anna HR Manager', '850123-10-5678', '1985-01-23', 'Female', 'Married', 'Malaysian', 'EMP001', 'HR Manager', 'M3', '2020-01-15', '2020-04-15', 'Confirmed', 6500.00, 'James Wong', 'Husband', '+60123456789', 'Maybank', '1234567890', 'EPF-12345', 'SOCSO-67890', 'SG-12345678', 1),
(2, 3, 'Sarah Marketing Manager', '880315-08-1234', '1988-03-15', 'Female', 'Single', 'Malaysian', 'EMP002', 'Marketing Manager', 'M3', '2020-03-01', '2020-06-01', 'Confirmed', 5800.00, 'Lisa Tan', 'Sister', '+60198765432', 'CIMB', '9876543210', 'EPF-23456', 'SOCSO-78901', 'SG-23456789', 1),
(3, 5, 'George Accounts Manager', '820710-14-9876', '1982-07-10', 'Male', 'Married', 'Malaysian', 'EMP003', 'Accounts Manager', 'M3', '2019-06-01', '2019-09-01', 'Confirmed', 7200.00, 'Emily George', 'Wife', '+60176543210', 'Public Bank', '5555666677', 'EPF-34567', 'SOCSO-89012', 'SG-34567890', 1),
(4, 6, 'Alice Conveyancing Manager', '870520-11-4567', '1987-05-20', 'Female', 'Single', 'Malaysian', 'EMP004', 'Conveyancing Manager', 'M3', '2021-02-01', '2021-05-01', 'Confirmed', 6000.00, 'David Lee', 'Brother', '+60134567890', 'Hong Leong Bank', '8888999900', 'EPF-45678', 'SOCSO-90123', 'SG-45678901', 1),
(5, 7, 'Michael Litigation Manager', '830912-10-7890', '1983-09-12', 'Male', 'Married', 'Malaysian', 'EMP005', 'Litigation Manager', 'M3', '2020-08-01', '2020-11-01', 'Confirmed', 7500.00, 'Sarah Michael', 'Wife', '+60165432109', 'RHB Bank', '1111222233', 'EPF-56789', 'SOCSO-01234', 'SG-56789012', 1);

-- Leave Types
INSERT INTO leave_types (id, name, code, maxDaysPerYear, isPaid, requiresApproval, requiresDocument, carryForward, description, color, companyId) VALUES
(1, 'Annual Leave', 'AL', 14, TRUE, TRUE, FALSE, TRUE, 'Paid annual leave entitlement', '#4CAF50', 1),
(2, 'Medical Leave', 'MC', 14, TRUE, TRUE, TRUE, FALSE, 'Medical certificate required', '#2196F3', 1),
(3, 'Emergency Leave', 'EL', 3, TRUE, TRUE, FALSE, FALSE, 'Unpredictable emergencies only', '#FF9800', 1),
(4, 'Unpaid Leave', 'UL', NULL, FALSE, TRUE, FALSE, FALSE, 'Leave without pay', '#9E9E9E', 1),
(5, 'Maternity Leave', 'ML', 60, TRUE, TRUE, TRUE, FALSE, 'For expecting mothers', '#E91E63', 1),
(6, 'Paternity Leave', 'PL', 7, TRUE, TRUE, FALSE, FALSE, 'For new fathers', '#3F51B5', 1);

-- Leave Balances (for 2025)
INSERT INTO leave_balances (employeeId, leaveTypeId, year, entitledDays, usedDays, pendingDays, companyId) VALUES
-- Anna
(1, 1, 2025, 14, 7, 0, 1),
(1, 2, 2025, 14, 2, 0, 1),
(1, 3, 2025, 3, 1, 0, 1),
-- Sarah
(2, 1, 2025, 14, 5, 5, 1),
(2, 2, 2025, 14, 3, 0, 1),
(2, 3, 2025, 3, 1, 0, 1),
-- George
(3, 1, 2025, 14, 10, 0, 1),
(3, 2, 2025, 14, 2, 0, 1),
(3, 3, 2025, 3, 0, 0, 1),
-- Alice
(4, 1, 2025, 14, 0, 7, 1),
(4, 2, 2025, 14, 0, 0, 1),
(4, 3, 2025, 3, 1, 0, 1),
-- Michael
(5, 1, 2025, 14, 10, 0, 1),
(5, 2, 2025, 14, 2, 0, 1),
(5, 3, 2025, 3, 0, 0, 1);

-- Leave Applications (sample data)
INSERT INTO leave_applications (employeeId, leaveTypeId, startDate, endDate, totalDays, reason, status, approvedBy, companyId, createdAt) VALUES
(1, 1, '2025-12-20', '2025-12-27', 7, 'Year-end family vacation', 'Approved', 1, 1, '2025-11-15 09:00:00'),
(1, 2, '2025-11-05', '2025-11-06', 2, 'Flu and fever', 'Approved', 1, 1, '2025-11-05 08:30:00'),
(2, 1, '2026-01-15', '2026-01-19', 5, 'Personal trip to Singapore', 'Pending', NULL, 1, '2025-12-28 10:00:00'),
(2, 2, '2025-10-10', '2025-10-11', 2, 'Medical checkup', 'Approved', 1, 1, '2025-10-09 14:00:00'),
(3, 1, '2025-08-01', '2025-08-10', 10, 'Summer holiday with family', 'Approved', 1, 1, '2025-07-15 11:00:00'),
(4, 1, '2026-02-01', '2026-02-07', 7, 'Chinese New Year vacation', 'Pending', NULL, 1, '2026-01-02 09:30:00'),
(5, 1, '2025-07-10', '2025-07-17', 7, 'Overseas legal conference', 'Approved', 1, 1, '2025-06-20 10:00:00');

-- Training Programs
INSERT INTO training_programs (id, title, description, category, trainer, startDate, endDate, duration, location, capacity, enrolled, completed, budget, status, companyId) VALUES
(1, 'Legal Research Fundamentals', 'Essential legal research techniques', 'Technical', 'Dr. Ahmad', '2025-01-15', '2025-01-17', 3, 'Main Office', 20, 4, 4, 5000, 'Completed', 1),
(2, 'Customer Service Excellence', 'Client communication skills', 'Soft Skills', 'Mary Lee', '2025-02-20', '2025-02-21', 2, 'Conference Hall', 25, 3, 3, 3500, 'Completed', 1),
(3, 'Cybersecurity Awareness', 'Data protection best practices', 'Compliance', 'Tech Security', '2025-03-10', '2025-03-10', 1, 'Online', 50, 5, 5, 2000, 'Completed', 1),
(4, 'Advanced Conveyancing', 'Property law updates', 'Technical', 'Dato\' Ramesh', '2025-12-01', '2026-01-31', 14, 'Hybrid', 15, 2, 0, 15000, 'Ongoing', 1),
(5, 'Leadership Skills', 'Management competencies', 'Leadership', 'Executive Training', '2026-01-06', '2026-01-10', 5, 'PWTC', 10, 3, 0, 12000, 'Ongoing', 1);

-- Training Participants
INSERT INTO training_participants (trainingProgramId, employeeId, enrollmentDate, status, completionDate, certificateIssued, feedback, companyId) VALUES
(1, 1, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Excellent training', 1),
(1, 2, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Very informative', 1),
(1, 4, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Good refresher', 1),
(1, 5, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Useful for cases', 1),
(2, 1, '2025-02-10', 'Completed', '2025-02-21', TRUE, 'Great insights', 1),
(2, 2, '2025-02-10', 'Completed', '2025-02-21', TRUE, 'Practical techniques', 1),
(2, 3, '2025-02-10', 'Completed', '2025-02-21', TRUE, NULL, 1),
(3, 1, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Eye-opening', 1),
(3, 2, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Will implement', 1),
(3, 3, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Important training', 1),
(3, 4, '2025-03-01', 'Completed', '2025-03-10', TRUE, NULL, 1),
(3, 5, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Good awareness', 1),
(4, 4, '2025-11-25', 'Enrolled', NULL, FALSE, NULL, 1),
(4, 1, '2025-11-25', 'Enrolled', NULL, FALSE, NULL, 1),
(5, 1, '2025-12-20', 'Enrolled', NULL, FALSE, NULL, 1),
(5, 2, '2025-12-20', 'Enrolled', NULL, FALSE, NULL, 1),
(5, 3, '2025-12-20', 'Enrolled', NULL, FALSE, NULL, 1);

-- Salary Components (Last 3 months: Oct, Nov, Dec 2025)
INSERT INTO salary_components (employeeId, basicSalary, allowances, epfEmployee, epfEmployer, socsoEmployee, socsoEmployer, eisEmployee, eisEmployer, taxDeduction, otherDeductions, netSalary, paymentDate, paymentMethod, companyId) VALUES
-- December 2025
(1, 6500, 800, 715, 845, 39.25, 64.75, 19.50, 19.50, 450, 0, 6095.25, '2025-12-25', 'Bank Transfer', 1),
(2, 5800, 600, 638, 754, 35.10, 57.90, 19.50, 19.50, 380, 0, 5362.90, '2025-12-25', 'Bank Transfer', 1),
(3, 7200, 900, 792, 936, 43.65, 72.00, 19.50, 19.50, 580, 0, 6664.85, '2025-12-25', 'Bank Transfer', 1),
(4, 6000, 700, 660, 780, 36.30, 59.85, 19.50, 19.50, 420, 0, 5564.20, '2025-12-25', 'Bank Transfer', 1),
(5, 7500, 1000, 825, 975, 45.45, 75.00, 19.50, 19.50, 640, 0, 6890.05, '2025-12-25', 'Bank Transfer', 1),
-- November 2025
(1, 6500, 800, 715, 845, 39.25, 64.75, 19.50, 19.50, 450, 0, 6095.25, '2025-11-25', 'Bank Transfer', 1),
(2, 5800, 600, 638, 754, 35.10, 57.90, 19.50, 19.50, 380, 0, 5362.90, '2025-11-25', 'Bank Transfer', 1),
(3, 7200, 900, 792, 936, 43.65, 72.00, 19.50, 19.50, 580, 0, 6664.85, '2025-11-25', 'Bank Transfer', 1),
(4, 6000, 700, 660, 780, 36.30, 59.85, 19.50, 19.50, 420, 0, 5564.20, '2025-11-25', 'Bank Transfer', 1),
(5, 7500, 1000, 825, 975, 45.45, 75.00, 19.50, 19.50, 640, 0, 6890.05, '2025-11-25', 'Bank Transfer', 1),
-- October 2025
(1, 6500, 800, 715, 845, 39.25, 64.75, 19.50, 19.50, 450, 0, 6095.25, '2025-10-25', 'Bank Transfer', 1),
(2, 5800, 600, 638, 754, 35.10, 57.90, 19.50, 19.50, 380, 0, 5362.90, '2025-10-25', 'Bank Transfer', 1),
(3, 7200, 900, 792, 936, 43.65, 72.00, 19.50, 19.50, 580, 0, 6664.85, '2025-10-25', 'Bank Transfer', 1),
(4, 6000, 700, 660, 780, 36.30, 59.85, 19.50, 19.50, 420, 0, 5564.20, '2025-10-25', 'Bank Transfer', 1),
(5, 7500, 1000, 825, 975, 45.45, 75.00, 19.50, 19.50, 640, 0, 6890.05, '2025-10-25', 'Bank Transfer', 1);

-- KPI Metrics
INSERT INTO kpi_metrics (id, metricName, description, category, unit, weight, companyId) VALUES
(1, 'Files Completed', 'Number of files completed per month', 'Productivity', 'Files', 30.00, 1),
(2, 'Client Satisfaction', 'Client satisfaction score', 'Quality', 'Percentage', 25.00, 1),
(3, 'Response Time', 'Average response time to client queries', 'Efficiency', 'Hours', 20.00, 1),
(4, 'Revenue Generated', 'Total revenue from completed files', 'Financial', 'RM', 25.00, 1);

-- Performance Reviews (Sample)
INSERT INTO performance_reviews (employeeId, reviewPeriodStart, reviewPeriodEnd, reviewDate, reviewedBy, overallRating, workQualityScore, productivityScore, communicationScore, teamworkScore, leadershipScore, strengths, areasForImprovement, goals, status, companyId) VALUES
(1, '2025-01-01', '2025-06-30', '2025-07-15', 1, 5, 5, 4, 5, 5, 5, 'Excellent leadership and HR management', 'Could improve on technical systems knowledge', 'Implement new HRIS system by Q4', 'Acknowledged', 1),
(2, '2025-01-01', '2025-06-30', '2025-07-15', 1, 4, 4, 4, 5, 4, 4, 'Great marketing strategies and client relations', 'Time management during peak seasons', 'Increase lead conversion by 20%', 'Acknowledged', 1);

-- HR Documents (Sample)
INSERT INTO hr_documents (employeeId, documentType, documentName, description, filePath, fileSize, mimeType, uploadedBy, companyId, isConfidential) VALUES
(1, 'Employment Contract', 'Anna_Contract_2023.pdf', 'Employment contract', '/hr/anna_contract.pdf', 524288, 'application/pdf', 1, 1, TRUE),
(1, 'IC Copy', 'Anna_IC.pdf', 'National ID photocopy', '/hr/anna_ic.pdf', 102400, 'application/pdf', 1, 1, FALSE),
(2, 'Employment Contract', 'Sarah_Contract_2023.pdf', 'Employment contract', '/hr/sarah_contract.pdf', 550000, 'application/pdf', 1, 1, TRUE),
(3, 'Professional Certificate', 'George_ACCA.pdf', 'ACCA Certificate', '/hr/george_acca.pdf', 450000, 'application/pdf', 1, 1, FALSE);

SELECT '✅ HR Module seed data added successfully!' AS Status;
SELECT CONCAT('👥 Employees: ', COUNT(*)) as Info FROM employees WHERE companyId = 1
UNION ALL SELECT CONCAT('📋 Leave Types: ', COUNT(*)) FROM leave_types WHERE companyId = 1
UNION ALL SELECT CONCAT('🎓 Training Programs: ', COUNT(*)) FROM training_programs WHERE companyId = 1
UNION ALL SELECT CONCAT('💰 Salary Records: ', COUNT(*)) FROM salary_components WHERE companyId = 1
UNION ALL SELECT CONCAT('📊 KPI Metrics: ', COUNT(*)) FROM kpi_metrics WHERE companyId = 1
UNION ALL SELECT CONCAT('📄 HR Documents: ', COUNT(*)) FROM hr_documents WHERE companyId = 1;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- SEED COMPLETE
-- ============================================
SELECT '✅ Seed data inserted successfully! (Adin Version - 2025 Dates)' AS message;
SELECT '' AS '';
SELECT '============================================' AS '';
SELECT '📊 DATA SUMMARY' AS '';
SELECT '============================================' AS '';
SELECT 'Users: 27 (1 SuperAdmin, 2 Admins, 11 Managers, 11 PICs, 2 Front Desk)' AS summary
UNION ALL SELECT 'Companies: 2 (Rubix, Asiah & Hisam)'
UNION ALL SELECT 'Law Firms: 3 (Rubix, Asiah & Hisam, Sanco)'
UNION ALL SELECT 'Branches: 6 (2 Rubix, 2 AHS, 2 Sanco)'
UNION ALL SELECT 'Departments: 12 (6 per company: HR, Marketing, Conveyancing, Litigation, Accounts, Front Desk)'
UNION ALL SELECT 'Clients: 25 (15 Rubix, 10 Asiah & Hisam)'
UNION ALL SELECT 'Properties: 20 (15 Rubix, 5 Asiah & Hisam)'
UNION ALL SELECT 'Financials: 25 records'
UNION ALL SELECT 'Agencies: 8 (5 Rubix, 3 Asiah & Hisam)'
UNION ALL SELECT 'Agents: 8 (5 Rubix, 3 Asiah & Hisam)'
UNION ALL SELECT 'Challenges: 7 (4 Rubix, 3 Asiah & Hisam)'
UNION ALL SELECT 'Challenge Participants: 18 entries'
UNION ALL SELECT 'Challenge Results: 18 entries (with rankings and scores)'
UNION ALL SELECT 'Files: 25 TOTAL (18 Rubix, 7 Asiah & Hisam) - picId linked to users'
UNION ALL SELECT '  → SPA: 6 files (4 Rubix, 2 AHS)'
UNION ALL SELECT '  → LOAN: 4 files (3 Rubix, 1 AHS)'
UNION ALL SELECT '  → POT: 4 files (3 Rubix, 1 AHS)'
UNION ALL SELECT '  → POC: 3 files (2 Rubix, 1 AHS)'
UNION ALL SELECT '  → Developer: 4 files (3 Rubix, 1 AHS)'
UNION ALL SELECT '  → Litigation: 4 files (3 Rubix, 1 AHS)'
UNION ALL SELECT 'Stage Masters: 130 (65 per company) - All categories included'
UNION ALL SELECT '  → CONVEYANCING (17 stages)'
UNION ALL SELECT '  → POT_POC (12 stages)'
UNION ALL SELECT '  → LITIGATION (15 stages)'
UNION ALL SELECT '  → SMALL_ESTATE (10 stages)'
UNION ALL SELECT '  → ORDER_FOR_SALE (10 stages)'
UNION ALL SELECT '  → LETTER_OF_DEMAND (7 stages)'
UNION ALL SELECT 'File Stages: 100+ entries (comprehensive progress tracking)'
UNION ALL SELECT '  → File 3: Completed - All 17 CONVEYANCING stages'
UNION ALL SELECT '  → File 9: Completed - All 12 POT/POC stages'
UNION ALL SELECT '  → File 14: In Progress - 8 LITIGATION stages'
UNION ALL SELECT '  → All files follow sequential order (NO stage skipping)'
UNION ALL SELECT 'Activity Logs: 30 entries (with module & description fields)'
UNION ALL SELECT '  → File actions: start, update, delete, restore'
UNION ALL SELECT '  → Client actions: create, update, delete, restore'
UNION ALL SELECT '  → Stage actions: submit, approve, complete, undo'
UNION ALL SELECT '  → Financial actions: create, update'
UNION ALL SELECT ''
UNION ALL SELECT '============================================'
UNION ALL SELECT '🔐 LOGIN CREDENTIALS'
UNION ALL SELECT '============================================'
UNION ALL SELECT 'Email: superadmin@rubix.com (SuperAdmin - Access all companies)'
UNION ALL SELECT 'Email: admin@rubix.com (Rubix Admin)'
UNION ALL SELECT 'Email: admin@ahs.com (Asiah & Hisam Admin)'
UNION ALL SELECT 'Email: manager.marketing@rubix.com (Marketing Manager)'
UNION ALL SELECT 'Email: pic.convey@rubix.com (Conveyancing PIC - User ID 11)'
UNION ALL SELECT 'Password (ALL users): SuperLawyer@2025!'
UNION ALL SELECT ''
UNION ALL SELECT '============================================'
UNION ALL SELECT '✨ FEATURES INCLUDED'
UNION ALL SELECT '============================================'
UNION ALL SELECT '✅ Multi-tenant architecture (Company isolation)'
UNION ALL SELECT '✅ Complete file management system (All 6 file types)'
UNION ALL SELECT '✅ Marketing dashboard (Agencies, Agents, Challenges)'
UNION ALL SELECT '✅ Stage tracking (130 stages across all categories)'
UNION ALL SELECT '✅ Law firm & branch management'
UNION ALL SELECT '✅ PIC assignment via picId (INT foreign key to users)'
UNION ALL SELECT '✅ Financial tracking & payments'
UNION ALL SELECT '✅ Property details management'
UNION ALL SELECT '✅ Client information system'
UNION ALL SELECT '✅ RBAC (Role-Based Access Control)'
UNION ALL SELECT '✅ Activity logs with module & description fields'
UNION ALL SELECT '✅ Soft delete with deletedBy tracking'
UNION ALL SELECT '✅ Stage submission & approval workflow'
UNION ALL SELECT '✅ Notifications system'
UNION ALL SELECT '✅ Staff filter for managers (Activity Logs)'
UNION ALL SELECT '✅ HR Management Module (14 tables - employees, attendance, leave, payroll, training, KPI, reviews, documents)'
UNION ALL SELECT ''
UNION ALL SELECT '🎉 Ready for testing with full 2025 data + HR Module!';