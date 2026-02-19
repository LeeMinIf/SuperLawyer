-- =====================================================
-- Migration: Add Account Types & Account Items Tables
-- Description: For Manage Bill Listing feature (FULL VERSION)
-- Date: 2026-02-19
-- =====================================================

-- Account Types (Client, Disbursement, Office Advance, Fixed Deposit, Other)
CREATE TABLE IF NOT EXISTS account_types (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(10) NOT NULL COMMENT 'e.g., 006 for Disbursement',
  name VARCHAR(100) NOT NULL,
  description TEXT,
  color VARCHAR(50) DEFAULT '#6B7280',
  companyId INT NOT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  sortOrder INT DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_company_account_type (companyId, name),
  UNIQUE KEY unique_company_type_code (companyId, code),
  INDEX idx_companyId (companyId),
  INDEX idx_isActive (isActive)
);

-- Account Items (Stamp Duty, Land Search, etc.) - FULL VERSION
CREATE TABLE IF NOT EXISTS account_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  accountTypeId INT NOT NULL,

  -- Bill Item Type (Radio buttons)
  billItemType ENUM('Professional Fee', 'Reimbursement', 'Disbursement', 'Non-bill item + Disb') DEFAULT 'Disbursement',

  -- Basic Info
  itemCode VARCHAR(50) NOT NULL COMMENT 'e.g., D1001',
  name VARCHAR(255) NOT NULL,
  description TEXT,

  -- Pricing
  defaultPrice DECIMAL(15,2) DEFAULT 0.00,
  defaultUnit DECIMAL(10,2) DEFAULT 1.00,
  measurement ENUM('Unit', 'Page', 'Hour', 'Day', 'Percentage', 'Lot') DEFAULT 'Unit',

  -- Tax Settings
  sstSetting ENUM('No Tax (0%)', 'Standard Rate (6%)', 'Service Tax (6%)', 'Custom') DEFAULT 'No Tax (0%)',
  taxRate DECIMAL(5,2) DEFAULT 0.00,
  isTaxExempt BOOLEAN DEFAULT FALSE,
  originalTaxRate DECIMAL(5,2) DEFAULT 0.00 COMMENT 'For tax exemption reference',
  taxExemptionDetails TEXT,

  -- GST Settings (legacy/optional)
  supplyTaxCode VARCHAR(20) DEFAULT 'OS',
  supplyTaxRate DECIMAL(5,2) DEFAULT 0.00,
  purchaseTaxCode VARCHAR(20) DEFAULT 'OP',
  purchaseTaxRate DECIMAL(5,2) DEFAULT 0.00,

  -- Classification
  state ENUM('Common', 'Selangor', 'Kuala Lumpur', 'Johor', 'Penang', 'Sabah', 'Sarawak', 'Other') DEFAULT 'Common',
  category ENUM('Conveyancing', 'Litigation', 'Corporate', 'General', 'Banking', 'Other') DEFAULT 'Conveyancing',
  inheritFrom INT NULL COMMENT 'Inherit settings from another item',

  -- Formula
  hasFormula BOOLEAN DEFAULT FALSE,
  formulaCode VARCHAR(50) NULL,

  -- Voucher/Supplier Settings
  isNotApplicable BOOLEAN DEFAULT FALSE,
  voucherDefaultUnit DECIMAL(10,2) DEFAULT 0.00,
  voucherDefaultCost DECIMAL(15,2) DEFAULT 0.00,
  defaultPayTo VARCHAR(255) NULL,

  -- Service Origin
  serviceOrigin VARCHAR(50) DEFAULT 'MYS - Malaysia',

  -- Priority & Sorting
  priority INT DEFAULT 1,
  sortOrder INT DEFAULT 0,

  -- Audit
  isActive BOOLEAN DEFAULT TRUE,
  companyId INT NOT NULL,
  createdBy INT NULL,
  updatedBy INT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Remark
  remark TEXT,

  FOREIGN KEY (accountTypeId) REFERENCES account_types(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (inheritFrom) REFERENCES account_items(id) ON DELETE SET NULL,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (updatedBy) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE KEY unique_type_itemcode (accountTypeId, itemCode),
  INDEX idx_accountTypeId (accountTypeId),
  INDEX idx_companyId (companyId),
  INDEX idx_isActive (isActive),
  INDEX idx_category (category),
  INDEX idx_state (state)
);

