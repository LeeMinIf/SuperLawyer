-- ============================================
-- SUPER LAWYER SYSTEM - SEED DATA (PART 2)
-- RUBIX Corporation + Asiah & Hisam
-- ============================================
-- Part 2: Clients, Properties, Financials, Files
-- Run AFTER seed-stages.sql
-- ============================================

USE super_lawyer;

-- Disable foreign key checks for clean inserts
SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing data
DELETE FROM files;
DELETE FROM financials;
DELETE FROM properties;
DELETE FROM clients;

-- Reset auto-increment counters
ALTER TABLE clients AUTO_INCREMENT = 1;
ALTER TABLE properties AUTO_INCREMENT = 1;
ALTER TABLE financials AUTO_INCREMENT = 1;
ALTER TABLE files AUTO_INCREMENT = 1;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- 5. CLIENTS (10 Malaysian clients for Asiah & Hisam)
-- ============================================

INSERT INTO clients (id, name, nric, phone, address, email, companyId) VALUES
(1, 'Ahmad bin Abdullah', '850101-01-1234', '012-3456789', 'No. 15, Jalan Bukit Bintang, 50200 Kuala Lumpur', 'ahmad.abdullah@email.com', 2),
(2, 'Siti Nurhaliza binti Hassan', '900505-02-5678', '013-9876543', '25, Taman Melawati, 53100 Selangor', 'siti.nurhaliza@email.com', 2),
(3, 'Lee Chong Wei', '821028-14-0987', '016-1234567', '88, Jalan Ampang, 50450 Kuala Lumpur', 'lee.chongwei@email.com', 2),
(4, 'Fatimah binti Ismail', '780315-10-3456', '017-2345678', '100, Taman Tun Dr Ismail, 60000 Kuala Lumpur', 'fatimah.ismail@email.com', 2),
(5, 'Rajesh Kumar', '950720-06-6789', '019-3456789', '200, Little India, 50100 Kuala Lumpur', 'rajesh.kumar@email.com', 2),
(6, 'Tan Siew Ling', '880808-08-8888', '012-9998888', '300, Pudu, 55100 Kuala Lumpur', 'tan.siewling@email.com', 2),
(7, 'Nurul Aina binti Aziz', '920202-03-2222', '014-5556666', '400, Bangsar, 59000 Kuala Lumpur', 'nurul.aina@email.com', 2),
(8, 'Wong Kar Wai', '750404-12-4444', '011-7778888', '500, Petaling Jaya, 46000 Selangor', 'wong.karwai@email.com', 2),
(9, 'Aminah binti Rahman', '830909-05-9999', '018-1112222', '550, Shah Alam, 40000 Selangor', 'aminah.rahman@email.com', 2),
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
(1, 15000.00, 8000.00, 2000.00, 3000.00, 1200.00, 800.00, 10000.00, 5000.00, 'Partial'),
(2, 22000.00, 12000.00, 3000.00, 4500.00, 1800.00, 700.00, 22000.00, 0.00, 'Paid'),
(3, 18500.00, 9500.00, 2500.00, 4000.00, 1500.00, 1000.00, 5000.00, 13500.00, 'Pending'),
(4, 35000.00, 20000.00, 5000.00, 7000.00, 2500.00, 500.00, 20000.00, 15000.00, 'Partial'),
(5, 16000.00, 8500.00, 2000.00, 3500.00, 1400.00, 600.00, 16000.00, 0.00, 'Paid'),
(6, 20000.00, 11000.00, 2500.00, 4000.00, 1700.00, 800.00, 12000.00, 8000.00, 'Partial'),
(7, 25000.00, 14000.00, 3500.00, 5000.00, 2000.00, 500.00, 5000.00, 20000.00, 'Pending'),
(8, 28000.00, 16000.00, 4000.00, 5500.00, 2200.00, 300.00, 28000.00, 0.00, 'Paid'),
(9, 32000.00, 18000.00, 4500.00, 6500.00, 2500.00, 500.00, 10000.00, 22000.00, 'Partial'),
(10, 14000.00, 7500.00, 1800.00, 3200.00, 1200.00, 300.00, 14000.00, 0.00, 'Paid');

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
-- PART 2 COMPLETE
-- ============================================

SELECT '✅ Part 2 seed data inserted successfully!' AS Status;

SELECT 'PART 2 SUMMARY' as Info,
  (SELECT COUNT(*) FROM clients) as Clients,
  (SELECT COUNT(*) FROM properties) as Properties,
  (SELECT COUNT(*) FROM financials) as Financials,
  (SELECT COUNT(*) FROM files) as Files;

-- ============================================
-- FINAL SUMMARY (ALL TABLES)
-- ============================================

SELECT '🎉 ALL SEED DATA COMPLETE!' AS Status;

SELECT 'COMPLETE SUMMARY' as Info,
  (SELECT COUNT(*) FROM subscriptions) as Subscriptions,
  (SELECT COUNT(*) FROM companies) as Companies,
  (SELECT COUNT(*) FROM departments) as Departments,
  (SELECT COUNT(*) FROM users) as Users,
  (SELECT COUNT(*) FROM clients) as Clients,
  (SELECT COUNT(*) FROM properties) as Properties,
  (SELECT COUNT(*) FROM financials) as Financials,
  (SELECT COUNT(*) FROM files) as Files,
  (SELECT COUNT(*) FROM stage_masters) as Stages;

SELECT '📊 Database is now fully seeded and ready!' AS NextStep;
SELECT '🔐 Login credentials:' AS Info;
SELECT '   SuperAdmin: superadmin@rubix.com / SuperLawyer@2025!' AS RUBIX;
SELECT '   Admin: admin@ash.com / SuperLawyer@2025!' AS AsiahHisam;
SELECT '   See DATABASE-SETUP.md for all 14 user accounts' AS Details;
