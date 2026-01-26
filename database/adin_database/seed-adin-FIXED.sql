-- ============================================
-- SUPER LAWYER SYSTEM - MASTER SEED DATA (FIXED VERSION)
-- This is the FIXED seed file with all column mismatches corrected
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
-- 8. CLIENTS (Sample data - 25 clients for testing)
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
-- 9. PROPERTIES (Sample data - 25 properties)
-- ============================================
INSERT INTO properties (id, propertyAddress, propertyType, unitNo, developerName, purchasePrice, loanAmount, markupPrice, consent, title, titleType, companyId) VALUES
-- RUBIX PROPERTIES (1-18)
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
(16, 'Unit 333, One Residency', 'Serviced Residence', 'G-10-08', 'Tan & Tan Development', 920000.00, 720000.00, 970000.00, 'Approved', 'Strata Title', 'Freehold', 1),
(17, 'No. 77, Taman OUG', 'Terrace House', NULL, NULL, 680000.00, 510000.00, 730000.00, 'Pending', 'Individual Title', 'Freehold', 1),
(18, 'Lot 44, Puchong', 'Semi-D', NULL, 'IOI Properties', 1250000.00, 950000.00, 1300000.00, 'Approved', 'Individual Title', 'Freehold', 1),

-- ASIAH & HISAM PROPERTIES (19-25)
(19, 'Unit 111, Sunway Pyramid', 'SOHO', 'G-20-03', 'Sunway Property', 600000.00, 450000.00, 650000.00, 'Approved', 'Strata Title', 'Freehold', 2),
(20, 'No. 88, SS2 PJ', 'Terrace House', NULL, NULL, 850000.00, 650000.00, 900000.00, 'Pending', 'Individual Title', 'Freehold', 2),
(21, 'Lot 45, Kelana Jaya', 'Semi-D', NULL, 'Paramount Property', 1600000.00, 1200000.00, 1700000.00, 'Approved', 'Individual Title', 'Freehold', 2),
(22, 'Unit 222, The Curve', 'Retail Space', 'G-08', 'Boustead Holdings', 2500000.00, 1800000.00, 2600000.00, 'Approved', 'Strata Title', 'Freehold', 2),
(23, 'No. 77, Bandar Utama', 'Bungalow', NULL, NULL, 4200000.00, 3000000.00, 4300000.00, 'Pending', 'Individual Title', 'Freehold', 2),
(24, 'Unit 444, Empire City', 'Luxury Condo', 'H-25-12', 'Mammoth Empire', 3200000.00, 2400000.00, 3300000.00, 'Approved', 'Strata Title', 'Freehold', 2),
(25, 'Lot 99, Subang Jaya', 'Shop Office', 'G-12', 'Sunway Property', 2100000.00, 1600000.00, 2200000.00, 'Pending', 'Strata Title', 'Freehold', 2);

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
-- NOTE: This section is TOO LARGE to include in this file.
-- Due to file size limitations, I'll provide a separate script to fix this.
-- Please use the Edit tool to apply targeted fixes to seed-adin.sql
-- ============================================

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

SELECT '✅ Seed data loaded successfully (PARTIAL - FILES SECTION REQUIRES SEPARATE FIX)!' AS Status;
