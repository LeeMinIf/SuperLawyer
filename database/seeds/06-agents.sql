-- ============================================
-- SEED: AGENTS (Internal Staff/Introducers)
-- Purpose: Marketing Dashboard - Agent Performance Tracking
-- ============================================

USE super_lawyer;

-- ============================================
-- RUBIX (Company 1) - 12 Agents
-- ============================================
INSERT INTO agents (id, companyId, agentCode, agentName, contact, email, departmentId, isActive, totalFilesIntroduced) VALUES
-- Marketing Department Agents (departmentId = 2)
(1, 1, 'AGT001', 'Sarah Ahmad', '012-1111111', 'sarah.ahmad@rubix.com', 2, TRUE, 45),
(2, 1, 'AGT002', 'Michael Tan', '012-2222222', 'michael.tan@rubix.com', 2, TRUE, 38),
(3, 1, 'AGT003', 'Fatimah Rahman', '012-3333333', 'fatimah.rahman@rubix.com', 2, TRUE, 32),
(4, 1, 'AGT004', 'David Wong', '012-4444444', 'david.wong@rubix.com', 2, TRUE, 28),
(5, 1, 'AGT005', 'Aisha Kumar', '012-5555555', 'aisha.kumar@rubix.com', 2, TRUE, 25),
(6, 1, 'AGT006', 'Priya Devi', '012-9999999', 'priya.devi@rubix.com', 2, TRUE, 22),
(7, 1, 'AGT007', 'Hassan Ali', '013-1010101', 'hassan.ali@rubix.com', 2, TRUE, 20),

-- HR Department Agents (departmentId = 1)
(8, 1, 'AGT008', 'Robert Lee', '012-6666666', 'robert.lee@rubix.com', 1, TRUE, 15),
(9, 1, 'AGT009', 'Nurul Izzah', '012-7777777', 'nurul.izzah@rubix.com', 1, TRUE, 12),

-- Accounts Department Agents (departmentId = 3)
(10, 1, 'AGT010', 'James Lim', '012-8888888', 'james.lim@rubix.com', 3, TRUE, 18),

-- Front Desk Agents (departmentId = 6)
(11, 1, 'AGT011', 'Michelle Ng', '014-1111111', 'michelle.ng@rubix.com', 6, TRUE, 16),
(12, 1, 'AGT012', 'Ahmad Kamal', '014-2222222', 'ahmad.kamal@rubix.com', 6, TRUE, 14);

-- ============================================
-- ASIAH & HISAM (Company 2) - 12 Agents
-- ============================================
INSERT INTO agents (id, companyId, agentCode, agentName, contact, email, departmentId, isActive, totalFilesIntroduced) VALUES
-- Marketing Department Agents (departmentId = 8)
(13, 2, 'AGT013', 'Linda Chen', '013-2020202', 'linda.chen@asiahisam.com', 8, TRUE, 30),
(14, 2, 'AGT014', 'Ahmad Fauzi', '013-3030303', 'ahmad.fauzi@asiahisam.com', 8, TRUE, 24),
(15, 2, 'AGT015', 'Melissa Ng', '013-4040404', 'melissa.ng@asiahisam.com', 8, TRUE, 21),
(16, 2, 'AGT016', 'Ravi Kumar', '013-5050505', 'ravi.kumar@asiahisam.com', 8, TRUE, 18),
(17, 2, 'AGT017', 'Kavitha Rao', '013-8080808', 'kavitha.rao@asiahisam.com', 8, TRUE, 16),
(18, 2, 'AGT018', 'Azman Ibrahim', '013-9090909', 'azman.ibrahim@asiahisam.com', 8, TRUE, 12),

-- HR Department Agents (departmentId = 7)
(19, 2, 'AGT019', 'Siti Aminah', '013-6060606', 'siti.aminah@asiahisam.com', 7, TRUE, 10),
(20, 2, 'AGT020', 'Emily Tan', '014-1010101', 'emily.tan@asiahisam.com', 7, TRUE, 9),

-- Accounts Department Agents (departmentId = 9)
(21, 2, 'AGT021', 'Thomas Ooi', '013-7070707', 'thomas.ooi@asiahisam.com', 9, TRUE, 14),
(22, 2, 'AGT022', 'Kumar Samy', '014-4040404', 'kumar.samy@asiahisam.com', 9, TRUE, 11),

-- Front Desk Agents (departmentId = 12)
(23, 2, 'AGT023', 'Nadia Hassan', '014-5050505', 'nadia.hassan@asiahisam.com', 12, TRUE, 13),
(24, 2, 'AGT024', 'Vincent Lee', '014-6060606', 'vincent.lee@asiahisam.com', 12, TRUE, 10);

SELECT '✅ Agents seeded (24 records)!' AS Status;

-- Show agent summary by company
SELECT
  c.name AS company_name,
  COUNT(ag.id) AS total_agents,
  SUM(ag.totalFilesIntroduced) AS total_files_introduced
FROM agents ag
JOIN companies c ON ag.companyId = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Show top agents by company
SELECT
  ag.id,
  ag.agentCode,
  ag.agentName,
  ag.contact,
  ag.totalFilesIntroduced AS files,
  d.name AS department,
  c.name AS company
FROM agents ag
JOIN companies c ON ag.companyId = c.id
LEFT JOIN departments d ON ag.departmentId = d.id
ORDER BY ag.companyId, ag.totalFilesIntroduced DESC;

-- Show department breakdown
SELECT
  c.name AS company,
  d.name AS department,
  COUNT(ag.id) AS agent_count,
  SUM(ag.totalFilesIntroduced) AS total_files
FROM agents ag
JOIN companies c ON ag.companyId = c.id
LEFT JOIN departments d ON ag.departmentId = d.id
GROUP BY c.id, c.name, d.id, d.name
ORDER BY c.id, total_files DESC;
