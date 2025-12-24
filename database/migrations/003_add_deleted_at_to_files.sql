-- Migration: Add deletedAt field for soft delete (Recycle Bin feature)
-- Date: 2024-12-24
-- Description: Adds deletedAt timestamp to files table for soft delete functionality

ALTER TABLE files
ADD COLUMN deletedAt DATETIME NULL COMMENT 'Soft delete timestamp - file in recycle bin' AFTER updatedAt,
ADD INDEX idx_deletedAt (deletedAt);

-- Update comment
ALTER TABLE files COMMENT = 'Files table with soft delete support (deletedAt for recycle bin)';
