-- ============================================
-- SEED: USERS
-- Password for all users: "SuperLawyer@2025" (bcrypt hashed)
-- 5 Roles: SuperAdmin, Admin, Manager, PIC, User
-- ============================================

USE super_lawyer;

-- Password: "SuperLawyer@2025"
-- Hash: $2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6

INSERT INTO users (id, email, password, name, role, departmentId, isActive, companyId) VALUES

-- ============================================
-- SUPER ADMIN (RUBIX Staff - companyId = NULL)
-- ============================================
(1, 'superadmin@rubix.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'RUBIX SuperAdmin', 'SuperAdmin', NULL, TRUE, NULL),

-- ============================================
-- ACE LAW FIRM (Company 1) - Enterprise Plan
-- ============================================
-- Admin
(2, 'admin@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Alice Admin', 'Admin', 1, TRUE, 1),

-- Managers (one per department)
(3, 'manager.hr@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Bob HR Manager', 'Manager', 1, TRUE, 1),
(4, 'manager.marketing@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Carol Marketing Manager', 'Manager', 2, TRUE, 1),
(5, 'manager.accounts@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'David Accounts Manager', 'Manager', 3, TRUE, 1),
(6, 'manager.convey@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Eve Conveyancing Manager', 'Manager', 4, TRUE, 1),
(7, 'manager.litigation@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Frank Litigation Manager', 'Manager', 5, TRUE, 1),

-- PICs (file handlers)
(8, 'pic.convey1@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Grace Conveyancing PIC', 'PIC', 4, TRUE, 1),
(9, 'pic.convey2@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Henry Conveyancing PIC', 'PIC', 4, TRUE, 1),
(10, 'pic.litigation@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Ivy Litigation PIC', 'PIC', 5, TRUE, 1),

-- Users (data entry)
(11, 'user.marketing@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Jack Marketing User', 'User', 2, TRUE, 1),
(12, 'user.accounts@acelaw.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Karen Accounts User', 'User', 3, TRUE, 1),

-- ============================================
-- LEGAL SOLUTIONS (Company 2) - Professional Plan
-- ============================================
-- Admin
(13, 'admin@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Leo Admin', 'Admin', 6, TRUE, 2),

-- Managers
(14, 'manager.marketing@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Maria Marketing Manager', 'Manager', 7, TRUE, 2),
(15, 'manager.convey@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Nina Conveyancing Manager', 'Manager', 9, TRUE, 2),

-- PICs
(16, 'pic.convey@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Oscar Conveyancing PIC', 'PIC', 9, TRUE, 2),

-- Users
(17, 'user.accounts@legalsolutions.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Paula Accounts User', 'User', 8, TRUE, 2),

-- ============================================
-- JUSTICE PARTNERS (Company 3) - Starter Plan
-- ============================================
-- Admin
(18, 'admin@justicepartners.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Quinn Admin', 'Admin', 11, TRUE, 3),

-- Manager
(19, 'manager.convey@justicepartners.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Rachel Conveyancing Manager', 'Manager', 14, TRUE, 3),

-- PIC
(20, 'pic.convey@justicepartners.com', '$2b$10$X0u3Eir/UVffKX30aPZL7.Fq7Np3mHBRA0CnOzpeCEc0OZFEOZOe6', 'Sam Conveyancing PIC', 'PIC', 14, TRUE, 3);

SELECT '✅ Users seeded!' AS Status;
SELECT
  u.id,
  u.email,
  u.name,
  u.role,
  d.name AS department,
  COALESCE(c.name, 'RUBIX (SuperAdmin)') AS company
FROM users u
LEFT JOIN departments d ON u.departmentId = d.id
LEFT JOIN companies c ON u.companyId = c.id
ORDER BY u.companyId IS NULL DESC, u.companyId, u.id;
