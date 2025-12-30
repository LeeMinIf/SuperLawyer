-- Migration: Add actionUrl column to notifications table
-- Date: 2025-12-30
-- Description: Add actionUrl column to store clickable links in notifications

USE super_lawyer;

-- Add actionUrl column after relatedEntityId
ALTER TABLE notifications
ADD COLUMN actionUrl VARCHAR(255) DEFAULT NULL COMMENT 'URL to navigate when notification is clicked'
AFTER relatedEntityId;

-- Verify the change
DESCRIBE notifications;
