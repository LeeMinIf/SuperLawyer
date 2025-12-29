-- ============================================
-- QUICK FIX: Add picId to files table
-- Run this in phpMyAdmin SQL tab
-- ============================================

USE super_lawyer;

-- Add picId column if it doesn't exist
ALTER TABLE files
ADD COLUMN IF NOT EXISTS picId INT NULL COMMENT 'Foreign key to users table (PIC)' AFTER pic;

-- Add foreign key constraint
ALTER TABLE files
ADD CONSTRAINT fk_files_pic
FOREIGN KEY (picId) REFERENCES users(id) ON DELETE SET NULL;

-- Add index for performance
CREATE INDEX idx_picId ON files(picId);

-- Migrate existing data (match pic names to user names where role = 'PIC' or 'Manager')
UPDATE files f
LEFT JOIN users u ON f.pic = u.name AND u.role IN ('PIC', 'Manager')
SET f.picId = u.id
WHERE f.pic IS NOT NULL AND f.pic != '';

-- Show results
SELECT
  'Migration Complete!' as Status,
  COUNT(*) as total_files,
  SUM(CASE WHEN pic IS NOT NULL AND pic != '' THEN 1 ELSE 0 END) as files_with_pic_name,
  SUM(CASE WHEN picId IS NOT NULL THEN 1 ELSE 0 END) as files_with_picId_linked,
  SUM(CASE WHEN pic IS NOT NULL AND pic != '' AND picId IS NULL THEN 1 ELSE 0 END) as orphaned_pics
FROM files;

-- If you see orphaned_pics > 0, run this to see which PICs don't match:
-- SELECT DISTINCT f.pic as 'Orphaned PIC Names'
-- FROM files f
-- LEFT JOIN users u ON f.pic = u.name AND u.role IN ('PIC', 'Manager')
-- WHERE f.pic IS NOT NULL AND f.pic != '' AND u.id IS NULL;
