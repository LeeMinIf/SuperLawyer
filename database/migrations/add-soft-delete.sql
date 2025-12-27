-- ============================================
-- ADD SOFT DELETE SUPPORT
-- Migration to add deletedAt and deletedBy columns
-- ============================================

-- Add soft delete columns to clients table
ALTER TABLE clients
  ADD COLUMN deletedAt DATETIME NULL COMMENT 'Timestamp when client was soft deleted',
  ADD COLUMN deletedBy INT NULL COMMENT 'User ID who deleted this client',
  ADD INDEX idx_deletedAt (deletedAt);

-- Add foreign key for deletedBy
ALTER TABLE clients
  ADD FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL;

-- Add soft delete columns to files table
ALTER TABLE files
  ADD COLUMN deletedAt DATETIME NULL COMMENT 'Timestamp when file was soft deleted',
  ADD COLUMN deletedBy INT NULL COMMENT 'User ID who deleted this file',
  ADD INDEX idx_deletedAt (deletedAt);

-- Add foreign key for deletedBy
ALTER TABLE files
  ADD FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL;

SELECT '✅ Soft delete columns added successfully!' AS Status;
