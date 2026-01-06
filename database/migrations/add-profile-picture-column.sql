-- ============================================
-- Add profilePicture column to users table
-- Migration: Add profile picture support
-- ============================================

-- Add profilePicture column to users table
ALTER TABLE users
ADD COLUMN profilePicture VARCHAR(500) NULL COMMENT 'Profile picture URL (relative path)' AFTER name;
