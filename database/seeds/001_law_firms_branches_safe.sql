-- ============================================
-- SEED DATA: Law Firms, Branches, and Reference Number Configuration
-- Version: 001 (SAFE VERSION - uses INSERT IGNORE)
-- Date: 2024-12-15
-- ============================================

-- This seed file provides initial data for:
-- 1. Law firms (Asiah & Hisam as main company, SANCO as sub-company)
-- 2. Branches for each law firm
-- 3. Reference number configuration for each file type

-- NOTE: This assumes companyId = 1 exists in companies table
-- Uses INSERT IGNORE to skip existing records without errors

-- ============================================
-- 1. LAW FIRMS
-- ============================================

-- Main law firm: Asiah & Hisam
INSERT IGNORE INTO law_firms (id, name, shortName, parentFirmId, address, phone, email, registrationNumber, isActive, companyId)
VALUES
  (
    1, -- Fixed ID for consistency
    'Asiah & Hisam',
    'AHS',
    NULL, -- No parent (main company)
    'Suite 10-01, Level 10, Menara Prestige, No. 1, Jalan Pinang, 50450 Kuala Lumpur',
    '+603-2142 1234',
    'info@asiahhisam.com',
    'AH-0012345-M',
    TRUE,
    1 -- companyId = 1 (adjust as needed)
  );

-- Sub-company: SANCO (under Asiah & Hisam)
INSERT IGNORE INTO law_firms (id, name, shortName, parentFirmId, address, phone, email, registrationNumber, isActive, companyId)
VALUES
  (
    2, -- Fixed ID for consistency
    'SANCO',
    'SANCO',
    1, -- Parent: Asiah & Hisam (lawFirmId = 1)
    'Suite 12-03, Level 12, Menara Prestige, No. 1, Jalan Pinang, 50450 Kuala Lumpur',
    '+603-2142 5678',
    'info@sanco.com',
    'SC-0098765-T',
    TRUE,
    1 -- companyId = 1 (adjust as needed)
  );

-- ============================================
-- 2. BRANCHES FOR ASIAH & HISAM
-- ============================================

INSERT IGNORE INTO branches (id, lawFirmId, name, code, address, phone, email, managerName, isActive, companyId)
VALUES
  -- Asiah & Hisam - KL Branch (Main)
  (
    1, -- Fixed ID
    1, -- Asiah & Hisam
    'Kuala Lumpur - Head Office',
    'KL-HQ',
    'Suite 10-01, Level 10, Menara Prestige, No. 1, Jalan Pinang, 50450 Kuala Lumpur',
    '+603-2142 1234',
    'kl@asiahhisam.com',
    'Ahmad bin Abdullah',
    TRUE,
    1
  ),
  -- Asiah & Hisam - Johor Branch
  (
    2, -- Fixed ID
    1, -- Asiah & Hisam
    'Johor Bahru',
    'JB',
    'No. 25, Jalan Tebrau, Taman Sri Tebrau, 80050 Johor Bahru, Johor',
    '+607-331 2345',
    'jb@asiahhisam.com',
    'Siti binti Hassan',
    TRUE,
    1
  ),
  -- Asiah & Hisam - Penang Branch
  (
    3, -- Fixed ID
    1, -- Asiah & Hisam
    'Penang',
    'PG',
    'Suite 5-10, Wisma Central, Jalan Macalister, 10400 George Town, Pulau Pinang',
    '+604-226 7890',
    'pg@asiahhisam.com',
    'Lee Mei Ling',
    TRUE,
    1
  );

-- ============================================
-- 3. BRANCHES FOR SANCO
-- ============================================

