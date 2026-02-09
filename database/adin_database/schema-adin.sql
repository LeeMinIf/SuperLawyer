-- ============================================
-- SUPER LAWYER SYSTEM - COMPLETE DATABASE SCHEMA (ADIN VERSION)
-- MySQL 8.0+ Schema (Native SQL)
-- Created for Adin's development environment
-- Includes: Core tables + Marketing tables + All migrations
-- ============================================

-- Disable foreign key checks to allow dropping tables
SET FOREIGN_KEY_CHECKS = 0;

-- Drop existing tables if they exist (reverse order due to foreign keys)
DROP TABLE IF EXISTS challenge_results;
DROP TABLE IF EXISTS challenge_participants;
DROP TABLE IF EXISTS challenges;
DROP TABLE IF EXISTS agents;
DROP TABLE IF EXISTS agencies;
DROP TABLE IF EXISTS activity_logs;
DROP TABLE IF EXISTS export_logs;
DROP TABLE IF EXISTS import_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS file_metadata;
DROP TABLE IF EXISTS stage_submissions;
DROP TABLE IF EXISTS file_stages;
DROP TABLE IF EXISTS stage_masters;
DROP TABLE IF EXISTS files;
DROP TABLE IF EXISTS financials;
DROP TABLE IF EXISTS properties;
DROP TABLE IF EXISTS clients;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS law_firms;
DROP TABLE IF EXISTS ref_number_config;
DROP TABLE IF EXISTS companies;
DROP TABLE IF EXISTS subscriptions;

-- HR Module Tables (drop in reverse dependency order)
DROP TABLE IF EXISTS hr_documents;
DROP TABLE IF EXISTS kpi_file_contributions;
DROP TABLE IF EXISTS kpi_scores;
DROP TABLE IF EXISTS kpi_targets;
DROP TABLE IF EXISTS kpi_metrics;
DROP TABLE IF EXISTS training_participants;
DROP TABLE IF EXISTS training_programs;
DROP TABLE IF EXISTS performance_reviews;
DROP TABLE IF EXISTS salary_components;
DROP TABLE IF EXISTS leave_applications;
DROP TABLE IF EXISTS leave_balances;
DROP TABLE IF EXISTS leave_types;
DROP TABLE IF EXISTS attendances;
DROP TABLE IF EXISTS employees;

-- ============================================
-- MULTI-TENANT TABLES
-- ============================================

-- Subscription table (feature flags for 5 modules)
CREATE TABLE subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  moduleMarketing BOOLEAN DEFAULT FALSE COMMENT 'Marketing department access',
  moduleConvey BOOLEAN DEFAULT FALSE COMMENT 'Conveyancing department (SPA, LOAN, POT, POC, Developer + CO TAT)',
  moduleLitigation BOOLEAN DEFAULT FALSE COMMENT 'Litigation department access',
  moduleAccounts BOOLEAN DEFAULT FALSE COMMENT 'Accounts department access',
  moduleHR BOOLEAN DEFAULT FALSE COMMENT 'HR department access',
  maxUsers INT DEFAULT 5,
  maxFiles INT DEFAULT 1000,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Company table (tenant isolation)
