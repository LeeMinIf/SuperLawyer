-- ===================================================================
-- PAYMENT REQUESTS TABLE
-- ===================================================================
-- Purpose: Track payment requests from PIC to clients
-- Flow: PIC → Manager Approval → Accounts Processing → Payment Recorded
-- ===================================================================

CREATE TABLE IF NOT EXISTS payment_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,

  -- Relations
  fileId INT NOT NULL COMMENT 'File being billed',
  requestedBy INT NOT NULL COMMENT 'PIC who created request',
  approvedBy INT NULL COMMENT 'Manager who approved',
  processedBy INT NULL COMMENT 'Accounts staff who processed',
  companyId INT NOT NULL COMMENT 'Multi-tenant isolation',

  -- Request Details
  requestNumber VARCHAR(50) UNIQUE NOT NULL COMMENT 'PR-2024-001',
  requestType ENUM('Invoice', 'Receipt', 'Bill') DEFAULT 'Invoice' COMMENT 'Type of payment request',

  -- Amount Details
  requestedAmount DECIMAL(15, 2) NOT NULL COMMENT 'Amount requested',
  description TEXT COMMENT 'What this payment is for',

  -- Breakdown (optional)
  legalFees DECIMAL(15, 2) DEFAULT 0.00,
  disbursement DECIMAL(15, 2) DEFAULT 0.00,
  sst DECIMAL(15, 2) DEFAULT 0.00,
  stampDuty DECIMAL(15, 2) DEFAULT 0.00,
  otherCharges DECIMAL(15, 2) DEFAULT 0.00,

  -- Status Flow
  status ENUM('Pending', 'Approved', 'Rejected', 'Paid', 'Cancelled') DEFAULT 'Pending' COMMENT 'Request status',

  -- Approval
  approvalDate DATETIME NULL COMMENT 'When Manager approved',
  approvalRemarks TEXT COMMENT 'Manager notes',
  rejectionReason TEXT COMMENT 'Why rejected',

  -- Payment Processing
  paymentDate DATETIME NULL COMMENT 'When payment received',
  paymentMethod VARCHAR(100) COMMENT 'Cash, Bank Transfer, Cheque, etc.',
  paymentReference VARCHAR(255) COMMENT 'Cheque number, transaction ID',
  processingRemarks TEXT COMMENT 'Accounts notes',

  -- Due Date
  dueDate DATE COMMENT 'Payment due date',

  -- File attachment (optional)
  attachmentUrl VARCHAR(500) COMMENT 'Invoice/receipt file URL',

  -- Audit
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt DATETIME NULL COMMENT 'Soft delete',
  deletedBy INT NULL COMMENT 'Who deleted',

  -- Foreign Keys
  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (requestedBy) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approvedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (processedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL,

  -- Indexes
  INDEX idx_fileId (fileId),
  INDEX idx_requestedBy (requestedBy),
  INDEX idx_companyId (companyId),
  INDEX idx_status (status),
  INDEX idx_requestNumber (requestNumber),
  INDEX idx_deletedAt (deletedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================================
-- SAMPLE DATA
-- ===================================================================

-- Note: Run this after seeding users and files
-- Example payment requests for testing

-- INSERT INTO payment_requests (
--   fileId, requestedBy, companyId, requestNumber,
--   requestType, requestedAmount, description,
--   legalFees, disbursement, sst,
--   status, dueDate
-- ) VALUES
-- -- Pending request from PIC Litigation
-- (1, 5, 1, 'PR-2024-001', 'Invoice', 5000.00, 'Legal fees for litigation case - First payment',
--  4000.00, 800.00, 200.00, 'Pending', DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
--
-- -- Approved request from PIC Conveyancing
-- (2, 6, 1, 'PR-2024-002', 'Invoice', 8500.00, 'SPA completion payment',
--  7000.00, 1200.00, 300.00, 'Approved', DATE_ADD(CURDATE(), INTERVAL 14 DAY)),
--
-- -- Paid request
-- (3, 5, 1, 'PR-2024-003', 'Receipt', 3000.00, 'Partial payment for POC file',
--  2500.00, 400.00, 100.00, 'Paid', DATE_ADD(CURDATE(), INTERVAL -7 DAY));

-- Update approved request with approval details
-- UPDATE payment_requests
-- SET approvedBy = 3, approvalDate = NOW(), approvalRemarks = 'Approved for processing'
-- WHERE requestNumber = 'PR-2024-002';

-- Update paid request with payment details
-- UPDATE payment_requests
-- SET processedBy = 7, paymentDate = NOW(),
--     paymentMethod = 'Bank Transfer',
--     paymentReference = 'TXN-20240115-001',
--     processingRemarks = 'Payment received and recorded'
-- WHERE requestNumber = 'PR-2024-003';
