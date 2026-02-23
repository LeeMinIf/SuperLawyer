-- =====================================================
-- Migration: Add Quotation Items Table
-- Description: Store bill items selected for quotations
-- Date: 2026-02-19
-- =====================================================

-- Quotation Items (linking quotation/file to selected bill items)
CREATE TABLE IF NOT EXISTS quotation_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileId INT NOT NULL COMMENT 'Link to file',
  accountItemId INT NOT NULL COMMENT 'Link to account_items (bill item)',

  -- Item details (copied from account_items for historical record)
  itemCode VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  billItemType ENUM('Professional Fee', 'Reimbursement', 'Disbursement', 'Non-bill item + Disb') DEFAULT 'Disbursement',

  -- Pricing (can be customized per quotation)
  quantity DECIMAL(10,2) DEFAULT 1.00,
  unitPrice DECIMAL(15,2) DEFAULT 0.00,
  amount DECIMAL(15,2) DEFAULT 0.00 COMMENT 'quantity * unitPrice',

  -- Tax
  taxRate DECIMAL(5,2) DEFAULT 0.00,
  taxAmount DECIMAL(15,2) DEFAULT 0.00,
  totalAmount DECIMAL(15,2) DEFAULT 0.00 COMMENT 'amount + taxAmount',

  -- Additional
  measurement VARCHAR(50) DEFAULT 'Unit',
  remark TEXT,
  sortOrder INT DEFAULT 0,

  -- Audit
  companyId INT NOT NULL,
  createdBy INT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (accountItemId) REFERENCES account_items(id) ON DELETE RESTRICT,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_fileId (fileId),
  INDEX idx_accountItemId (accountItemId),
  INDEX idx_companyId (companyId)
);

-- Add quotationRemarks field to financials table if not exists
ALTER TABLE financials
ADD COLUMN IF NOT EXISTS quotationRemarks TEXT AFTER totalQuotation;
