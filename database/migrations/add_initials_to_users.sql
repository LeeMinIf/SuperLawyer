-- ============================================
-- MIGRATION: Add initials column to users table
-- Description: Initials for managers used in reference numbers
--              Example: IAM for Izuan Abdul Manaf (Manager for SPA)
--              Front Desk selects the manager when finalizing files
-- ============================================

-- Add initials column to users table
ALTER TABLE users
  ADD COLUMN initials VARCHAR(10) NULL COMMENT 'Initials for ref number (e.g., IAM, VIE, QIST)' AFTER name;

-- Add managerId to files table (the manager assigned by Front Desk)
SET @columnExists = (SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'files'
    AND COLUMN_NAME = 'managerId');

SET @sql = IF(@columnExists = 0,
    'ALTER TABLE files ADD COLUMN managerId INT NULL COMMENT ''Manager assigned to this file by Front Desk'' AFTER branchId, ADD INDEX idx_managerId (managerId)',
    'SELECT ''managerId column already exists'' AS info');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT '✅ Migration completed!' AS Status;
