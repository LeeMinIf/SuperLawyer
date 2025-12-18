-- ============================================
-- COPY STAGE_MASTERS TO ASIAH & HISAM (companyId = 2)
-- This duplicates all Rubix stages (companyId = 1) for Asiah & Hisam
-- ============================================

USE super_lawyer;

-- Copy all stage_masters from companyId = 1 to companyId = 2
INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, fileType, sequenceOrder, createdAt, updatedAt)
SELECT
    2 AS companyId,                -- Change to Asiah & Hisam
    stageCode,                     -- Keep same
    stageName,                     -- Keep same
    stageDescription,              -- Keep same
    category,                      -- Keep same
    fileType,                      -- Keep same
    sequenceOrder,                 -- Keep same
    NOW() AS createdAt,            -- New timestamp
    NOW() AS updatedAt             -- New timestamp
FROM stage_masters
WHERE companyId = 1;               -- Source: Rubix stages

-- Verify the copy
SELECT
    companyId,
    COUNT(*) AS total_stages,
    category
FROM stage_masters
GROUP BY companyId, category
ORDER BY companyId, category;

-- Show total count per company
SELECT
    companyId,
    CASE
        WHEN companyId = 1 THEN 'Rubix'
        WHEN companyId = 2 THEN 'Asiah & Hisam'
        ELSE 'Unknown'
    END AS company_name,
    COUNT(*) AS total_stages
FROM stage_masters
GROUP BY companyId
ORDER BY companyId;
