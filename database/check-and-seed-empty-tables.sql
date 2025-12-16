-- ============================================
-- CHECK AND SEED EMPTY TABLES
-- Super Lawyer System - Database Seeding Guide
-- Run this in HeidiSQL to populate empty tables
-- ============================================

USE super_lawyer;

-- ============================================
-- STEP 1: CHECK WHICH TABLES ARE EMPTY
-- ============================================

SELECT 'Checking table row counts...' AS Status;

SELECT
    'subscriptions' AS table_name,
    COUNT(*) AS row_count
FROM subscriptions
UNION ALL
SELECT 'companies', COUNT(*) FROM companies
UNION ALL
SELECT 'departments', COUNT(*) FROM departments
UNION ALL
SELECT 'users', COUNT(*) FROM users
UNION ALL
SELECT 'clients', COUNT(*) FROM clients
UNION ALL
SELECT 'properties', COUNT(*) FROM properties
UNION ALL
SELECT 'financials', COUNT(*) FROM financials
UNION ALL
SELECT 'files', COUNT(*) FROM files
UNION ALL
SELECT 'stage_masters', COUNT(*) FROM stage_masters
UNION ALL
SELECT 'file_stages', COUNT(*) FROM file_stages
UNION ALL
SELECT 'file_metadata', COUNT(*) FROM file_metadata
UNION ALL
SELECT 'file_type', COUNT(*) FROM file_type
UNION ALL
SELECT 'law_firms', COUNT(*) FROM law_firms
UNION ALL
SELECT 'branches', COUNT(*) FROM branches
UNION ALL
SELECT 'ref_number_config', COUNT(*) FROM ref_number_config
UNION ALL
SELECT 'import_logs', COUNT(*) FROM import_logs
UNION ALL
SELECT 'export_logs', COUNT(*) FROM export_logs
UNION ALL
SELECT 'activity_logs', COUNT(*) FROM activity_logs
ORDER BY table_name;

-- ============================================
-- INSTRUCTIONS FOR SEEDING
-- ============================================
-- Based on the results above, run the appropriate seed files:
--
-- IF ALL TABLES ARE EMPTY:
-- Run: database/seed.sql (Main seed file - creates basic data)
--
-- IF stage_masters IS EMPTY:
-- Run: database/seed-stages.sql (Creates all stage definitions)
--
-- IF law_firms, branches, ref_number_config ARE EMPTY:
-- Run: database/seeds/001_law_firms_branches_safe.sql
--
-- IF you need Asiah & Hisam client data:
-- Run: database/seeds/002_asiah_hisam_client.sql
--
-- IF you need to copy stages to Asiah & Hisam:
-- Run: database/seeds/003_copy_stages_to_asiah_hisam.sql
--
-- ============================================

-- ============================================
-- QUICK SEED COMMANDS (Run individually as needed)
-- ============================================

-- Uncomment and run the sections you need:

-- ============================================
-- 1. SEED STAGE_MASTERS (if empty)
-- ============================================
-- SOURCE c:/Users/User/Documents/SUPERLAW/super-lawyer-system/database/seed-stages.sql;

-- ============================================
-- 2. SEED LAW FIRMS & BRANCHES (if empty)
-- ============================================
-- SOURCE c:/Users/User/Documents/SUPERLAW/super-lawyer-system/database/seeds/001_law_firms_branches_safe.sql;

-- ============================================
-- 3. SEED BASIC COMPANY DATA (if all empty)
-- ============================================
-- SOURCE c:/Users/User/Documents/SUPERLAW/super-lawyer-system/database/seed.sql;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

SELECT 'Verification Complete - Check counts above' AS Status;