-- =====================================================
-- Default Seed Data for Company ID 1 (Rubix)
-- =====================================================

-- Insert Account Types with Codes
INSERT INTO account_types (code, name, description, color, companyId, sortOrder) VALUES
('001', 'Client', 'Client account transactions', '#3B82F6', 1, 1),
('002', 'Professional Fee', 'Professional fees and legal charges', '#8B5CF6', 1, 2),
('003', 'Reimbursement', 'Reimbursement items', '#EC4899', 1, 3),
('006', 'Disbursement', 'Disbursement charges to client', '#10B981', 1, 4),
('007', 'Office Advance', 'Office advance payments', '#F59E0B', 1, 5),
('008', 'Fixed Deposit', 'Fixed deposit transactions', '#6366F1', 1, 6),
('009', 'Other', 'Other miscellaneous items', '#6B7280', 1, 7);

-- Insert Account Items for Disbursement (with full details)
INSERT INTO account_items (
  accountTypeId, billItemType, itemCode, name, description,
  defaultPrice, defaultUnit, measurement, sstSetting, taxRate,
  state, category, priority, companyId, sortOrder
) VALUES
-- Disbursement Items
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1001', 'Stamp Duty (MOT)', 'Memorandum of Transfer stamp duty', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 1),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1002', 'Stamp Duty (Loan)', 'Loan agreement stamp duty', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Banking', 1, 1, 2),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1003', 'Land Search', 'Land office search fee', 120.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 3),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1004', 'Bankruptcy Search', 'Bankruptcy search fee', 8.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 4),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1005', 'Company Search (SSM)', 'SSM company search', 30.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Corporate', 1, 1, 5),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1006', 'Registration Fee', 'Land office registration fee', 100.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 6),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1007', 'Consent Fee', 'State authority consent fee', 300.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 7),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1008', 'RPGT Filing', 'Real Property Gains Tax filing', 50.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 8),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1009', 'Caveat Fee', 'Caveat lodgement fee', 100.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 9),
((SELECT id FROM account_types WHERE code = '006' AND companyId = 1), 'Disbursement', 'D1010', 'Adjudication Fee', 'Stamp duty adjudication fee', 10.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 10);

