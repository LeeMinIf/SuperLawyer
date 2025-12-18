-- ============================================
-- CLEANUP AND SETUP SCRIPT
-- This script will:
-- 1. Clean up duplicate law firms/branches data
-- 2. Create Asiah & Hisam company (companyId = 2)
-- 3. Prepare for correct seed data
-- ============================================

-- Step 1: Delete all existing law firm data (duplicates)
DELETE FROM ref_number_config WHERE companyId = 1;
DELETE FROM branches WHERE companyId = 1;
DELETE FROM law_firms WHERE companyId = 1;

-- Step 2: Create subscription for Asiah & Hisam (all modules enabled)
INSERT IGNORE INTO subscriptions (
  id,
  moduleMarketing,
  moduleConvey,
  moduleLitigation,
  moduleAccounts,
  moduleHR,
  maxUsers,
  maxFiles,
  isActive
) VALUES (
  2,
  TRUE,  -- Marketing
  TRUE,  -- Conveyancing (includes POT/POC)
  TRUE,  -- Litigation
  TRUE,  -- Accounts
  TRUE,  -- HR
  50,    -- Max 50 users
  10000, -- Max 10,000 files
  TRUE   -- Active
);

-- Step 3: Create Asiah & Hisam company (companyId = 2)
INSERT IGNORE INTO companies (
  id,
  name,
  subscriptionId,
  createdAt,
  updatedAt
) VALUES (
  2,
  'Asiah & Hisam',
  2,
  NOW(),
  NOW()
);

-- Verification
SELECT '✅ Cleanup completed!' AS Status;
SELECT 'Subscription created for Asiah & Hisam' AS Step1;
SELECT 'Company created with ID = 2' AS Step2;
SELECT 'Ready for seed data with companyId = 2' AS Step3;

-- Show companies
SELECT '' AS '';
SELECT 'COMPANIES:' AS Section;
SELECT id, name, subscriptionId, createdAt FROM companies ORDER BY id;
