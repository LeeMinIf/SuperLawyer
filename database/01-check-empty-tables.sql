-- ============================================
-- CHECK EMPTY TABLES
-- Run this in HeidiSQL to see which tables need seeding
-- ============================================

USE super_lawyer;

SELECT
    'subscriptions' AS table_name,
    COUNT(*) AS row_count,
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END AS status
FROM subscriptions

UNION ALL

SELECT 'companies', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END
FROM companies

UNION ALL

SELECT 'departments', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END
FROM departments

UNION ALL

SELECT 'users', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END
FROM users

UNION ALL

SELECT 'clients', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END
FROM clients

UNION ALL

SELECT 'properties', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END
FROM properties

UNION ALL

SELECT 'financials', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END
FROM financials

UNION ALL

SELECT 'files', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed.sql' ELSE '✅ HAS DATA' END
FROM files

UNION ALL

SELECT 'stage_masters', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run seed-stages.sql' ELSE '✅ HAS DATA' END
FROM stage_masters

UNION ALL

SELECT 'file_stages', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '✅ OK (populated when files created)' ELSE '✅ HAS DATA' END
FROM file_stages

UNION ALL

SELECT 'law_firms', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run 001_law_firms_branches_safe.sql' ELSE '✅ HAS DATA' END
FROM law_firms

UNION ALL

SELECT 'branches', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run 001_law_firms_branches_safe.sql' ELSE '✅ HAS DATA' END
FROM branches

UNION ALL

SELECT 'ref_number_config', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '❌ EMPTY - Run 001_law_firms_branches_safe.sql' ELSE '✅ HAS DATA' END
FROM ref_number_config

UNION ALL

SELECT 'file_metadata', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '✅ OK (populated when needed)' ELSE '✅ HAS DATA' END
FROM file_metadata

UNION ALL

SELECT 'file_type', COUNT(*),
    CASE WHEN COUNT(*) = 0 THEN '✅ OK (populated when needed)' ELSE '✅ HAS DATA' END
FROM file_type

ORDER BY table_name;
