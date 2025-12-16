-- ============================================
-- COPY STAGE MASTERS TO ASIAH & HISAM
-- This copies all stage_masters from Rubix (companyId = 1)
-- to Asiah & Hisam (companyId = 2)
-- ============================================

-- Copy all stage masters from companyId = 1 to companyId = 2
INSERT INTO stage_masters (
  companyId,
  stageCode,
  stageName,
  stageDescription,
  category,
  fileType,
  sequenceOrder,
  createdAt,
  updatedAt
)
SELECT
  2 AS companyId,  -- Change to companyId = 2 (Asiah & Hisam)
  stageCode,
  stageName,
  stageDescription,
  category,
  fileType,
  sequenceOrder,
  NOW() AS createdAt,
  NOW() AS updatedAt
FROM stage_masters
WHERE companyId = 1;

-- Verification
SELECT '✅ Stage masters copied successfully!' AS Status;
SELECT CONCAT('Total stages for Asiah & Hisam: ', COUNT(*)) AS Info
FROM stage_masters
WHERE companyId = 2;

-- Show stages by category
SELECT '' AS '';
SELECT 'STAGES BY CATEGORY:' AS Section;
SELECT
  category,
  COUNT(*) AS stageCount,
  GROUP_CONCAT(DISTINCT fileType ORDER BY fileType) AS fileTypes
FROM stage_masters
WHERE companyId = 2
GROUP BY category
ORDER BY category;
