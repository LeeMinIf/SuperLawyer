-- Migration: Add Stage Approval Workflow System
-- Date: 2025-12-30
-- Description: Add stage_submissions and notifications tables for PIC-Manager approval workflow

USE super_lawyer;

-- =====================================================
-- 1. STAGE SUBMISSIONS TABLE
-- =====================================================
-- Tracks each stage submission by PIC for Manager approval

CREATE TABLE IF NOT EXISTS stage_submissions (
  id INT PRIMARY KEY AUTO_INCREMENT,

  -- References
  fileStageId INT NOT NULL COMMENT 'FK to file_stages',
  fileId INT NOT NULL COMMENT 'FK to files - for easier querying',
  submittedBy INT NOT NULL COMMENT 'PIC user ID who submitted',

  -- Submission data
  documentPath VARCHAR(500) NULL COMMENT 'Path to uploaded document',
  submissionRemarks TEXT NULL COMMENT 'PIC remarks when submitting',

  -- Review status
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT 'Submission status',
  reviewedBy INT NULL COMMENT 'Manager user ID who reviewed',
  reviewRemarks TEXT NULL COMMENT 'Manager remarks on approval/rejection',
  reviewedAt DATETIME NULL COMMENT 'Timestamp when reviewed',

  -- Multi-tenant
  companyId INT NOT NULL COMMENT 'Company isolation',

  -- Timestamps
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Foreign Keys
  FOREIGN KEY (fileStageId) REFERENCES file_stages(id) ON DELETE CASCADE,
  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (submittedBy) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  -- Indexes for performance
  INDEX idx_fileStageId (fileStageId),
  INDEX idx_fileId (fileId),
  INDEX idx_status (status),
  INDEX idx_submittedBy (submittedBy),
  INDEX idx_companyId (companyId),
  INDEX idx_status_company (status, companyId) COMMENT 'For Manager pending list'
);

-- =====================================================
-- 2. NOTIFICATIONS TABLE
-- =====================================================
-- Stores notifications for users (PIC/Manager)

CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,

  -- User reference
  userId INT NOT NULL COMMENT 'User who should see this notification',

  -- Notification details
  type VARCHAR(50) NOT NULL COMMENT 'Notification type: stage_submitted, stage_approved, stage_rejected, etc.',
  title VARCHAR(255) NOT NULL COMMENT 'Notification title',
  message TEXT NOT NULL COMMENT 'Notification message body',

  -- Related entity (flexible design)
  relatedEntityType VARCHAR(50) NULL COMMENT 'Entity type: file, stage_submission, client, etc.',
  relatedEntityId INT NULL COMMENT 'ID of the related entity',
  actionUrl VARCHAR(500) NULL COMMENT 'Optional URL to navigate to',

  -- Status
  isRead BOOLEAN DEFAULT FALSE COMMENT 'Whether user has read this',
  readAt DATETIME NULL COMMENT 'When user read this notification',

  -- Creator
  createdBy INT NULL COMMENT 'User who triggered this notification',

  -- Multi-tenant
  companyId INT NOT NULL COMMENT 'Company isolation',

  -- Timestamps
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Foreign Keys
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  -- Indexes
  INDEX idx_userId (userId),
  INDEX idx_isRead (isRead),
  INDEX idx_userId_isRead (userId, isRead) COMMENT 'For unread count',
  INDEX idx_companyId (companyId),
  INDEX idx_createdAt (createdAt) COMMENT 'For sorting',
  INDEX idx_relatedEntity (relatedEntityType, relatedEntityId) COMMENT 'For related entity lookup'
);

-- =====================================================
-- 3. UPDATE file_stages TABLE
-- =====================================================
-- Add field to track if stage requires approval before completion

ALTER TABLE file_stages
ADD COLUMN requiresApproval BOOLEAN DEFAULT FALSE
COMMENT 'True if stage needs Manager approval before completion' AFTER status;

-- =====================================================
-- 4. SEED DATA - Example notifications
-- =====================================================

-- Example notification (will be created dynamically by API)
-- INSERT INTO notifications (userId, type, title, message, companyId)
-- VALUES (1, 'stage_submitted', 'New Stage Submission', 'PIC Ahmad submitted Stage 1 for approval', 1);

-- =====================================================
-- 5. VERIFICATION QUERIES
-- =====================================================

-- Check if tables created successfully
SELECT 'stage_submissions table created' AS Status
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'super_lawyer' AND TABLE_NAME = 'stage_submissions';

SELECT 'notifications table created' AS Status
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'super_lawyer' AND TABLE_NAME = 'notifications';

-- Show table structures
DESCRIBE stage_submissions;
DESCRIBE notifications;

SELECT 'Stage approval workflow migration completed successfully!' AS Status;
