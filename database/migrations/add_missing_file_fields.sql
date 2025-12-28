-- ============================================
-- Migration: Add Missing File Fields
-- Date: 2025-12-27
-- Description: Add denningNumber, quotationNumber, typeOfMatter, projectName, sancoBranch to files table
-- ============================================

USE super_lawyer;

-- Add missing fields to files table
ALTER TABLE files
ADD COLUMN denningNumber VARCHAR(255) COMMENT 'Denning number for file tracking' AFTER department,
ADD COLUMN quotationNumber VARCHAR(255) COMMENT 'Quotation number reference' AFTER denningNumber,
ADD COLUMN typeOfMatter VARCHAR(255) COMMENT 'Type of matter for Litigation files' AFTER quotationNumber,
ADD COLUMN projectName VARCHAR(255) COMMENT 'Project/Company name for POT/POC/Developer/Litigation' AFTER typeOfMatter,
ADD COLUMN sancoBranch VARCHAR(255) COMMENT 'SANCO branch name' AFTER projectName;

-- Add indexes for better query performance
CREATE INDEX idx_denningNumber ON files(denningNumber);
CREATE INDEX idx_quotationNumber ON files(quotationNumber);
CREATE INDEX idx_typeOfMatter ON files(typeOfMatter);
CREATE INDEX idx_projectName ON files(projectName);

-- Add lawFirmId and branchId if they don't exist yet (from previous migrations)
-- Check if columns exist first to avoid errors

-- For lawFirmId
SET @col_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'super_lawyer'
    AND TABLE_NAME = 'files'
    AND COLUMN_NAME = 'lawFirmId'
);

SET @sql = IF(@col_exists = 0,
  'ALTER TABLE files ADD COLUMN lawFirmId INT COMMENT "Law firm/company reference" AFTER companyId, ADD FOREIGN KEY (lawFirmId) REFERENCES law_firms(id)',
  'SELECT "Column lawFirmId already exists" AS info'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- For branchId
SET @col_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'super_lawyer'
    AND TABLE_NAME = 'files'
    AND COLUMN_NAME = 'branchId'
);

SET @sql = IF(@col_exists = 0,
  'ALTER TABLE files ADD COLUMN branchId INT COMMENT "Branch reference" AFTER lawFirmId, ADD FOREIGN KEY (branchId) REFERENCES branches(id)',
  'SELECT "Column branchId already exists" AS info'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verify migration
SELECT
  COLUMN_NAME,
  DATA_TYPE,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_COMMENT
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'super_lawyer'
  AND TABLE_NAME = 'files'
  AND COLUMN_NAME IN ('denningNumber', 'quotationNumber', 'typeOfMatter', 'projectName', 'sancoBranch', 'lawFirmId', 'branchId')
ORDER BY ORDINAL_POSITION;

SELECT '✅ Migration completed successfully!' AS Status;