INSERT IGNORE INTO branches (id, lawFirmId, name, code, address, phone, email, managerName, isActive, companyId)
VALUES
  -- SANCO - Branch 1 (Petaling Jaya)
  (
    4, -- Fixed ID
    2, -- SANCO
    'Petaling Jaya',
    'PJ',
    'Suite 8-05, Jaya One, No. 72A, Jalan Universiti, 46200 Petaling Jaya, Selangor',
    '+603-7932 4567',
    'pj@sanco.com',
    'Tan Chee Wei',
    TRUE,
    1
  ),
  -- SANCO - Branch 2 (Shah Alam)
  (
    5, -- Fixed ID
    2, -- SANCO
    'Shah Alam',
    'SA',
    'No. 88, Jalan Meru, Seksyen 8, 40000 Shah Alam, Selangor',
    '+603-5519 8765',
    'sa@sanco.com',
    'Nurul Ain binti Ismail',
    TRUE,
    1
  );

-- ============================================
-- 4. REFERENCE NUMBER CONFIGURATION
-- ============================================

-- Reference number format explanation:
-- {PREFIX} = Company prefix (AHS, SANCO, etc.)
-- {TYPE} = File type (SPA, LOAN, etc.)
-- {NUM:03} = Sequential number with padding (001, 002, etc.)
-- {MONTH} = Current month (01-12)
-- {YEAR:2} = Current year (last 2 digits: 24, 25, etc.)
-- {AUTO} = "AUTO" for auto-generated

-- Configuration for Asiah & Hisam (companyId = 1)
INSERT IGNORE INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, resetPeriod, lastResetDate, notes, isActive)
VALUES
  (1, 'SPA', 'AHS', '{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO', TRUE, 1, 'MONTHLY', NOW(), 'Auto-generate SPA reference numbers', TRUE),
  (1, 'LOAN', 'AHS', '{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO', TRUE, 1, 'MONTHLY', NOW(), 'Auto-generate LOAN reference numbers', TRUE),
  (1, 'POT&POC', 'AHS', '{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO', TRUE, 1, 'MONTHLY', NOW(), 'Auto-generate POT&POC reference numbers', TRUE),
  (1, 'Developer', 'AHS', '{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO', TRUE, 1, 'MONTHLY', NOW(), 'Auto-generate Developer reference numbers', TRUE),
  (1, 'Litigation', 'AHS', '{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO', TRUE, 1, 'MONTHLY', NOW(), 'Auto-generate Litigation reference numbers', TRUE),
  (1, 'DOC/DRR', 'AHS', '{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO', TRUE, 1, 'MONTHLY', NOW(), 'Auto-generate DOC/DRR reference numbers', TRUE),
  (1, 'AUCTION', 'AHS', '{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO', TRUE, 1, 'MONTHLY', NOW(), 'Auto-generate AUCTION reference numbers', TRUE);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Show all law firms
SELECT 'LAW FIRMS:' AS Section;
SELECT
  lf.id,
  lf.name,
  lf.shortName,
  IFNULL(parent.name, 'N/A') AS parentFirm,
  lf.isActive AS active
FROM law_firms lf
LEFT JOIN law_firms parent ON lf.parentFirmId = parent.id
ORDER BY lf.id;

-- Show all branches
SELECT '' AS '';
SELECT 'BRANCHES:' AS Section;
SELECT
  b.id,
  lf.name AS lawFirm,
  b.name AS branchName,
  b.code,
  b.managerName,
  b.isActive AS active
FROM branches b
JOIN law_firms lf ON b.lawFirmId = lf.id
ORDER BY lf.id, b.id;

-- Show reference number configuration
SELECT '' AS '';
SELECT 'REFERENCE NUMBER CONFIGURATION:' AS Section;
SELECT
  id,
  fileType,
  prefix,
  format,
  autoGenerate AS auto,
  nextNumber AS next,
  resetPeriod AS reset,
  isActive AS active
FROM ref_number_config
ORDER BY fileType;

SELECT '' AS '';
SELECT '✅ Seed data inserted successfully!' AS Status;
SELECT 'Law firms: 2 (Asiah & Hisam, SANCO)' AS Info;
SELECT 'Branches: 5 (3 for AHS, 2 for SANCO)' AS Info;
SELECT 'Ref configs: 7 (one per file type)' AS Info;
