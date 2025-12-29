-- Migration: Add profilePicture to users table
-- Created: 2025-12-23
-- Description: Add profile picture URL field to users table

-- Add profilePicture column
ALTER TABLE users
  ADD COLUMN profilePicture VARCHAR(500) NULL COMMENT 'URL or path to profile picture' AFTER name;
