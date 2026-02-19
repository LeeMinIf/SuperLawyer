-- ============================================
-- COURT DATES TABLE
-- For Litigation Module - Court & Deadline Management
-- Created: 2026-02-16
-- ============================================

-- Court Dates table
CREATE TABLE IF NOT EXISTS court_dates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileId INT NOT NULL COMMENT 'Reference to litigation file',
  caseNumber VARCHAR(255) COMMENT 'Court case number (e.g., WA-22NCvC-123-2024)',
  courtName VARCHAR(255) NOT NULL COMMENT 'Name of the court (e.g., Mahkamah Tinggi Shah Alam)',
  courtType VARCHAR(100) COMMENT 'Civil, Syariah, Industrial Court, etc.',

  -- Date Information
  dateType VARCHAR(100) NOT NULL COMMENT 'Mention, Trial, Hearing, Filing Deadline, Limitation Period, Case Management, Mediation',
  scheduledDate DATE NOT NULL,
  scheduledTime TIME COMMENT 'Time of the court hearing',
  endDate DATE COMMENT 'For multi-day trials',

  -- Status & Priority
  status VARCHAR(50) DEFAULT 'Upcoming' COMMENT 'Upcoming, Completed, Postponed, Cancelled, Adjourned',
  priority VARCHAR(50) DEFAULT 'Normal' COMMENT 'High, Normal, Low',

  -- Details
  description TEXT COMMENT 'What the hearing/deadline is about',
  venue VARCHAR(255) COMMENT 'Court room number or specific location',
  judgeName VARCHAR(255) COMMENT 'Name of the presiding judge',
  opposingCounsel VARCHAR(255) COMMENT 'Opposing lawyer name',
  opposingParty VARCHAR(255) COMMENT 'Opposing party name',

  -- Reminder Settings
  reminderDays INT DEFAULT 7 COMMENT 'Days before to send reminder',
  reminderSent BOOLEAN DEFAULT FALSE COMMENT 'Whether reminder was sent',
  reminderSentAt DATETIME COMMENT 'When reminder was sent',

  -- Outcome (for completed dates)
  outcome TEXT COMMENT 'Result of the hearing',
  nextActionRequired TEXT COMMENT 'What needs to be done after this date',
  nextCourtDateId INT COMMENT 'Link to next court date if adjourned',

  -- Assignment
  picId INT COMMENT 'Primary PIC responsible for this court date',
  attendees TEXT COMMENT 'JSON array of user IDs who will attend',

  -- Documents
  documentPaths TEXT COMMENT 'JSON array of document file paths related to this court date',

  -- Audit fields
  companyId INT NOT NULL,
  createdBy INT COMMENT 'User who created this record',
  updatedBy INT COMMENT 'User who last updated this record',
  deletedAt DATETIME NULL COMMENT 'Soft delete timestamp',
  deletedBy INT NULL COMMENT 'User who deleted this record',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Foreign Keys
  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (picId) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (updatedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (nextCourtDateId) REFERENCES court_dates(id) ON DELETE SET NULL,

  -- Indexes for performance
  INDEX idx_fileId (fileId),
  INDEX idx_companyId (companyId),
  INDEX idx_scheduledDate (scheduledDate),
  INDEX idx_dateType (dateType),
  INDEX idx_status (status),
  INDEX idx_picId (picId),
  INDEX idx_deletedAt (deletedAt),
  INDEX idx_company_date (companyId, scheduledDate),
  INDEX idx_company_status_date (companyId, status, scheduledDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Court Deadline Reminders table (for tracking reminder history)
CREATE TABLE IF NOT EXISTS court_date_reminders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  courtDateId INT NOT NULL,
  userId INT NOT NULL COMMENT 'User who received the reminder',
  reminderType VARCHAR(50) NOT NULL COMMENT 'email, in_app, sms',
  daysBefore INT NOT NULL COMMENT 'Days before the court date when reminder was sent',
  sentAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledgedAt DATETIME,
  companyId INT NOT NULL,

  FOREIGN KEY (courtDateId) REFERENCES court_dates(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  INDEX idx_courtDateId (courtDateId),
  INDEX idx_userId (userId),
  INDEX idx_sentAt (sentAt),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SAMPLE DATA TYPES FOR REFERENCE
-- ============================================
-- dateType options:
--   - Mention (Sebutan)
--   - Trial (Perbicaraan)
--   - Hearing (Pendengaran)
--   - Case Management
--   - Mediation (Pengantaraan)
--   - Filing Deadline
--   - Limitation Period
--   - Submission Deadline
--   - Appeal Deadline

-- courtType options:
--   - Civil (Mahkamah Sivil)
--   - Syariah (Mahkamah Syariah)
--   - Industrial Court (Mahkamah Perusahaan)
--   - High Court (Mahkamah Tinggi)
--   - Magistrate Court (Mahkamah Majistret)
--   - Sessions Court (Mahkamah Sesyen)
--   - Court of Appeal (Mahkamah Rayuan)
--   - Federal Court (Mahkamah Persekutuan)

SELECT 'Court dates tables created successfully!' AS Status;
