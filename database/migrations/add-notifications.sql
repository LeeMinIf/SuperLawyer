-- ============================================
-- ADD NOTIFICATIONS SYSTEM
-- Migration to add notifications table
-- ============================================

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL COMMENT 'User who receives this notification',
  type VARCHAR(50) NOT NULL COMMENT 'new_assignment, client_deleted, file_deleted, etc.',
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  relatedEntityType VARCHAR(50) COMMENT 'file, client, etc.',
  relatedEntityId INT COMMENT 'ID of related entity',
  isRead BOOLEAN DEFAULT FALSE,
  readAt DATETIME NULL,
  createdBy INT COMMENT 'User who triggered this notification',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  INDEX idx_userId (userId),
  INDEX idx_isRead (isRead),
  INDEX idx_createdAt (createdAt),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT '✅ Notifications table created successfully!' AS Status;
