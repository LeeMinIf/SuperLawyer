-- Add deletedAt column to files table for soft delete functionality
-- This allows files to be moved to Recycle Bin instead of permanent deletion

ALTER TABLE files
ADD COLUMN deletedAt DATETIME NULL
COMMENT 'Soft delete timestamp - NULL means active, NOT NULL means in Recycle Bin';

-- Add index for better query performance on deleted files
CREATE INDEX idx_files_deletedAt ON files(deletedAt);

-- Note: Files with deletedAt IS NOT NULL will appear in Recycle Bin
-- Files will be automatically deleted after 90 days in Recycle Bin (via cron job)
