-- ============================================
-- MIGRATION: Add Submission Fields Only
-- Date: 2024-12-26
-- Description: Adds only the missing submission tracking fields
-- ============================================

USE super_lawyer;

-- Add only the missing columns (picId already exists)
ALTER TABLE files
ADD COLUMN submittedToPIC BOOLEAN DEFAULT FALSE COMMENT 'Whether file has been submitted by PIC after initial assignment',
ADD COLUMN submittedDate DATETIME COMMENT 'Date when PIC submitted the file';

-- Add index for submittedToPIC (picId index may already exist)
CREATE INDEX idx_submittedToPIC ON files(submittedToPIC);

-- Set default value for existing records
UPDATE files SET submittedToPIC = FALSE WHERE submittedToPIC IS NULL;

SELECT '✅ Migration completed: Submission tracking fields added' AS Status;
