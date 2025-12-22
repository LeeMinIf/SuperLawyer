-- ============================================
-- Migration: Add submittedDate column to file_stages
-- Date: 2025-12-17
-- Description: Track the date when documents/work for each stage are submitted
-- ============================================

USE super_lawyer;

-- Add submittedDate column
ALTER TABLE file_stages
ADD COLUMN submittedDate DATETIME NULL COMMENT 'Date when stage documents/work were submitted'
AFTER completedDate;

-- Add index for better query performance
ALTER TABLE file_stages
ADD INDEX idx_submittedDate (submittedDate);

-- Verify the changes
DESCRIBE file_stages;

SELECT '✅ Migration completed: submittedDate column added to file_stages' AS Status;
