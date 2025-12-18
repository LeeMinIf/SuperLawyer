-- ============================================
-- MIGRATION: Add Marketing Dashboard Tables
-- Date: 2025-01-16
-- Purpose: Support Marketing Dashboard features
-- ============================================

USE super_lawyer;

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 1. AGENCIES TABLE (External Law Firms)
-- ============================================
CREATE TABLE IF NOT EXISTS agencies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL COMMENT 'Company that owns this agency record',
  agencyCode VARCHAR(50) UNIQUE NOT NULL COMMENT 'e.g., AG001, AG002',
  agencyName VARCHAR(255) NOT NULL,
  contact VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  totalFilesReceived INT DEFAULT 0 COMMENT 'Cached count for performance',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_companyId (companyId),
  INDEX idx_agencyCode (agencyCode),
  INDEX idx_agencyName (agencyName)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. AGENTS TABLE (Internal Staff/Introducers)
-- ============================================
CREATE TABLE IF NOT EXISTS agents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL COMMENT 'Company that owns this agent record',
  agentCode VARCHAR(50) UNIQUE NOT NULL COMMENT 'e.g., AGT001, AGT002',
  agentName VARCHAR(255) NOT NULL,
  contact VARCHAR(50),
  email VARCHAR(255),
  departmentId INT COMMENT 'Usually Marketing department',
  isActive BOOLEAN DEFAULT TRUE,
  totalFilesIntroduced INT DEFAULT 0 COMMENT 'Cached count for performance',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (departmentId) REFERENCES departments(id) ON DELETE SET NULL,
  INDEX idx_companyId (companyId),
  INDEX idx_agentCode (agentCode),
  INDEX idx_agentName (agentName),
  INDEX idx_departmentId (departmentId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. CHALLENGES TABLE (Marketing Challenges)
-- ============================================
CREATE TABLE IF NOT EXISTS challenges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL COMMENT 'Company running this challenge',
  challengeName VARCHAR(255) NOT NULL,
  challengeType VARCHAR(100) NOT NULL COMMENT 'Quarterly, Monthly, Travel, Custom',
  description TEXT,
  startDate DATE NOT NULL,
  endDate DATE NOT NULL,
  targetMetric VARCHAR(100) NOT NULL COMMENT 'totalFiles, stampingFiles, revenue',
  targetValue DECIMAL(15, 2) COMMENT 'Target value (e.g., 100 files, RM500,000)',
  prizeDetails TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_companyId (companyId),
  INDEX idx_challengeType (challengeType),
  INDEX idx_startDate (startDate),
  INDEX idx_endDate (endDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 4. CHALLENGE_PARTICIPANTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS challenge_participants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  challengeId INT NOT NULL,
  participantType VARCHAR(50) NOT NULL COMMENT 'agency or agent',
  agencyId INT COMMENT 'If participant is an agency',
  agentId INT COMMENT 'If participant is an agent',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (challengeId) REFERENCES challenges(id) ON DELETE CASCADE,
  FOREIGN KEY (agencyId) REFERENCES agencies(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE CASCADE,

  UNIQUE KEY unique_challenge_participant (challengeId, participantType, agencyId, agentId),
  INDEX idx_challengeId (challengeId),
  INDEX idx_agencyId (agencyId),
  INDEX idx_agentId (agentId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 5. CHALLENGE_RESULTS TABLE (Performance Cache)
-- ============================================
CREATE TABLE IF NOT EXISTS challenge_results (
  id INT PRIMARY KEY AUTO_INCREMENT,
  challengeId INT NOT NULL,
  participantType VARCHAR(50) NOT NULL COMMENT 'agency or agent',
  agencyId INT COMMENT 'If participant is an agency',
  agentId INT COMMENT 'If participant is an agent',

  -- Performance metrics (cached for performance)
  totalFiles INT DEFAULT 0,
  completedFiles INT DEFAULT 0,
  stampingFiles INT DEFAULT 0 COMMENT 'Files with stamping (for travel challenge)',
  totalRevenue DECIMAL(15, 2) DEFAULT 0,

  -- Ranking
  ranking INT COMMENT 'Position in the challenge leaderboard',
  score DECIMAL(15, 2) COMMENT 'Score based on challenge metric',

  lastUpdated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (challengeId) REFERENCES challenges(id) ON DELETE CASCADE,
  FOREIGN KEY (agencyId) REFERENCES agencies(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE CASCADE,

  UNIQUE KEY unique_challenge_result (challengeId, participantType, agencyId, agentId),
  INDEX idx_challengeId (challengeId),
  INDEX idx_ranking (ranking),
  INDEX idx_score (score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 6. ALTER FILES TABLE - Add Foreign Keys
-- ============================================

-- Add new columns to files table
ALTER TABLE files
ADD COLUMN agencyId INT COMMENT 'External law firm (replaces fileFrom)' AFTER internalIntroducer,
ADD COLUMN agentId INT COMMENT 'Internal staff introducer (replaces internalIntroducer)' AFTER agencyId;

-- Add foreign key constraints
ALTER TABLE files
ADD CONSTRAINT fk_files_agency
  FOREIGN KEY (agencyId) REFERENCES agencies(id) ON DELETE SET NULL;

ALTER TABLE files
ADD CONSTRAINT fk_files_agent
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE SET NULL;

-- Add indexes for performance
ALTER TABLE files
ADD INDEX idx_agencyId (agencyId),
ADD INDEX idx_agentId (agentId);

-- ============================================
-- 7. ALTER CLIENTS TABLE - Add Company Isolation
-- ============================================

-- Add companyId to clients table if not exists
-- (Note: This should already exist, but added for safety)
-- ALTER TABLE clients
-- ADD COLUMN companyId INT NOT NULL AFTER businessLicense,
-- ADD CONSTRAINT fk_clients_company
--   FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
-- ADD INDEX idx_companyId (companyId);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- VERIFICATION
-- ============================================

SELECT '✅ Migration completed: Marketing Dashboard tables created!' AS Status;

-- Show new tables
SELECT
  TABLE_NAME,
  TABLE_ROWS,
  ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('agencies', 'agents', 'challenges', 'challenge_participants', 'challenge_results')
ORDER BY TABLE_NAME;