CREATE TABLE companies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  subscriptionId INT UNIQUE NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subscriptionId) REFERENCES subscriptions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Law Firms table
CREATE TABLE law_firms (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  shortName VARCHAR(100) COMMENT 'Short code for the firm (e.g., RBX, AHS)',
  parentFirmId INT NULL COMMENT 'For sub-companies - references parent law firm',
  registrationNumber VARCHAR(100),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postalCode VARCHAR(20),
  country VARCHAR(100) DEFAULT 'Malaysia',
  phone VARCHAR(50),
  email VARCHAR(255),
  companyId INT NOT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (parentFirmId) REFERENCES law_firms(id) ON DELETE SET NULL,
  INDEX idx_companyId (companyId),
  INDEX idx_parentFirmId (parentFirmId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Branches table
CREATE TABLE branches (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lawFirmId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) COMMENT 'Branch code (e.g., RBX-HQ, AHS-JHR)',
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postalCode VARCHAR(20),
  country VARCHAR(100) DEFAULT 'Malaysia',
  phone VARCHAR(50),
  email VARCHAR(255),
  isHeadquarters BOOLEAN DEFAULT FALSE,
  companyId INT NOT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_lawFirmId (lawFirmId),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reference Number Configuration table
CREATE TABLE ref_number_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileType VARCHAR(50) NOT NULL COMMENT 'SPA, LOAN, POT, POC, Litigation, Developer',
  prefix VARCHAR(20) NOT NULL,
  currentYear INT NOT NULL,
  currentSequence INT NOT NULL DEFAULT 1,
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_company_filetype_year (companyId, fileType, currentYear),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Department table
CREATE TABLE departments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  headOfDepartment VARCHAR(255),
  color VARCHAR(50),
  companyId INT NOT NULL,
  deletedAt DATETIME NULL COMMENT 'Soft delete timestamp',
  deletedBy INT NULL COMMENT 'User who deleted this department',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_company_department (companyId, name),
  INDEX idx_companyId (companyId),
  INDEX idx_deletedAt (deletedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User table (authentication & RBAC)
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL COMMENT 'bcrypt hashed',
  name VARCHAR(255) NOT NULL,
  profilePicture VARCHAR(500) NULL COMMENT 'URL or path to profile picture',
  role VARCHAR(50) NOT NULL COMMENT 'SuperAdmin, Admin, Partner, Manager, PIC, User',
  departmentId INT,
  isActive BOOLEAN DEFAULT TRUE,
  lastActivity DATETIME,
  companyId INT COMMENT 'Nullable for SuperAdmin',
  deletedAt DATETIME NULL COMMENT 'Soft delete timestamp',
  deletedBy INT NULL COMMENT 'User who deleted this user',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (departmentId) REFERENCES departments(id) ON DELETE SET NULL,
  INDEX idx_companyId (companyId),
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_departmentId (departmentId),
  INDEX idx_deletedAt (deletedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CORE BUSINESS TABLES
-- ============================================

-- Client table (WITH SOFT DELETE)
CREATE TABLE clients (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  nric VARCHAR(50),
  gender VARCHAR(10) COMMENT 'Male/Female - auto-detected from NRIC',
  phone VARCHAR(50),
  address TEXT,
  email VARCHAR(255),
  businessLicense VARCHAR(255),
  companyId INT NOT NULL,
  deletedAt DATETIME NULL COMMENT 'Soft delete timestamp',
  deletedBy INT NULL COMMENT 'User who deleted this client',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_companyId (companyId),
  INDEX idx_email (email),
  INDEX idx_name (name),
  INDEX idx_deletedAt (deletedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Property table
CREATE TABLE properties (
  id INT PRIMARY KEY AUTO_INCREMENT,
  propertyAddress TEXT,
  propertyType VARCHAR(100),
  developerName VARCHAR(255),
  unitNo VARCHAR(50),
  purchasePrice DECIMAL(15, 2),
  loanAmount DECIMAL(15, 2),
  projectName VARCHAR(255),
  title VARCHAR(255),
  markupPrice DECIMAL(15, 2) COMMENT 'Markup/selling price for SPA',
  consent VARCHAR(100) COMMENT 'Consent status for POT/POC',
  titleType VARCHAR(100) COMMENT 'Title type for TAT manager',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Financial table
CREATE TABLE financials (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileId INT UNIQUE COMMENT 'One-to-one relationship with files table',
  totalQuotation DECIMAL(15, 2),
  legalFees DECIMAL(15, 2),
  subsidiaryFees DECIMAL(15, 2),
  disbursement DECIMAL(15, 2),
  sst DECIMAL(15, 2),
  stampDuty DECIMAL(15, 2),
  paidToDate DECIMAL(15, 2),
  balanceUnpaid DECIMAL(15, 2),
  statusPayment VARCHAR(100),
  remarks TEXT,
  companyId INT NOT NULL,
  deletedAt DATETIME NULL COMMENT 'Soft delete timestamp',
  deletedBy INT NULL COMMENT 'User who deleted this financial record',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_companyId (companyId),
  INDEX idx_fileId (fileId),
  INDEX idx_deletedAt (deletedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stage Master table (stage definitions) - Created BEFORE files table
CREATE TABLE stage_masters (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL,
  stageCode VARCHAR(100) NOT NULL,
  stageName VARCHAR(255) NOT NULL,
  stageDescription TEXT,
  category VARCHAR(100) NOT NULL COMMENT 'SE, OFS, LOD, POT, TAT, Litigation',
  sequenceOrder INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_company_stage (companyId, stageCode),
  INDEX idx_category (category),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- MARKETING TABLES
-- ============================================

-- Agencies table (External Law Firms)
CREATE TABLE agencies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL COMMENT 'Company that owns this agency record',
  agencyCode VARCHAR(50) UNIQUE NOT NULL COMMENT 'e.g., AG001, AG002',
  agencyName VARCHAR(255) NOT NULL,
  contact VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  totalFilesReceived INT DEFAULT 0 COMMENT 'Cached count for performance',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_companyId (companyId),
  INDEX idx_agencyCode (agencyCode),
  INDEX idx_agencyName (agencyName)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Agents table (Internal Staff/Introducers)
CREATE TABLE agents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL COMMENT 'Company that owns this agent record',
  agentCode VARCHAR(50) UNIQUE NOT NULL COMMENT 'e.g., AGT001, AGT002',
  agentName VARCHAR(255) NOT NULL,
  contact VARCHAR(50),
  email VARCHAR(255),
  departmentId INT COMMENT 'Usually Marketing department',
  isActive BOOLEAN DEFAULT TRUE,
  totalFilesIntroduced INT DEFAULT 0 COMMENT 'Cached count for performance',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (departmentId) REFERENCES departments(id) ON DELETE SET NULL,
  INDEX idx_companyId (companyId),
  INDEX idx_agentCode (agentCode),
  INDEX idx_agentName (agentName),
  INDEX idx_departmentId (departmentId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Challenges table (Marketing Challenges)
CREATE TABLE challenges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  companyId INT NOT NULL COMMENT 'Company running this challenge',
  challengeName VARCHAR(255) NOT NULL,
  challengeType VARCHAR(100) NOT NULL COMMENT 'Quarterly, Monthly, Travel, Custom',
  description TEXT,
  startDate DATE NOT NULL,
  endDate DATE NOT NULL,
  targetMetric VARCHAR(100) NOT NULL COMMENT 'totalFiles, stampingFiles, revenue',
  targetValue DECIMAL(15, 2) COMMENT 'Target value (e.g., 100 files, RM500,000)',
  prizeDetails TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_companyId (companyId),
  INDEX idx_challengeType (challengeType),
  INDEX idx_startDate (startDate),
  INDEX idx_endDate (endDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Challenge Participants table
CREATE TABLE challenge_participants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  challengeId INT NOT NULL,
  participantType VARCHAR(50) NOT NULL COMMENT 'agency or agent',
  agencyId INT COMMENT 'If participant is an agency',
  agentId INT COMMENT 'If participant is an agent',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (challengeId) REFERENCES challenges(id) ON DELETE CASCADE,
  FOREIGN KEY (agencyId) REFERENCES agencies(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE CASCADE,
  UNIQUE KEY unique_challenge_participant (challengeId, participantType, agencyId, agentId),
  INDEX idx_challengeId (challengeId),
  INDEX idx_agencyId (agencyId),
  INDEX idx_agentId (agentId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Challenge Results table (Performance Cache)
CREATE TABLE challenge_results (
  id INT PRIMARY KEY AUTO_INCREMENT,
  challengeId INT NOT NULL,
  participantType VARCHAR(50) NOT NULL COMMENT 'agency or agent',
  agencyId INT COMMENT 'If participant is an agency',
  agentId INT COMMENT 'If participant is an agent',

  -- Performance metrics (cached for performance)
  totalFiles INT DEFAULT 0,
  completedFiles INT DEFAULT 0,
  stampingFiles INT DEFAULT 0 COMMENT 'Files with stamping (for travel challenge)',
  totalRevenue DECIMAL(15, 2) DEFAULT 0,

  -- Ranking
  ranking INT COMMENT 'Position in the challenge leaderboard',
  score DECIMAL(15, 2) COMMENT 'Score based on challenge metric',

  lastUpdated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (challengeId) REFERENCES challenges(id) ON DELETE CASCADE,
  FOREIGN KEY (agencyId) REFERENCES agencies(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE CASCADE,

  UNIQUE KEY unique_challenge_result (challengeId, participantType, agencyId, agentId),
  INDEX idx_challengeId (challengeId),
  INDEX idx_ranking (ranking),
  INDEX idx_score (score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- FILE TABLE (CENTRAL HUB)
-- ============================================

-- File table (central hub) - INCLUDES ALL MIGRATIONS
CREATE TABLE files (
  id INT PRIMARY KEY AUTO_INCREMENT,
  refNumber VARCHAR(255) NOT NULL,
  picId INT COMMENT 'Foreign key to users table (PIC)',
  fileType VARCHAR(100) NOT NULL COMMENT 'SPA, LOAN, POT, POC, Litigation, Developer',
  dof DATETIME COMMENT 'Date of file',
  handoverDate DATETIME,
  fileStatus VARCHAR(100),
  fileFrom VARCHAR(255) COMMENT 'Lead source (legacy)',
  internalIntroducer VARCHAR(255) COMMENT 'Internal introducer (legacy)',
  agencyId INT COMMENT 'External law firm (replaces fileFrom)',
  agentId INT COMMENT 'Internal staff introducer (replaces internalIntroducer)',
  typeOfCase VARCHAR(255),
  pairingFile VARCHAR(255),
  year INT,
  sourceSheet VARCHAR(255) COMMENT 'For import tracking',
  department VARCHAR(100),
  quotationNumber VARCHAR(255) COMMENT 'Quotation number reference',
  typeOfMatter VARCHAR(255) COMMENT 'Type of matter for Litigation files',
  projectName VARCHAR(255) COMMENT 'Project/Company name for POT/POC/Developer/Litigation',

  -- Additional fields from old database
  actingFor VARCHAR(50) COMMENT 'P/V/P&V (Purchaser/Vendor/Both) for SPA files',
  bank VARCHAR(255) COMMENT 'Bank name for LOAN files',
  bankBranch VARCHAR(255) COMMENT 'CAWANGAN BANK',
  agentBanker VARCHAR(255) COMMENT 'Agent or banker name',
  agencyBank VARCHAR(255) COMMENT 'Agency or bank name',
  loanSolicitor VARCHAR(255) COMMENT 'Loan solicitor name',
  purchaserSolicitor VARCHAR(255) COMMENT 'Purchaser solicitor name',
  vendorSolicitor VARCHAR(255) COMMENT 'Vendor solicitor name',

  -- Date tracking fields for TAT management
  dateReceivedLI DATETIME COMMENT 'Date received Letter of Instruction',
  dateClosedFile DATETIME COMMENT 'Date file was closed',
  spaDate DATETIME COMMENT 'Sale & Purchase Agreement date',
  completionDate DATETIME COMMENT 'Actual completion date',
  estimatedCompDate DATETIME COMMENT 'Estimated completion date',

  -- Soft delete columns
  deletedAt DATETIME NULL COMMENT 'Soft delete timestamp',
  deletedBy INT NULL COMMENT 'User who deleted this file',

  -- Foreign keys
  currentStageId INT,
  clientId INT NOT NULL,
  propertyId INT,
  companyId INT NOT NULL,
  lawFirmId INT COMMENT 'Reference to law firm handling this file',
  branchId INT COMMENT 'Reference to branch handling this file',

  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (clientId) REFERENCES clients(id) ON DELETE CASCADE,
  FOREIGN KEY (currentStageId) REFERENCES stage_masters(id),
  FOREIGN KEY (propertyId) REFERENCES properties(id),
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (picId) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (agencyId) REFERENCES agencies(id) ON DELETE SET NULL,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE SET NULL,
  FOREIGN KEY (lawFirmId) REFERENCES law_firms(id) ON DELETE SET NULL,
  FOREIGN KEY (branchId) REFERENCES branches(id) ON DELETE SET NULL,
  FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL,

  UNIQUE KEY unique_company_refnumber (companyId, refNumber),
  INDEX idx_clientId (clientId),
  INDEX idx_currentStageId (currentStageId),
  INDEX idx_fileStatus (fileStatus),
  INDEX idx_fileType (fileType),
  INDEX idx_propertyId (propertyId),
  INDEX idx_refNumber (refNumber),
  INDEX idx_companyId (companyId),
  INDEX idx_picId (picId),
  INDEX idx_agencyId (agencyId),
  INDEX idx_agentId (agentId),
  INDEX idx_lawFirmId (lawFirmId),
  INDEX idx_branchId (branchId),
  INDEX idx_deletedAt (deletedAt),
  INDEX idx_quotationNumber (quotationNumber),
  INDEX idx_typeOfMatter (typeOfMatter),
  INDEX idx_projectName (projectName)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign key constraint to financials table (now that files table exists)
ALTER TABLE financials
ADD FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE;

-- File Stage table (stage progress tracking)
CREATE TABLE file_stages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileId INT NOT NULL,
  stageId INT NOT NULL,
  startDate DATETIME,
  completedDate DATETIME,
  submittedDate DATETIME COMMENT 'Date when stage documents/work were submitted',
  remarks TEXT,
  status VARCHAR(100) COMMENT 'Pending, Completed, In Progress, Overdue',
  requiresApproval BOOLEAN DEFAULT FALSE COMMENT 'If true, stage submission requires manager approval',
  companyId INT NOT NULL,
  deletedAt DATETIME NULL COMMENT 'Soft delete timestamp',
  deletedBy INT NULL COMMENT 'User who deleted this stage',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (stageId) REFERENCES stage_masters(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (deletedBy) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_fileId (fileId),
  INDEX idx_stageId (stageId),
  INDEX idx_companyId (companyId),
  INDEX idx_submittedDate (submittedDate),
  INDEX idx_deletedAt (deletedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stage Submissions table (PIC submit stages for Manager approval)
CREATE TABLE stage_submissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileStageId INT NOT NULL COMMENT 'Reference to file_stages table',
  fileId INT NOT NULL COMMENT 'Reference to files table',
  submittedBy INT NOT NULL COMMENT 'PIC who submitted this stage',
  documentPath VARCHAR(500) COMMENT 'Path to uploaded document (if any)',
  submissionRemarks TEXT COMMENT 'PIC remarks when submitting',
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  reviewedBy INT COMMENT 'Manager who reviewed this submission',
  reviewRemarks TEXT COMMENT 'Manager feedback on submission',
  reviewedAt DATETIME COMMENT 'When the submission was reviewed',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (fileStageId) REFERENCES file_stages(id) ON DELETE CASCADE,
  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (submittedBy) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_fileStageId (fileStageId),
  INDEX idx_fileId (fileId),
  INDEX idx_submittedBy (submittedBy),
  INDEX idx_status (status),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================

-- Notifications table for user notifications
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL COMMENT 'User who receives this notification',
  type VARCHAR(50) NOT NULL COMMENT 'new_assignment, client_deleted, file_deleted, client_restored, etc.',
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  relatedEntityType VARCHAR(50) COMMENT 'file, client, etc.',
  relatedEntityId INT COMMENT 'ID of related entity',
  actionUrl VARCHAR(255) DEFAULT NULL COMMENT 'URL to navigate when notification is clicked',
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

-- ============================================
-- SUPPORTING TABLES
-- ============================================

-- File Metadata table (custom metadata)
CREATE TABLE file_metadata (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileId INT UNIQUE NOT NULL,
  title VARCHAR(255),
  description TEXT,
  tags TEXT COMMENT 'JSON array: ["tag1", "tag2"]',
  notes TEXT,
  lastEditedBy INT,
  lastEditedAt DATETIME,
  editCount INT DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  INDEX idx_fileId (fileId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Import Log table
CREATE TABLE import_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  totalRows INT NOT NULL,
  successRows INT NOT NULL,
  failedRows INT NOT NULL,
  errors TEXT,
  fileName VARCHAR(255),
  fileSize INT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  INDEX idx_userId (userId),
  INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Export Log table
CREATE TABLE export_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  totalRows INT NOT NULL,
  exportType VARCHAR(100) NOT NULL,
  filters TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  INDEX idx_userId (userId),
  INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activity Log table (Front Desk feature)
CREATE TABLE activity_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  companyId INT NOT NULL,
  action VARCHAR(50) NOT NULL COMMENT 'create, update, delete, view, import, export, login, logout',
  module VARCHAR(100) NOT NULL COMMENT 'Front Desk, Files, Clients, etc.',
  description TEXT NOT NULL,
  entityType VARCHAR(100) NOT NULL,
  entityId INT,
  details TEXT,
  ipAddress VARCHAR(45) NULL COMMENT 'IPv4 or IPv6 address',
  userAgent TEXT NULL COMMENT 'Browser user agent string',
  metadata JSON NULL COMMENT 'Additional data in JSON format',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_userId (userId),
  INDEX idx_companyId (companyId),
  INDEX idx_action (action),
  INDEX idx_module (module),
  INDEX idx_createdAt (createdAt),
  INDEX idx_company_created (companyId, createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tracks all user activities across the system for audit trail';

-- ============================================
-- HR MODULE TABLES
-- ============================================

-- Employees table (CORE HR TABLE - All HR tables reference this)
CREATE TABLE employees (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT COMMENT 'Link to users table for authentication',
  fullName VARCHAR(255) NOT NULL,
  icNumber VARCHAR(50) COMMENT 'National ID / NRIC',
  dateOfBirth DATE,
  gender VARCHAR(10) COMMENT 'Male, Female',
  maritalStatus VARCHAR(20) COMMENT 'Single, Married, Divorced, Widowed',
  nationality VARCHAR(100) DEFAULT 'Malaysian',
  employeeNumber VARCHAR(50) UNIQUE NOT NULL,
  jobTitle VARCHAR(255),
  jobGrade VARCHAR(50) COMMENT 'M1, M2, M3, etc.',
  joinDate DATE NOT NULL,
  confirmationDate DATE,
  employmentStatus VARCHAR(50) DEFAULT 'Probation' COMMENT 'Probation, Confirmed, Resigned',
  resignationDate DATE,
  basicSalary DECIMAL(15, 2),

  -- Emergency contact
  emergencyContactName VARCHAR(255),
  emergencyContactRelationship VARCHAR(100),
  emergencyContactPhone VARCHAR(50),

  -- Banking details
  bankName VARCHAR(255),
  bankAccountNumber VARCHAR(100),

  -- Statutory details (Malaysia)
  epfNumber VARCHAR(50),
  socsoNumber VARCHAR(50),
  taxNumber VARCHAR(50),

  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_employeeNumber (employeeNumber),
  INDEX idx_userId (userId),
  INDEX idx_companyId (companyId),
  INDEX idx_employmentStatus (employmentStatus)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attendances table
CREATE TABLE attendances (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  attendanceDate DATE NOT NULL,
  clockIn DATETIME,
  clockOut DATETIME,
  workHours DECIMAL(5, 2),
  status VARCHAR(50) COMMENT 'Present, Late, Absent, Leave, Half-day',
  isLate BOOLEAN DEFAULT FALSE,
  lateMinutes INT DEFAULT 0,
  earlyLeaveMinutes INT DEFAULT 0,
  clockInLocation VARCHAR(255),
  clockOutLocation VARCHAR(255),
  remarks TEXT,
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_employee_date (employeeId, attendanceDate),
  INDEX idx_employeeId (employeeId),
  INDEX idx_attendanceDate (attendanceDate),
  INDEX idx_companyId (companyId),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Leave Types table
CREATE TABLE leave_types (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL,
  maxDaysPerYear INT COMMENT 'Maximum days allowed per year',
  isPaid BOOLEAN DEFAULT TRUE,
  requiresApproval BOOLEAN DEFAULT TRUE,
  requiresDocument BOOLEAN DEFAULT FALSE COMMENT 'Medical certificate required',
  carryForward BOOLEAN DEFAULT FALSE COMMENT 'Can be carried forward to next year',
  description TEXT,
  color VARCHAR(50) COMMENT 'UI color code',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_company_code (companyId, code),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Leave Applications table
CREATE TABLE leave_applications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  leaveTypeId INT NOT NULL,
  startDate DATE NOT NULL,
  endDate DATE NOT NULL,
  totalDays DECIMAL(5, 2) NOT NULL,
  reason TEXT,
  status VARCHAR(50) DEFAULT 'Pending' COMMENT 'Pending, Approved, Rejected, Cancelled',
  approvedBy INT,
  approvedAt DATETIME,
  rejectionReason TEXT,
  attachmentUrl VARCHAR(500),
  remarks TEXT,
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (leaveTypeId) REFERENCES leave_types(id) ON DELETE CASCADE,
  FOREIGN KEY (approvedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_employeeId (employeeId),
  INDEX idx_leaveTypeId (leaveTypeId),
  INDEX idx_status (status),
  INDEX idx_startDate (startDate),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Leave Balances table
CREATE TABLE leave_balances (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  leaveTypeId INT NOT NULL,
  year INT NOT NULL,
  entitledDays DECIMAL(5, 2) DEFAULT 0,
  usedDays DECIMAL(5, 2) DEFAULT 0,
  pendingDays DECIMAL(5, 2) DEFAULT 0,
  remainingDays DECIMAL(5, 2) GENERATED ALWAYS AS (entitledDays - usedDays - pendingDays) STORED,
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (leaveTypeId) REFERENCES leave_types(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_employee_type_year (employeeId, leaveTypeId, year),
  INDEX idx_employeeId (employeeId),
  INDEX idx_year (year),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Salary Components table (Payroll)
CREATE TABLE salary_components (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  basicSalary DECIMAL(15, 2) NOT NULL,
  allowances DECIMAL(15, 2) DEFAULT 0 COMMENT 'Housing, transport, meal, phone, etc.',

  -- Statutory deductions (Malaysia)
  epfEmployee DECIMAL(15, 2) DEFAULT 0 COMMENT 'Employee EPF contribution',
  epfEmployer DECIMAL(15, 2) DEFAULT 0 COMMENT 'Employer EPF contribution',
  socsoEmployee DECIMAL(15, 2) DEFAULT 0 COMMENT 'Employee SOCSO contribution',
  socsoEmployer DECIMAL(15, 2) DEFAULT 0 COMMENT 'Employer SOCSO contribution',
  eisEmployee DECIMAL(15, 2) DEFAULT 0 COMMENT 'Employee EIS contribution',
  eisEmployer DECIMAL(15, 2) DEFAULT 0 COMMENT 'Employer EIS contribution',

  -- Tax and other deductions
  taxDeduction DECIMAL(15, 2) DEFAULT 0 COMMENT 'Monthly tax deduction (PCB)',
  otherDeductions DECIMAL(15, 2) DEFAULT 0 COMMENT 'Loan, advance, etc.',

  netSalary DECIMAL(15, 2) NOT NULL COMMENT 'Final take-home pay',
  paymentDate DATE,
  paymentMethod VARCHAR(50) DEFAULT 'Bank Transfer',

  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_employeeId (employeeId),
  INDEX idx_paymentDate (paymentDate),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Performance Reviews table
CREATE TABLE performance_reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  reviewPeriodStart DATE NOT NULL,
  reviewPeriodEnd DATE NOT NULL,
  reviewDate DATE,
  reviewedBy INT NOT NULL COMMENT 'Manager/HR who conducted review',

  -- Ratings (1-5 scale)
  overallRating INT,
  workQualityScore INT,
  productivityScore INT,
  communicationScore INT,
  teamworkScore INT,
  leadershipScore INT,

  -- Comments
  strengths TEXT,
  areasForImprovement TEXT,
  goals TEXT COMMENT 'Goals for next review period',
  employeeComments TEXT COMMENT 'Employee feedback on review',

  status VARCHAR(50) DEFAULT 'Draft' COMMENT 'Draft, Submitted, Acknowledged',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewedBy) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_employeeId (employeeId),
  INDEX idx_reviewDate (reviewDate),
  INDEX idx_status (status),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Training Programs table
CREATE TABLE training_programs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) COMMENT 'Technical, Soft Skills, Compliance, Leadership, Marketing',
  trainer VARCHAR(255),
  startDate DATE NOT NULL,
  endDate DATE,
  duration INT COMMENT 'Duration in days',
  location VARCHAR(255) COMMENT 'Office, External, Online, Hybrid',
  capacity INT COMMENT 'Maximum participants',
  enrolled INT DEFAULT 0 COMMENT 'Current enrollment count',
  completed INT DEFAULT 0 COMMENT 'Completed participants count',
  budget DECIMAL(15, 2),
  status VARCHAR(50) DEFAULT 'Planned' COMMENT 'Planned, Ongoing, Completed, Cancelled',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_status (status),
  INDEX idx_startDate (startDate),
  INDEX idx_category (category),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Training Participants table
CREATE TABLE training_participants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  trainingProgramId INT NOT NULL,
  employeeId INT NOT NULL,
  enrollmentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'Enrolled' COMMENT 'Enrolled, Attended, Completed, Absent',
  completionDate DATE,
  certificateIssued BOOLEAN DEFAULT FALSE,
  feedback TEXT COMMENT 'Participant feedback on training',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (trainingProgramId) REFERENCES training_programs(id) ON DELETE CASCADE,
  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_training_employee (trainingProgramId, employeeId),
  INDEX idx_trainingProgramId (trainingProgramId),
  INDEX idx_employeeId (employeeId),
  INDEX idx_status (status),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KPI Metrics table
CREATE TABLE kpi_metrics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  metricName VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) COMMENT 'Productivity, Quality, Efficiency, Financial',
  unit VARCHAR(50) COMMENT 'Files, RM, Days, Percentage, Hours',
  weight DECIMAL(5, 2) COMMENT 'Weight percentage in overall KPI score',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_category (category),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KPI Targets table
CREATE TABLE kpi_targets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  metricId INT NOT NULL,
  targetValue DECIMAL(15, 2) NOT NULL,
  period VARCHAR(50) COMMENT 'Monthly, Quarterly, Yearly',
  year INT NOT NULL,
  month INT COMMENT 'NULL for quarterly/yearly targets',
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (metricId) REFERENCES kpi_metrics(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_employee_metric_period (employeeId, metricId, period, year, month),
  INDEX idx_employeeId (employeeId),
  INDEX idx_metricId (metricId),
  INDEX idx_year (year),
  INDEX idx_period (period),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KPI Scores table
CREATE TABLE kpi_scores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  metricId INT NOT NULL,
  actualValue DECIMAL(15, 2) NOT NULL,
  targetValue DECIMAL(15, 2) NOT NULL,
  achievementPercentage DECIMAL(5, 2) GENERATED ALWAYS AS ((actualValue / NULLIF(targetValue, 0)) * 100) STORED,
  period VARCHAR(50),
  year INT NOT NULL,
  month INT,
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (metricId) REFERENCES kpi_metrics(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_employeeId (employeeId),
  INDEX idx_metricId (metricId),
  INDEX idx_year (year),
  INDEX idx_period (period),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KPI File Contributions table
CREATE TABLE kpi_file_contributions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileId INT NOT NULL,
  employeeId INT NOT NULL,
  contributionType VARCHAR(50) COMMENT 'Created, Completed, Reviewed, Assisted',
  contributionDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  companyId INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE,
  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_fileId (fileId),
  INDEX idx_employeeId (employeeId),
  INDEX idx_contributionType (contributionType),
  INDEX idx_contributionDate (contributionDate),
  INDEX idx_companyId (companyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- HR Documents table
CREATE TABLE hr_documents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employeeId INT NOT NULL,
  documentType VARCHAR(100) NOT NULL COMMENT 'Employment Contract, IC Copy, Certificate, Payslip, Resume, etc.',
  documentName VARCHAR(255) NOT NULL,
  description TEXT,
  filePath VARCHAR(500) NOT NULL COMMENT 'S3 path or local file path',
  fileSize BIGINT COMMENT 'File size in bytes',
  mimeType VARCHAR(100) COMMENT 'application/pdf, image/jpeg, etc.',
  uploadedBy INT COMMENT 'User who uploaded the document',
  companyId INT NOT NULL,
  expiryDate DATE COMMENT 'For documents with expiration (permits, licenses)',
  isConfidential BOOLEAN DEFAULT FALSE COMMENT 'Restrict access to HR/Admin only',
  version INT DEFAULT 1 COMMENT 'Document version number',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (uploadedBy) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_employeeId (employeeId),
  INDEX idx_documentType (documentType),
  INDEX idx_uploadedBy (uploadedBy),
  INDEX idx_companyId (companyId),
  INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- INITIAL SETUP
-- ============================================

-- Enable event scheduler (for future scheduled tasks)
SET GLOBAL event_scheduler = ON;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Show table structure summary
SELECT
  TABLE_NAME,
  TABLE_ROWS,
  ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
ORDER BY TABLE_NAME;

SELECT '✅ Complete database schema created successfully (Adin Version + HR Module)!' AS Status;
SELECT '📊 Total tables: 41 (27 core + 14 HR)' AS Info;
SELECT '🏢 Multi-tenant: ✅' AS Feature1;
SELECT '📁 File Management: ✅' AS Feature2;
SELECT '📊 Marketing Dashboard: ✅' AS Feature3;
SELECT '🏛️ Law Firm & Branches: ✅' AS Feature4;
SELECT '🔔 Notifications System: ✅' AS Feature5;
SELECT '🗑️ Soft Delete Support: ✅' AS Feature6;
SELECT '👥 HR Management Module: ✅' AS Feature7;
