-- Migration: Add picId foreign key to files table
-- This adds a proper relationship between files and users table
-- The existing 'pic' VARCHAR field is kept for backward compatibility

USE super_lawyer;

-- Step 1: Check if column exists, add if not
SET @col_exists = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'super_lawyer'
    AND TABLE_NAME = 'files'
    AND COLUMN_NAME = 'picId'
);

-- Add picId column if it doesn't exist
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE files ADD COLUMN picId INT NULL COMMENT ''Foreign key to users table (PIC)'' AFTER pic',
    'SELECT ''Column picId already exists'' AS Info'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 2: Add foreign key constraint if it doesn't exist
SET @fk_exists = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
    WHERE TABLE_SCHEMA = 'super_lawyer'
    AND TABLE_NAME = 'files'
    AND CONSTRAINT_NAME = 'fk_files_pic'
);

SET @sql = IF(@fk_exists = 0,
    'ALTER TABLE files ADD CONSTRAINT fk_files_pic FOREIGN KEY (picId) REFERENCES users(id) ON DELETE SET NULL',
    'SELECT ''Foreign key fk_files_pic already exists'' AS Info'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 3: Add index if it doesn't exist
SET @idx_exists = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = 'super_lawyer'
    AND TABLE_NAME = 'files'
    AND INDEX_NAME = 'idx_picId'
);

SET @sql = IF(@idx_exists = 0,
    'ALTER TABLE files ADD INDEX idx_picId (picId)',
    'SELECT ''Index idx_picId already exists'' AS Info'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 4: Migrate existing data (match pic names to user names)
-- This will populate picId based on existing pic VARCHAR values
UPDATE files f
LEFT JOIN users u ON f.pic = u.name AND u.role IN ('PIC', 'Manager')
SET f.picId = u.id
WHERE f.pic IS NOT NULL AND f.pic != '';

-- Step 5: Show migration results
SELECT
  'Migration Summary' as info,
  COUNT(*) as total_files,
  SUM(CASE WHEN pic IS NOT NULL AND pic != '' THEN 1 ELSE 0 END) as files_with_pic_name,
  SUM(CASE WHEN picId IS NOT NULL THEN 1 ELSE 0 END) as files_with_picId,
  SUM(CASE WHEN pic IS NOT NULL AND pic != '' AND picId IS NULL THEN 1 ELSE 0 END) as orphaned_pics
FROM files;

-- Notes:
-- 1. The 'pic' VARCHAR field is kept for backward compatibility
-- 2. New code should use 'picId' for assignments
-- 3. Display can use COALESCE(u.name, f.pic) to show PIC name
-- 4. Orphaned PICs are entries where pic name doesn't match any user
