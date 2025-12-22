-- Migration: Add lawFirmId and branchId to files table
-- Created: 2025-12-17
-- Description: Add law firm and branch foreign keys to files table for tracking which law firm/branch handles each file

USE super_lawyer;

-- Add lawFirmId column
ALTER TABLE files
ADD COLUMN lawFirmId INT NULL COMMENT 'Reference to law firm handling this file'
AFTER companyId;

-- Add branchId column
ALTER TABLE files
ADD COLUMN branchId INT NULL COMMENT 'Reference to branch handling this file'
AFTER lawFirmId;

-- Add foreign key constraints
ALTER TABLE files
ADD CONSTRAINT fk_files_lawFirm
FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE SET NULL;

ALTER TABLE files
ADD CONSTRAINT fk_files_branch
FOREIGN KEY (branchId) REFERENCES branches(id) ON DELETE SET NULL;

-- Add indexes for better query performance
CREATE INDEX idx_files_lawFirmId ON files(lawFirmId);
CREATE INDEX idx_files_branchId ON files(branchId);

-- Show the updated table structure
DESCRIBE files;
