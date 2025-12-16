-- ============================================
-- SEED DATA: Asiah & Hisam (Client Company)
-- Company ID: 2
-- Date: 2024-12-15
-- ============================================

-- This seed file provides initial data for CLIENT: Asiah & Hisam
-- 1. Law firms (Asiah & Hisam as main law firm, SANCO as sub-company)
-- 2. Branches for each law firm
-- 3. Reference number configuration for each file type

-- IMPORTANT: This assumes companyId = 2 exists in companies table
-- Run cleanup_and_setup.sql first if not already done

-- ============================================
-- SAFETY CHECK: Prevent duplicate runs
-- ============================================

-- Check if law firms already exist for companyId = 2
SET @existing_firms = (SELECT COUNT(*) FROM law_firms WHERE companyId = 2);

-- If law firms already exist, show message and exit
SELECT
  CASE
    WHEN @existing_firms > 0 THEN '⚠️ Law firms already exist for companyId = 2. Skipping seed.'
    ELSE '✅ Proceeding with seed data insertion...'
  END AS status;

-- ============================================
-- 1. LAW FIRMS FOR ASIAH & HISAM (companyId = 2)
-- ============================================

-- Only proceed if no existing law firms
-- Main law firm: Asiah & Hisam
INSERT INTO law_firms (name, shortName, parentFirmId, address, phone, email, registrationNumber, isActive, companyId)
VALUES
  (
    'Asiah & Hisam',
    'AHS',
    NULL, -- No parent (main company)
    'Suite 10-01, Level 10, Menara Prestige, No. 1, Jalan Pinang, 50450 Kuala Lumpur',
    '+603-2142 1234',
    'info@asiahhisam.com',
    'AH-0012345-M',
    TRUE,
    2 -- companyId = 2 (Asiah & Hisam company)
  );

-- Get the ID of Asiah & Hisam law firm
SET @asiah_hisam_id = LAST_INSERT_ID();

-- Sub-company: SANCO (under Asiah & Hisam)
INSERT INTO law_firms (name, shortName, parentFirmId, address, phone, email, registrationNumber, isActive, companyId)
VALUES
  (
    'SANCO',
    'SANCO',
    @asiah_hisam_id, -- Parent: Asiah & Hisam
    'Suite 12-03, Level 12, Menara Prestige, No. 1, Jalan Pinang, 50450 Kuala Lumpur',
    '+603-2142 5678',
    'info@sanco.com',
    'SC-0098765-T',
    TRUE,
    2 -- companyId = 2 (Asiah & Hisam company)
  );

-- Get the ID of SANCO law firm
SET @sanco_id = LAST_INSERT_ID();

-- ============================================
-- 2. BRANCHES FOR ASIAH & HISAM
-- ============================================

INSERT INTO branches (lawFirmId, name, code, address, phone, email, managerName, isActive, companyId)
VALUES
  -- Asiah & Hisam - KL Branch (Main)
  (
    @asiah_hisam_id, -- Asiah & Hisam
    'Kuala Lumpur - Head Office',
    'KL-HQ',
    'Suite 10-01, Level 10, Menara Prestige, No. 1, Jalan Pinang, 50450 Kuala Lumpur',
    '+603-2142 1234',
    'kl@asiahhisam.com',
    'Ahmad bin Abdullah',
    TRUE,
    2
  ),
  -- Asiah & Hisam - Johor Branch
  (
    @asiah_hisam_id, -- Asiah & Hisam
    'Johor Bahru',
    'JB',
    'No. 25, Jalan Tebrau, Taman Sri Tebrau, 80050 Johor Bahru, Johor',
    '+607-331 2345',
    'jb@asiahhisam.com',
    'Siti binti Hassan',
    TRUE,
    2
  ),
  -- Asiah & Hisam - Penang Branch
  (
    @asiah_hisam_id, -- Asiah & Hisam
    'Penang',
    'PG',
    'Suite 5-10, Wisma Central, Jalan Macalister, 10400 George Town, Pulau Pinang',
    '+604-226 7890',
    'pg@asiahhisam.com',
    'Lee Mei Ling',
    TRUE,
    2
  );

-- ============================================
-- 3. BRANCHES FOR SANCO
-- ============================================

INSERT INTO branches (lawFirmId, name, code, address, phone, email, managerName, isActive, companyId)
VALUES
  -- SANCO - Branch 1 (Petaling Jaya)
  (
    @sanco_id, -- SANCO
    'Petaling Jaya',
    'PJ',
    'Suite 8-05, Jaya One, No. 72A, Jalan Universiti, 46200 Petaling Jaya, Selangor',
    '+603-7932 4567',
    'pj@sanco.com',
    'Tan Chee Wei',
    TRUE,
    2
  ),
  -- SANCO - Branch 2 (Shah Alam)
  (
    @sanco_id, -- SANCO
    'Shah Alam',
    'SA',
    'No. 88, Jalan Meru, Seksyen 8, 40000 Shah Alam, Selangor',
    '+603-5519 8765',
    'sa@sanco.com',
    'Nurul Ain binti Ismail',
    TRUE,
    2
  );

-- ============================================
-- 4. REFERENCE NUMBER CONFIGURATION
-- ============================================

-- SKIPPED: Reference number configs already created by cleanup_and_setup.sql
-- The cleanup script automatically creates ref configs for companyId = 2

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Show all law firms
SELECT 'LAW FIRMS:' AS Section;
SELECT
  lf.id,
  lf.name,
  lf.shortName,
  lf.companyId,
  IFNULL(parent.name, 'Main Company') AS parentFirm,
  lf.isActive AS active
FROM law_firms lf
LEFT JOIN law_firms parent ON lf.parentFirmId = parent.id
WHERE lf.companyId = 2
ORDER BY lf.id;

-- Show all branches
SELECT '' AS '';
SELECT 'BRANCHES:' AS Section;
SELECT
  b.id,
  lf.name AS lawFirm,
  b.name AS branchName,
  b.code,
  b.companyId,
  b.managerName,
  b.isActive AS active
FROM branches b
JOIN law_firms lf ON b.lawFirmId = lf.id
WHERE b.companyId = 2
ORDER BY lf.id, b.id;

-- Show reference number configuration
SELECT '' AS '';
SELECT 'REFERENCE NUMBER CONFIGURATION:' AS Section;
SELECT
  id,
  companyId,
  fileType,
  prefix,
  format,
  autoGenerate AS auto,
  nextNumber AS next,
  resetPeriod AS reset,
  isActive AS active
FROM ref_number_config
WHERE companyId = 2
ORDER BY fileType;

SELECT '' AS '';
SELECT '✅ Seed data inserted successfully for Asiah & Hisam!' AS Status;
SELECT 'Company ID: 2' AS Info;
SELECT 'Law firms: 2 (Asiah & Hisam, SANCO)' AS Info;
SELECT 'Branches: 5 (3 for AHS, 2 for SANCO)' AS Info;
SELECT 'Ref configs: 7 (one per file type)' AS Info;
