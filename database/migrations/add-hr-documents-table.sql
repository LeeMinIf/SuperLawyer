-- Migration: Add hr_documents table
-- Date: 2026-01-05
-- Purpose: Support HR document management functionality

CREATE TABLE IF NOT EXISTS hr_documents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL COMMENT 'Reference to employees table',
  documentType VARCHAR(100) NOT NULL COMMENT 'Contract, IC, Cert, Payslip, etc',
  documentName VARCHAR(255) NOT NULL,
  description TEXT,
  filePath VARCHAR(500) NOT NULL COMMENT 'Path to file in storage (S3 or local)',
  fileSize BIGINT COMMENT 'File size in bytes',
  mimeType VARCHAR(100) COMMENT 'File MIME type (application/pdf, image/jpeg, etc)',
  uploadedBy INT COMMENT 'User ID who uploaded',
  companyId INT NOT NULL COMMENT 'Multi-tenant isolation',
  expiryDate DATE COMMENT 'For documents with expiry (permits, licenses)',
  isConfidential BOOLEAN DEFAULT FALSE COMMENT 'Mark sensitive documents',
  version INT DEFAULT 1 COMMENT 'Document version number',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (uploadedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  INDEX idx_employeeId (employeeId),
  INDEX idx_companyId (companyId),
  INDEX idx_documentType (documentType),
  INDEX idx_uploadedBy (uploadedBy),
  INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed sample documents
INSERT INTO hr_documents (employeeId, documentType, documentName, description, filePath, fileSize, mimeType, uploadedBy, companyId, isConfidential) VALUES
-- Anna HR Manager documents
(1, 'Employment Contract', 'Anna_Contract_2023.pdf', 'Employment contract signed 2023', '/documents/hr/anna_contract.pdf', 524288, 'application/pdf', 1, 1, TRUE),
(1, 'IC Copy', 'Anna_IC.pdf', 'National ID card photocopy', '/documents/hr/anna_ic.pdf', 102400, 'application/pdf', 1, 1, FALSE),
(1, 'Academic Certificate', 'Anna_Degree.pdf', 'Bachelor in Human Resources Management', '/documents/hr/anna_degree.pdf', 315000, 'application/pdf', 1, 1, FALSE),

-- Sarah Marketing Manager documents
(2, 'Employment Contract', 'Sarah_Contract_2023.pdf', 'Employment contract', '/documents/hr/sarah_contract.pdf', 550000, 'application/pdf', 1, 1, TRUE),
(2, 'IC Copy', 'Sarah_IC.pdf', 'National ID card', '/documents/hr/sarah_ic.pdf', 98000, 'application/pdf', 1, 1, FALSE),
(2, 'Training Certificate', 'Sarah_Marketing_Cert.pdf', 'Digital Marketing Certification', '/documents/hr/sarah_cert.pdf', 220000, 'application/pdf', 1, 1, FALSE),

-- George Accounts Manager documents
(3, 'Employment Contract', 'George_Contract_2023.pdf', 'Employment contract', '/documents/hr/george_contract.pdf', 530000, 'application/pdf', 1, 1, TRUE),
(3, 'Professional Certificate', 'George_ACCA.pdf', 'ACCA Professional Accountant', '/documents/hr/george_acca.pdf', 450000, 'application/pdf', 1, 1, FALSE),
(3, 'IC Copy', 'George_IC.pdf', 'National ID card', '/documents/hr/george_ic.pdf', 105000, 'application/pdf', 1, 1, FALSE),

-- Alice Conveyancing Manager documents
(4, 'Employment Contract', 'Alice_Contract_2023.pdf', 'Employment contract', '/documents/hr/alice_contract.pdf', 510000, 'application/pdf', 1, 1, TRUE),
(4, 'IC Copy', 'Alice_IC.pdf', 'National ID card', '/documents/hr/alice_ic.pdf', 99000, 'application/pdf', 1, 1, FALSE),
(4, 'Law Degree', 'Alice_LLB.pdf', 'Bachelor of Laws', '/documents/hr/alice_degree.pdf', 380000, 'application/pdf', 1, 1, FALSE),

-- Michael Litigation Manager documents
(5, 'Employment Contract', 'Michael_Contract_2023.pdf', 'Employment contract', '/documents/hr/michael_contract.pdf', 545000, 'application/pdf', 1, 1, TRUE),
(5, 'Bar Council Certificate', 'Michael_Bar.pdf', 'Malaysian Bar Certificate', '/documents/hr/michael_bar.pdf', 420000, 'application/pdf', 1, 1, FALSE),
(5, 'IC Copy', 'Michael_IC.pdf', 'National ID card', '/documents/hr/michael_ic.pdf', 101000, 'application/pdf', 1, 1, FALSE);

SELECT 'hr_documents table created and seeded successfully!' AS Status;
