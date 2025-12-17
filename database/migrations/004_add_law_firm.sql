Option 3: Quick SQL Commands
If you have access to MySQL CLI, run these commands directly:
USE super_lawyer;

-- Add lawFirmId column
ALTER TABLE files
ADD COLUMN lawFirmId INT NULL COMMENT 'Reference to law firm handling this file'
AFTER companyId;

-- Add branchId column
ALTER TABLE files
ADD COLUMN branchId INT NULL COMMENT 'Reference to branch handling this file'
AFTER lawFirmId;

-- Add foreign key constraints
ALTER TABLE files
ADD CONSTRAINT fk_files_lawFirm
FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE SET NULL;

ALTER TABLE files
ADD CONSTRAINT fk_files_branch
FOREIGN KEY (branchId) REFERENCES branches(id) ON DELETE SET NULL;

-- Add indexes
CREATE INDEX idx_files_lawFirmId ON files(lawFirmId);
CREATE INDEX idx_files_branchId ON files(branchId);