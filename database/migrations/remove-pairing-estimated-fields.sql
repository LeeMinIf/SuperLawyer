-- Migration: Remove pairingFile and estimatedCompDate columns from files table
-- Date: 2025-01-03
-- Description: Remove unused fields from SPA Details section

USE super_lawyer;

-- Check if columns exist before dropping
SET @dbname = DATABASE();
SET @tablename = 'files';
SET @columnname1 = 'pairingFile';
SET @columnname2 = 'estimatedCompDate';

-- Drop pairingFile column if exists
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname1)
  ) > 0,
  'ALTER TABLE files DROP COLUMN pairingFile;',
  'SELECT ''Column pairingFile does not exist, skipping...'';'
));
PREPARE alterIfExists FROM @preparedStatement;
EXECUTE alterIfExists;
DEALLOCATE PREPARE alterIfExists;

-- Drop estimatedCompDate column if exists
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname2)
  ) > 0,
  'ALTER TABLE files DROP COLUMN estimatedCompDate;',
  'SELECT ''Column estimatedCompDate does not exist, skipping...'';'
));
PREPARE alterIfExists FROM @preparedStatement;
EXECUTE alterIfExists;
DEALLOCATE PREPARE alterIfExists;

-- Verify columns are dropped
SELECT
  'Migration completed successfully' AS status,
  CASE
    WHEN COUNT(*) = 0 THEN 'Both columns removed successfully'
    ELSE CONCAT('Warning: ', COUNT(*), ' column(s) still exist')
  END AS result
FROM INFORMATION_SCHEMA.COLUMNS
WHERE table_schema = DATABASE()
  AND table_name = 'files'
  AND column_name IN ('pairingFile', 'estimatedCompDate');
