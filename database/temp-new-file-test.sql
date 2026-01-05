-- Create a test file for PIC Convey approval workflow testing
-- Date: 2024-12-30

USE super_lawyer;

-- Insert a new SPA file
INSERT INTO files (
  refNumber,
  fileType,
  fileStatus,
  clientId,
  picId,
  submittedToPIC,
  dof,
  companyId,
  createdAt
) VALUES (
  'SPA-TEST-2024-001',
  'SPA',
  'Active',
  1, -- Ahmad bin Abdullah
  11, -- Hadi Convey PIC (user id)
  FALSE, -- Not yet submitted to PIC (Front Desk needs to submit first)
  '2024-12-30',
  1, -- Company ID
  NOW()
);

-- Get the file ID
SET @fileId = LAST_INSERT_ID();

-- Note: No stages created yet because file has not been submitted to PIC
-- Front Desk needs to submit the file first, then PIC can start Stage 1

-- Verify the data
SELECT
  f.id AS fileId,
  f.refNumber,
  f.fileType,
  u.name AS picName,
  f.submittedToPIC,
  c.name AS clientName,
  fs.id AS fileStageId,
  sm.stageName,
  fs.status AS stageStatus
FROM files f
JOIN clients c ON f.clientId = c.id
LEFT JOIN users u ON f.picId = u.id
LEFT JOIN file_stages fs ON f.id = fs.fileId
LEFT JOIN stage_masters sm ON fs.stageId = sm.id
WHERE f.refNumber = 'SPA-TEST-2024-001';

SELECT 'Test file created successfully! File is NOT submitted yet - Front Desk needs to submit to PIC first.' AS Status;
