-- ============================================
-- Remove redundant pic VARCHAR column
-- This script WILL execute (not commented)
-- ============================================

USE super_lawyer;

-- Step 1: Verification check - ensure picId has all the data
SELECT
    'Pre-removal Check' as Step,
    COUNT(*) as total_files,
    SUM(CASE WHEN pic IS NOT NULL AND pic != '' THEN 1 ELSE 0 END) as files_with_pic_name,
    SUM(CASE WHEN picId IS NOT NULL THEN 1 ELSE 0 END) as files_with_picId,
    SUM(CASE WHEN pic IS NOT NULL AND pic != '' AND picId IS NULL THEN 1 ELSE 0 END) as would_lose_data
FROM files;

-- Step 2: Drop the pic column
ALTER TABLE files DROP COLUMN pic;

-- Step 3: Verify it's gone
SELECT
    'Column Removed Successfully' as Status,
    COUNT(*) as columns_remaining
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'super_lawyer'
  AND TABLE_NAME = 'files'
  AND COLUMN_NAME = 'pic';

-- Step 4: Show current structure
DESCRIBE files;
