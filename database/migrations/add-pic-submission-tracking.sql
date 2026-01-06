-- ============================================
-- MIGRATION: Add PIC Submission Tracking
-- Date: 2024-12-26
-- Description: Adds submission tracking fields for PIC Convey workflow
-- ============================================

USE super_lawyer;

-- Add new columns to files table
ALTER TABLE files
ADD COLUMN submittedToPIC BOOLEAN DEFAULT FALSE COMMENT 'Whether file has been submitted by PIC after initial assignment',
ADD COLUMN submittedDate DATETIME COMMENT 'Date when PIC submitted the file',
ADD COLUMN picId INT COMMENT 'Reference to PIC user assigned to this file';

-- Add foreign key for picId
ALTER TABLE files
ADD CONSTRAINT fk_files_picId FOREIGN KEY (picId) REFERENCES users(id) ON DELETE SET NULL;

-- Add indexes for better query performance
CREATE INDEX idx_picId ON files(picId);
CREATE INDEX idx_submittedToPIC ON files(submittedToPIC);

-- Update existing files: if they have a pic (text field), keep submittedToPIC as FALSE
-- This ensures existing files will need to go through the submit workflow
UPDATE files SET submittedToPIC = FALSE WHERE submittedToPIC IS NULL;

SELECT '✅ Migration completed: PIC submission tracking added to files table' AS Status;
