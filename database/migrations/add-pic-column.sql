-- Migration: Add PIC column to files table
-- Date: 2025-12-30

USE super_lawyer;

-- Add pic column to files table
ALTER TABLE files
ADD COLUMN pic VARCHAR(255) COMMENT 'Person In Charge name'
AFTER refNumber;

-- Verify the column was added
DESCRIBE files;
