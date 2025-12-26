-- ============================================
-- OPTIONAL: Remove redundant pic VARCHAR column
-- Only run this AFTER verifying picId works correctly
-- ============================================

USE super_lawyer;

-- Backup check: Ensure all files with a pic have a picId
SELECT
    COUNT(*) as files_with_pic,
    SUM(CASE WHEN picId IS NULL THEN 1 ELSE 0 END) as missing_picId
FROM files
WHERE pic IS NOT NULL AND pic != '';

-- WARNING: Only proceed if missing_picId = 0 above!

-- Step 1: Drop the pic VARCHAR column
-- ALTER TABLE files DROP COLUMN pic;

-- Step 2: Verify structure
-- DESCRIBE files;

-- Note: Commented out for safety.
-- Uncomment and run manually only when ready.