-- Insert Account Items for Office Advance
INSERT INTO account_items (
  accountTypeId, billItemType, itemCode, name, description,
  defaultPrice, defaultUnit, measurement, sstSetting, taxRate,
  state, category, priority, companyId, sortOrder
) VALUES
((SELECT id FROM account_types WHERE code = '007' AND companyId = 1), 'Disbursement', 'OA1001', 'Postage', 'Posting and courier charges', 10.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 1),
((SELECT id FROM account_types WHERE code = '007' AND companyId = 1), 'Disbursement', 'OA1002', 'Transport', 'Transport and mileage', 50.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 2),
((SELECT id FROM account_types WHERE code = '007' AND companyId = 1), 'Disbursement', 'OA1003', 'Photocopy', 'Photocopying charges', 0.50, 1.00, 'Page', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 3),
((SELECT id FROM account_types WHERE code = '007' AND companyId = 1), 'Disbursement', 'OA1004', 'Filing Fee', 'Court filing fee', 100.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Litigation', 1, 1, 4),
((SELECT id FROM account_types WHERE code = '007' AND companyId = 1), 'Disbursement', 'OA1005', 'Attestation Fee', 'Document attestation', 20.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 5),
((SELECT id FROM account_types WHERE code = '007' AND companyId = 1), 'Disbursement', 'OA1006', 'Telephone/Fax', 'Communication charges', 5.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 6);

-- Insert Account Items for Professional Fee
INSERT INTO account_items (
  accountTypeId, billItemType, itemCode, name, description,
  defaultPrice, defaultUnit, measurement, sstSetting, taxRate,
  state, category, priority, companyId, sortOrder
) VALUES
((SELECT id FROM account_types WHERE code = '002' AND companyId = 1), 'Professional Fee', 'PF1001', 'Legal Fees (SPA)', 'Legal fees for Sale & Purchase Agreement', 0.00, 1.00, 'Unit', 'Service Tax (6%)', 6.00, 'Common', 'Conveyancing', 1, 1, 1),
((SELECT id FROM account_types WHERE code = '002' AND companyId = 1), 'Professional Fee', 'PF1002', 'Legal Fees (Loan)', 'Legal fees for Loan documentation', 0.00, 1.00, 'Unit', 'Service Tax (6%)', 6.00, 'Common', 'Banking', 1, 1, 2),
((SELECT id FROM account_types WHERE code = '002' AND companyId = 1), 'Professional Fee', 'PF1003', 'Legal Fees (Litigation)', 'Legal fees for court matters', 0.00, 1.00, 'Hour', 'Service Tax (6%)', 6.00, 'Common', 'Litigation', 1, 1, 3),
((SELECT id FROM account_types WHERE code = '002' AND companyId = 1), 'Professional Fee', 'PF1004', 'Consultation Fee', 'Legal consultation charges', 200.00, 1.00, 'Hour', 'Service Tax (6%)', 6.00, 'Common', 'General', 1, 1, 4),
((SELECT id FROM account_types WHERE code = '002' AND companyId = 1), 'Professional Fee', 'PF1005', 'Attendance Fee', 'Court/meeting attendance', 500.00, 1.00, 'Day', 'Service Tax (6%)', 6.00, 'Common', 'Litigation', 1, 1, 5);

-- Insert Account Items for Client
INSERT INTO account_items (
  accountTypeId, billItemType, itemCode, name, description,
  defaultPrice, defaultUnit, measurement, sstSetting, taxRate,
  state, category, priority, companyId, sortOrder
) VALUES
((SELECT id FROM account_types WHERE code = '001' AND companyId = 1), 'Reimbursement', 'CL1001', 'Client Deposit', 'Initial deposit from client', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 1),
((SELECT id FROM account_types WHERE code = '001' AND companyId = 1), 'Reimbursement', 'CL1002', 'Stakeholder Sum', 'Stakeholder holding amount', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 2),
((SELECT id FROM account_types WHERE code = '001' AND companyId = 1), 'Reimbursement', 'CL1003', 'Balance Purchase Price', 'Balance of purchase price', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'Conveyancing', 1, 1, 3);

-- Insert Account Items for Fixed Deposit
INSERT INTO account_items (
  accountTypeId, billItemType, itemCode, name, description,
  defaultPrice, defaultUnit, measurement, sstSetting, taxRate,
  state, category, priority, companyId, sortOrder
) VALUES
((SELECT id FROM account_types WHERE code = '008' AND companyId = 1), 'Reimbursement', 'FD1001', 'FD Placement', 'Fixed deposit placement', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 1),
((SELECT id FROM account_types WHERE code = '008' AND companyId = 1), 'Reimbursement', 'FD1002', 'FD Withdrawal', 'Fixed deposit withdrawal', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 2),
((SELECT id FROM account_types WHERE code = '008' AND companyId = 1), 'Reimbursement', 'FD1003', 'FD Interest', 'Fixed deposit interest earned', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 3);

-- Insert Account Items for Other
INSERT INTO account_items (
  accountTypeId, billItemType, itemCode, name, description,
  defaultPrice, defaultUnit, measurement, sstSetting, taxRate,
  state, category, priority, companyId, sortOrder
) VALUES
((SELECT id FROM account_types WHERE code = '009' AND companyId = 1), 'Non-bill item + Disb', 'OT1001', 'Miscellaneous', 'Other miscellaneous charges', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 1),
((SELECT id FROM account_types WHERE code = '009' AND companyId = 1), 'Non-bill item + Disb', 'OT1002', 'Penalty/Late Fee', 'Penalty or late payment fee', 0.00, 1.00, 'Unit', 'No Tax (0%)', 0.00, 'Common', 'General', 1, 1, 2);
