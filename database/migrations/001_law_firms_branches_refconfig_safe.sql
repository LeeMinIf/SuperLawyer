-- ============================================
-- MIGRATION: Law Firms, Branches, and Reference Number Configuration
-- Version: 001 (SAFE VERSION - checks for existing columns)
-- Date: 2024-12-15
-- ============================================

-- Disable foreign key checks during migration
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 1. LAW FIRMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS law_firms (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  shortName VARCHAR(100) COMMENT 'Abbreviation (e.g., AHS for Asiah & Hisam)',
  parentFirmId INT NULL COMMENT 'For sub-companies like SANCO under Asiah & Hisam',
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  registrationNumber VARCHAR(100) COMMENT 'Company registration number',
  isActive BOOLEAN DEFAULT TRUE,
  companyId INT NOT NULL COMMENT 'Multi-tenant isolation',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (parentFirmId) REFERENCES law_firms(id) ON DELETE SET NULL,

  INDEX idx_companyId (companyId),
  INDEX idx_parentFirmId (parentFirmId),
  INDEX idx_name (name),
  INDEX idx_isActive (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Law firms and sub-companies with hierarchical structure';

-- ============================================
-- 2. BRANCHES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS branches (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lawFirmId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) COMMENT 'Branch code (e.g., KL, JB, PG)',
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  managerName VARCHAR(255),
  isActive BOOLEAN DEFAULT TRUE,
  companyId INT NOT NULL COMMENT 'Multi-tenant isolation',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  UNIQUE KEY unique_law_firm_branch_code (lawFirmId, code),
  INDEX idx_lawFirmId (lawFirmId),
  INDEX idx_companyId (companyId),
  INDEX idx_isActive (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Branches for each law firm';

-- ============================================
-- 3. REFERENCE NUMBER CONFIGURATION TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS ref_number_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL,
  fileType VARCHAR(100) NOT NULL COMMENT 'SPA, LOAN, POT&POC, Developer, Litigation, DOC/DRR, AUCTION',
  formatTemplate VARCHAR(255) NOT NULL COMMENT 'Format template: {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/{AUTO}',
  autoGenerate BOOLEAN DEFAULT TRUE COMMENT 'TRUE = auto-generate, FALSE = manual input',
  nextNumber INT DEFAULT 1 COMMENT 'Next number for auto-generation',
  resetPeriod VARCHAR(50) DEFAULT 'YEARLY' COMMENT 'YEARLY, MONTHLY, NEVER',
  lastResetDate DATETIME COMMENT 'Last time the counter was reset',
  notes TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  UNIQUE KEY unique_company_file_type (companyId, fileType),
  INDEX idx_companyId (companyId),
  INDEX idx_fileType (fileType),
  INDEX idx_isActive (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Reference number format configuration per file type';

-- ============================================
-- 4. ALTER FILES TABLE (SAFE - checks if columns exist)
-- ============================================

-- Add lawFirmId column only if it doesn't exist
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'files'
    AND COLUMN_NAME = 'lawFirmId'
  ) > 0,
  'SELECT "Column lawFirmId already exists" AS Info;',
  'ALTER TABLE files ADD COLUMN lawFirmId INT NULL COMMENT "Law firm handling this file" AFTER department;'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add branchId column only if it doesn't exist
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'files'
    AND COLUMN_NAME = 'branchId'
  ) > 0,
  'SELECT "Column branchId already exists" AS Info;',
  'ALTER TABLE files ADD COLUMN branchId INT NULL COMMENT "Branch handling this file" AFTER lawFirmId;'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add indexes only if they don't exist
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'files'
    AND INDEX_NAME = 'idx_lawFirmId'
  ) > 0,
  'SELECT "Index idx_lawFirmId already exists" AS Info;',
  'ALTER TABLE files ADD INDEX idx_lawFirmId (lawFirmId);'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'files'
    AND INDEX_NAME = 'idx_branchId'
  ) > 0,
  'SELECT "Index idx_branchId already exists" AS Info;',
  'ALTER TABLE files ADD INDEX idx_branchId (branchId);'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add foreign key constraints only if they don't exist
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'files'
    AND CONSTRAINT_NAME = 'fk_files_law_firm'
  ) > 0,
  'SELECT "Foreign key fk_files_law_firm already exists" AS Info;',
  'ALTER TABLE files ADD CONSTRAINT fk_files_law_firm FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE SET NULL;'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'files'
    AND CONSTRAINT_NAME = 'fk_files_branch'
  ) > 0,
  'SELECT "Foreign key fk_files_branch already exists" AS Info;',
  'ALTER TABLE files ADD CONSTRAINT fk_files_branch FOREIGN KEY (branchId) REFERENCES branches(id) ON DELETE SET NULL;'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Show new tables
SELECT
  TABLE_NAME,
  TABLE_ROWS,
  ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('law_firms', 'branches', 'ref_number_config')
ORDER BY TABLE_NAME;

-- Show files table structure
SELECT
  COLUMN_NAME,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_DEFAULT,
  COLUMN_COMMENT
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'files'
  AND COLUMN_NAME IN ('lawFirmId', 'branchId')
ORDER BY ORDINAL_POSITION;

-- Enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

SELECT '✅ Migration 001 completed successfully!' AS Status;
SELECT 'New tables: law_firms, branches, ref_number_config' AS Info;
SELECT 'Files table updated with lawFirmId and branchId columns' AS Note;
