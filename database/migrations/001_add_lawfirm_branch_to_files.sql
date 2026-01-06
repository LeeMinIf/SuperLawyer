-- Migration: Add lawFirmId and branchId to files table
-- Created: 2025-12-17
-- Description: Add law firm and branch foreign keys to files table for tracking which law firm/branch handles each file

-- Add lawFirmId and branchId columns with foreign keys and indexes in one statement
ALTER TABLE files
  ADD COLUMN lawFirmId INT NULL COMMENT 'Reference to law firm handling this file' AFTER companyId,
  ADD COLUMN branchId INT NULL COMMENT 'Reference to branch handling this file' AFTER lawFirmId,
  ADD CONSTRAINT fk_files_lawFirm FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_files_branch FOREIGN KEY (branchId) REFERENCES branches(id) ON DELETE SET NULL,
  ADD INDEX idx_files_lawFirmId (lawFirmId),
  ADD INDEX idx_files_branchId (branchId);
