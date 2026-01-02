-- Create activity_logs table for tracking user activities
-- This table is used by the Activity Logs feature in Front Desk module

CREATE TABLE IF NOT EXISTS activity_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  companyId INT NOT NULL,
  action VARCHAR(50) NOT NULL COMMENT 'create, update, delete, view, import, export, login, logout',
  module VARCHAR(100) NOT NULL COMMENT 'Front Desk, Files, Clients, etc.',
  description TEXT NOT NULL,
  ipAddress VARCHAR(45) NULL COMMENT 'IPv4 or IPv6 address',
  userAgent TEXT NULL COMMENT 'Browser user agent string',
  metadata JSON NULL COMMENT 'Additional data in JSON format',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  -- Foreign keys
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  -- Indexes for performance
  INDEX idx_userId (userId),
  INDEX idx_companyId (companyId),
  INDEX idx_action (action),
  INDEX idx_module (module),
  INDEX idx_createdAt (createdAt),
  INDEX idx_company_created (companyId, createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add comment to table
ALTER TABLE activity_logs COMMENT = 'Tracks all user activities across the system for audit trail';
