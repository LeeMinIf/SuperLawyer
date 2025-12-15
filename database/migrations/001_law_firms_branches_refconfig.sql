-- ============================================
-- MIGRATION: Law Firms, Branches, and Reference Number Configuration
-- Version: 001
-- Date: 2024-12-15
-- ============================================

-- Disable foreign key checks during migration
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 1. LAW FIRMS TABLE
-- ============================================
-- Stores law firm/company information with parent-child relationship support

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
-- Stores branch information for each law firm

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
-- Stores reference number format configuration per file type

CREATE TABLE IF NOT EXISTS ref_number_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL,
  fileType VARCHAR(100) NOT NULL COMMENT 'SPA, LOAN, POT&POC, Developer, Litigation, DOC/DRR, AUCTION',
  prefix VARCHAR(50) NOT NULL COMMENT 'Prefix like AHS, SANCO, etc.',
  format VARCHAR(255) NOT NULL COMMENT 'Format template: {PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR}/{AUTO}',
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
-- 4. ALTER FILES TABLE
-- ============================================
-- Add law firm and branch references to files table

ALTER TABLE files
  ADD COLUMN lawFirmId INT NULL COMMENT 'Law firm handling this file' AFTER department,
  ADD COLUMN branchId INT NULL COMMENT 'Branch handling this file' AFTER lawFirmId,
  ADD INDEX idx_lawFirmId (lawFirmId),
  ADD INDEX idx_branchId (branchId),
  ADD CONSTRAINT fk_files_law_firm FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_files_branch FOREIGN KEY (branchId) REFERENCES branches(id) ON DELETE SET NULL;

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

-- Show files table columns
DESCRIBE files;

-- Enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

SELECT '✅ Migration 001 completed successfully!' AS Status;
SELECT 'New tables: law_firms, branches, ref_number_config' AS Info;
SELECT 'Files table updated with lawFirmId and branchId columns' AS Info;
