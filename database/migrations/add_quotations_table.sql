-- =====================================================
-- Migration: Add Quotations Table (Multiple Quotations per File)
-- Description: Support multiple quotations per file with different purposes
-- Date: 2026-02-23
-- =====================================================

-- Quotations table (master table for each quotation)
CREATE TABLE IF NOT EXISTS quotations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileId INT NOT NULL COMMENT 'Link to file',
  quotationNumber VARCHAR(50) NOT NULL COMMENT 'Unique quotation number',

  -- Purpose/Type of quotation
  purpose VARCHAR(100) DEFAULT NULL COMMENT 'e.g. Vendor, Purchaser, P&V, etc.',

  -- Financial summary for this quotation
  legalFees DECIMAL(15,2) DEFAULT 0.00,
  disbursement DECIMAL(15,2) DEFAULT 0.00,
  reimbursement DECIMAL(15,2) DEFAULT 0.00,
  sst DECIMAL(15,2) DEFAULT 0.00,
  totalQuotation DECIMAL(15,2) DEFAULT 0.00,

  -- Status
  status ENUM('Draft', 'Sent', 'Accepted', 'Rejected', 'Expired') DEFAULT 'Draft',
  validUntil DATE DEFAULT NULL,

  -- Remarks
  remarks TEXT,

  -- Audit
  companyId INT NOT NULL,
  createdBy INT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt DATETIME DEFAULT NULL,

  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_fileId (fileId),
  INDEX idx_quotationNumber (quotationNumber),
  INDEX idx_companyId (companyId),
  INDEX idx_status (status)
);

-- Add quotationId to quotation_items table
ALTER TABLE quotation_items
ADD COLUMN quotationId INT NULL AFTER fileId,
ADD INDEX idx_quotationId (quotationId),
ADD FOREIGN KEY (quotationId) REFERENCES quotations(id) ON DELETE CASCADE;

-- Note: Existing quotation_items without quotationId will need migration
-- They should be linked to a default quotation created for their file
