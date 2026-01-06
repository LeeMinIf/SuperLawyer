-- ============================================
-- Migration: Add Gender Column to Clients Table
-- Date: 2026-01-05
-- Description: Add gender field to track client gender (auto-detected from NRIC last digit)
-- ============================================

USE super_lawyer;

-- Add gender column to clients table
ALTER TABLE clients
  ADD COLUMN gender VARCHAR(10) COMMENT 'Male/Female - auto-detected from NRIC' AFTER nric;

-- Verify migration
SELECT
  COLUMN_NAME,
  DATA_TYPE,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_COMMENT
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'super_lawyer'
  AND TABLE_NAME = 'clients'
  AND COLUMN_NAME = 'gender';

SELECT '✅ Gender column added successfully!' AS Status;
