-- ============================================
-- Migration: Remove fileType column from stage_masters
-- Date: 2025-12-17
-- Description: The fileType column is no longer needed as stages are now organized by category only
-- ============================================

USE super_lawyer;

-- Drop the index first
ALTER TABLE stage_masters DROP INDEX IF EXISTS idx_fileType;

-- Remove the fileType column
ALTER TABLE stage_masters DROP COLUMN IF EXISTS fileType;

-- Verify the changes
DESCRIBE stage_masters;

SELECT '✅ Migration completed: fileType column removed from stage_masters' AS Status;
