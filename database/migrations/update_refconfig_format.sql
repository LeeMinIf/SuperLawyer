-- ============================================
-- Update ref_number_config table structure and data
-- New format: {PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/
-- Example: AHS/SPA/1/1-26/
-- Front Desk will add manager initials at the end (e.g., IAM)
-- ============================================

-- Step 1: Add missing columns to ref_number_config table
-- Run these one by one, ignore errors if column already exists

ALTER TABLE ref_number_config ADD COLUMN format VARCHAR(255) DEFAULT '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/' AFTER prefix;
ALTER TABLE ref_number_config ADD COLUMN autoGenerate BOOLEAN DEFAULT TRUE AFTER format;
ALTER TABLE ref_number_config ADD COLUMN nextNumber INT DEFAULT 1 AFTER autoGenerate;
ALTER TABLE ref_number_config ADD COLUMN resetPeriod ENUM('YEARLY', 'MONTHLY', 'NEVER') DEFAULT 'YEARLY' AFTER nextNumber;
ALTER TABLE ref_number_config ADD COLUMN lastResetDate DATETIME NULL AFTER resetPeriod;

-- Step 2: Update existing records with new format and enable autoGenerate
UPDATE ref_number_config
SET
  format = '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/',
  autoGenerate = TRUE,
  nextNumber = COALESCE(currentSequence, 1)
WHERE companyId = 2;  -- Asiah & Hisam company

-- Step 3: Insert missing file types for companyId = 2
INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'SPA', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'SPA');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'LOAN', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'LOAN');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'POT&POC', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'POT&POC');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'POT', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'POT');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'POC', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'POC');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'Developer', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'Developer');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'Litigation', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'Litigation');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'DOC/DRR', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'DOC/DRR');

INSERT INTO ref_number_config (companyId, fileType, prefix, format, autoGenerate, nextNumber, currentYear, currentSequence, resetPeriod)
SELECT 2, 'AUCTION', 'AH', '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/', TRUE, 1, YEAR(NOW()), 1, 'YEARLY'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM ref_number_config WHERE companyId = 2 AND fileType = 'AUCTION');

-- Step 4: Verify the update
SELECT
  id,
  companyId,
  fileType,
  prefix,
  format AS formatTemplate,
  autoGenerate,
  nextNumber,
  resetPeriod
FROM ref_number_config
WHERE companyId = 2
ORDER BY fileType;

SELECT '✅ Migration complete! Columns added, format updated, autoGenerate enabled!' AS Status;
