-- ============================================
-- HR MODULE COMPLETE SEED DATA
-- Date: 2026-01-05
-- Purpose: Seed data for Leave, Attendance, Training, Payroll
-- ============================================

-- ============================================
-- 1. LEAVE TYPES (Skip if already exists)
-- ============================================
-- Leave types already seeded, skipping...

-- ============================================
-- 2. LEAVE BALANCES (for all employees)
-- ============================================
-- Get current employees and create balances
INSERT INTO leave_balances (employeeId, leaveTypeId, year, entitledDays, usedDays, pendingDays, companyId)
SELECT
  e.id as employeeId,
  lt.id as leaveTypeId,
  2025 as year,
  COALESCE(lt.maxDaysPerYear, 0) as entitledDays,
  FLOOR(RAND() * COALESCE(lt.maxDaysPerYear, 0) * 0.5) as usedDays,
  0 as pendingDays,
  1 as companyId
FROM employees e
CROSS JOIN leave_types lt
WHERE e.companyId = 1 AND e.employmentStatus != 'Resigned' AND lt.maxDaysPerYear IS NOT NULL;

-- ============================================
-- 3. LEAVE APPLICATIONS (Sample applications)
-- ============================================
INSERT INTO leave_applications (employeeId, leaveTypeId, startDate, endDate, totalDays, reason, status, approvedBy, companyId, createdAt) VALUES
-- Anna (HR Manager) - Approved annual leave
(1, 1, '2025-12-20', '2025-12-27', 7, 'Year-end family vacation', 'Approved', 1, 1, '2025-11-15 09:00:00'),
(1, 2, '2025-11-05', '2025-11-06', 2, 'Flu and fever', 'Approved', 1, 1, '2025-11-05 08:30:00'),

-- Sarah (Marketing Manager) - Mix of statuses
(2, 1, '2026-01-15', '2026-01-19', 5, 'Personal trip to Singapore', 'Pending', NULL, 1, '2025-12-28 10:00:00'),
(2, 2, '2025-10-10', '2025-10-11', 2, 'Medical checkup', 'Approved', 1, 1, '2025-10-09 14:00:00'),
(2, 3, '2025-09-20', '2025-09-20', 1, 'Family emergency', 'Approved', 1, 1, '2025-09-20 07:00:00'),

-- George (Accounts Manager)
(3, 1, '2025-08-01', '2025-08-10', 10, 'Summer holiday with family', 'Approved', 1, 1, '2025-07-15 11:00:00'),
(3, 2, '2025-12-03', '2025-12-04', 2, 'Minor surgery', 'Approved', 1, 1, '2025-12-02 16:00:00'),

-- Alice (Conveyancing Manager)
(4, 1, '2026-02-01', '2026-02-07', 7, 'Chinese New Year vacation', 'Pending', NULL, 1, '2026-01-02 09:30:00'),
(4, 3, '2025-11-18', '2025-11-18', 1, 'Home emergency repair', 'Approved', 1, 1, '2025-11-18 08:00:00'),

-- Michael (Litigation Manager)
(5, 1, '2025-07-10', '2025-07-17', 7, 'Overseas legal conference', 'Approved', 1, 1, '2025-06-20 10:00:00'),
(5, 2, '2025-10-25', '2025-10-26', 2, 'Food poisoning', 'Approved', 1, 1, '2025-10-25 09:00:00'),
(5, 1, '2026-01-20', '2026-01-22', 3, 'Wedding anniversary trip', 'Rejected', 1, 1, '2026-01-05 15:00:00');

-- ============================================
-- 4. ATTENDANCE RECORDS (Last 90 days)
-- ============================================
-- Generate attendance for last 90 days for active employees
-- This creates realistic attendance patterns

-- Helper: Create attendance for each employee for the last 90 days
INSERT INTO attendances (employeeId, attendanceDate, status, clockIn, clockOut, workHours, isLate, lateMinutes, companyId, createdAt)
SELECT
  e.id as employeeId,
  DATE_SUB(CURDATE(), INTERVAL n.num DAY) as attendanceDate,
  CASE
    WHEN DAYOFWEEK(DATE_SUB(CURDATE(), INTERVAL n.num DAY)) IN (1, 7) THEN 'Leave' -- Weekend
    WHEN RAND() < 0.05 THEN 'Absent' -- 5% absent
    WHEN RAND() < 0.10 THEN 'Leave' -- 10% on leave
    WHEN RAND() < 0.15 THEN 'Half-day' -- 5% half-day
    ELSE 'Present'
  END as status,
  CASE
    WHEN DAYOFWEEK(DATE_SUB(CURDATE(), INTERVAL n.num DAY)) NOT IN (1, 7) AND RAND() > 0.15
    THEN DATE_FORMAT(
      DATE_ADD(
        DATE_SUB(CURDATE(), INTERVAL n.num DAY),
        INTERVAL (8 + FLOOR(RAND() * 2)) HOUR
      ),
      '%Y-%m-%d %H:%i:%s'
    )
    ELSE NULL
  END as clockIn,
  CASE
    WHEN DAYOFWEEK(DATE_SUB(CURDATE(), INTERVAL n.num DAY)) NOT IN (1, 7) AND RAND() > 0.15
    THEN DATE_FORMAT(
      DATE_ADD(
        DATE_SUB(CURDATE(), INTERVAL n.num DAY),
        INTERVAL (17 + FLOOR(RAND() * 3)) HOUR
      ),
      '%Y-%m-%d %H:%i:%s'
    )
    ELSE NULL
  END as clockOut,
  CASE
    WHEN DAYOFWEEK(DATE_SUB(CURDATE(), INTERVAL n.num DAY)) NOT IN (1, 7) AND RAND() > 0.15
    THEN 8 + FLOOR(RAND() * 2)
    ELSE 0
  END as workHours,
  CASE
    WHEN DAYOFWEEK(DATE_SUB(CURDATE(), INTERVAL n.num DAY)) NOT IN (1, 7) AND RAND() > 0.15 AND RAND() < 0.20
    THEN TRUE
    ELSE FALSE
  END as isLate,
  CASE
    WHEN DAYOFWEEK(DATE_SUB(CURDATE(), INTERVAL n.num DAY)) NOT IN (1, 7) AND RAND() < 0.20
    THEN FLOOR(RAND() * 60)
    ELSE 0
  END as lateMinutes,
  1 as companyId,
  DATE_SUB(CURDATE(), INTERVAL n.num DAY) as createdAt
FROM employees e
CROSS JOIN (
  SELECT 0 as num UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION
  SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14 UNION SELECT 15 UNION SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION SELECT 19 UNION
  SELECT 20 UNION SELECT 21 UNION SELECT 22 UNION SELECT 23 UNION SELECT 24 UNION SELECT 25 UNION SELECT 26 UNION SELECT 27 UNION SELECT 28 UNION SELECT 29 UNION
  SELECT 30 UNION SELECT 31 UNION SELECT 32 UNION SELECT 33 UNION SELECT 34 UNION SELECT 35 UNION SELECT 36 UNION SELECT 37 UNION SELECT 38 UNION SELECT 39 UNION
  SELECT 40 UNION SELECT 41 UNION SELECT 42 UNION SELECT 43 UNION SELECT 44 UNION SELECT 45 UNION SELECT 46 UNION SELECT 47 UNION SELECT 48 UNION SELECT 49 UNION
  SELECT 50 UNION SELECT 51 UNION SELECT 52 UNION SELECT 53 UNION SELECT 54 UNION SELECT 55 UNION SELECT 56 UNION SELECT 57 UNION SELECT 58 UNION SELECT 59 UNION
  SELECT 60 UNION SELECT 61 UNION SELECT 62 UNION SELECT 63 UNION SELECT 64 UNION SELECT 65 UNION SELECT 66 UNION SELECT 67 UNION SELECT 68 UNION SELECT 69 UNION
  SELECT 70 UNION SELECT 71 UNION SELECT 72 UNION SELECT 73 UNION SELECT 74 UNION SELECT 75 UNION SELECT 76 UNION SELECT 77 UNION SELECT 78 UNION SELECT 79 UNION
  SELECT 80 UNION SELECT 81 UNION SELECT 82 UNION SELECT 83 UNION SELECT 84 UNION SELECT 85 UNION SELECT 86 UNION SELECT 87 UNION SELECT 88 UNION SELECT 89
) n
WHERE e.companyId = 1 AND e.employmentStatus != 'Resigned';

-- ============================================
-- 5. TRAINING PROGRAMS
-- ============================================
INSERT INTO training_programs (title, description, category, trainer, startDate, endDate, duration, location, capacity, enrolled, completed, budget, status, companyId, createdAt) VALUES
-- Completed trainings
('Legal Research Fundamentals', 'Essential legal research techniques and databases', 'Technical', 'Dr. Ahmad bin Abdullah', '2025-01-15', '2025-01-17', 3, 'Main Office - Training Room A', 20, 18, 18, 5000.00, 'Completed', 1, '2024-12-01'),
('Customer Service Excellence', 'Improving client communication and satisfaction', 'Soft Skills', 'Mary Lee', '2025-02-20', '2025-02-21', 2, 'Main Office - Conference Hall', 25, 22, 20, 3500.00, 'Completed', 1, '2025-01-10'),
('Cybersecurity Awareness', 'Data protection and security best practices', 'Compliance', 'Tech Security Sdn Bhd', '2025-03-10', '2025-03-10', 1, 'Online (Zoom)', 50, 45, 42, 2000.00, 'Completed', 1, '2025-02-15'),

-- Ongoing trainings
('Advanced Conveyancing Practices', 'Latest updates in property law and procedures', 'Technical', 'Dato\' Sri Ramesh Kumar', '2025-12-01', '2026-01-31', 14, 'Hybrid (Office + Online)', 15, 12, 0, 15000.00, 'Ongoing', 1, '2025-11-01'),
('Leadership and Management Skills', 'Developing managerial competencies', 'Leadership', 'Executive Training Solutions', '2026-01-06', '2026-01-10', 5, 'External Venue - PWTC', 10, 8, 0, 12000.00, 'Ongoing', 1, '2025-12-15'),

-- Planned trainings
('Financial Compliance Update 2026', 'New accounting regulations and compliance', 'Compliance', 'Malaysian Institute of Accountants', '2026-02-15', '2026-02-17', 3, 'MIA Training Centre', 20, 0, 0, 8000.00, 'Planned', 1, '2026-01-02'),
('Effective Litigation Strategies', 'Court advocacy and case presentation skills', 'Technical', 'Bar Council Malaysia', '2026-03-01', '2026-03-05', 5, 'Bar Council Building', 15, 0, 0, 18000.00, 'Planned', 1, '2026-01-03'),
('Digital Marketing for Law Firms', 'Online presence and client acquisition', 'Marketing', 'Digital Boost Agency', '2026-04-10', '2026-04-12', 3, 'Online', 30, 0, 0, 6500.00, 'Planned', 1, '2026-01-04'),
('Time Management and Productivity', 'Maximizing efficiency in legal practice', 'Soft Skills', 'Productivity Coach Sdn Bhd', '2026-05-20', '2026-05-21', 2, 'Main Office', 25, 0, 0, 4000.00, 'Planned', 1, '2026-01-05');

-- ============================================
-- 6. TRAINING PARTICIPANTS
-- ============================================
-- Link employees to training programs
INSERT INTO training_participants (trainingProgramId, employeeId, enrollmentDate, status, completionDate, certificateIssued, feedback, companyId) VALUES
-- Legal Research Fundamentals (Completed)
(1, 1, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Excellent training, very practical', 1),
(1, 2, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Informative and well-structured', 1),
(1, 4, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Good refresher on legal databases', 1),
(1, 5, '2025-01-05', 'Completed', '2025-01-17', TRUE, 'Very useful for case preparation', 1),

-- Customer Service Excellence (Completed)
(2, 1, '2025-02-10', 'Completed', '2025-02-21', TRUE, 'Great insights on client handling', 1),
(2, 2, '2025-02-10', 'Completed', '2025-02-21', TRUE, 'Practical techniques learned', 1),
(2, 3, '2025-02-10', 'Completed', '2025-02-21', TRUE, NULL, 1),

-- Cybersecurity Awareness (Completed)
(3, 1, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Eye-opening on security threats', 1),
(3, 2, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Will implement learned practices', 1),
(3, 3, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Important for all staff', 1),
(3, 4, '2025-03-01', 'Completed', '2025-03-10', TRUE, NULL, 1),
(3, 5, '2025-03-01', 'Completed', '2025-03-10', TRUE, 'Good awareness training', 1),

-- Advanced Conveyancing (Ongoing)
(4, 4, '2025-11-25', 'Enrolled', NULL, FALSE, NULL, 1),
(4, 1, '2025-11-25', 'Enrolled', NULL, FALSE, NULL, 1),

-- Leadership Skills (Ongoing)
(5, 1, '2025-12-20', 'Enrolled', NULL, FALSE, NULL, 1),
(5, 2, '2025-12-20', 'Enrolled', NULL, FALSE, NULL, 1),
(5, 3, '2025-12-20', 'Enrolled', NULL, FALSE, NULL, 1);

-- ============================================
-- 7. SALARY COMPONENTS (Payroll data)
-- ============================================
INSERT INTO salary_components (employeeId, basicSalary, allowances, epfEmployee, epfEmployer, socsoEmployee, socsoEmployer, eisEmployee, eisEmployer, taxDeduction, otherDeductions, netSalary, paymentDate, paymentMethod, companyId, createdAt) VALUES
-- December 2025 Payroll
(1, 6500.00, 800.00, 715.00, 845.00, 39.25, 64.75, 19.50, 19.50, 450.00, 0.00, 6095.25, '2025-12-25', 'Bank Transfer', 1, '2025-12-20'),
(2, 5800.00, 600.00, 638.00, 754.00, 35.10, 57.90, 19.50, 19.50, 380.00, 0.00, 5362.90, '2025-12-25', 'Bank Transfer', 1, '2025-12-20'),
(3, 7200.00, 900.00, 792.00, 936.00, 43.65, 72.00, 19.50, 19.50, 580.00, 0.00, 6664.85, '2025-12-25', 'Bank Transfer', 1, '2025-12-20'),
(4, 6000.00, 700.00, 660.00, 780.00, 36.30, 59.85, 19.50, 19.50, 420.00, 0.00, 5564.20, '2025-12-25', 'Bank Transfer', 1, '2025-12-20'),
(5, 7500.00, 1000.00, 825.00, 975.00, 45.45, 75.00, 19.50, 19.50, 640.00, 0.00, 6890.05, '2025-12-25', 'Bank Transfer', 1, '2025-12-20'),

-- November 2025 Payroll
(1, 6500.00, 800.00, 715.00, 845.00, 39.25, 64.75, 19.50, 19.50, 450.00, 0.00, 6095.25, '2025-11-25', 'Bank Transfer', 1, '2025-11-20'),
(2, 5800.00, 600.00, 638.00, 754.00, 35.10, 57.90, 19.50, 19.50, 380.00, 0.00, 5362.90, '2025-11-25', 'Bank Transfer', 1, '2025-11-20'),
(3, 7200.00, 900.00, 792.00, 936.00, 43.65, 72.00, 19.50, 19.50, 580.00, 0.00, 6664.85, '2025-11-25', 'Bank Transfer', 1, '2025-11-20'),
(4, 6000.00, 700.00, 660.00, 780.00, 36.30, 59.85, 19.50, 19.50, 420.00, 0.00, 5564.20, '2025-11-25', 'Bank Transfer', 1, '2025-11-20'),
(5, 7500.00, 1000.00, 825.00, 975.00, 45.45, 75.00, 19.50, 19.50, 640.00, 0.00, 6890.05, '2025-11-25', 'Bank Transfer', 1, '2025-11-20'),

-- October 2025 Payroll
(1, 6500.00, 800.00, 715.00, 845.00, 39.25, 64.75, 19.50, 19.50, 450.00, 0.00, 6095.25, '2025-10-25', 'Bank Transfer', 1, '2025-10-20'),
(2, 5800.00, 600.00, 638.00, 754.00, 35.10, 57.90, 19.50, 19.50, 380.00, 0.00, 5362.90, '2025-10-25', 'Bank Transfer', 1, '2025-10-20'),
(3, 7200.00, 900.00, 792.00, 936.00, 43.65, 72.00, 19.50, 19.50, 580.00, 0.00, 6664.85, '2025-10-25', 'Bank Transfer', 1, '2025-10-20'),
(4, 6000.00, 700.00, 660.00, 780.00, 36.30, 59.85, 19.50, 19.50, 420.00, 0.00, 5564.20, '2025-10-25', 'Bank Transfer', 1, '2025-10-20'),
(5, 7500.00, 1000.00, 825.00, 975.00, 45.45, 75.00, 19.50, 19.50, 640.00, 0.00, 6890.05, '2025-10-25', 'Bank Transfer', 1, '2025-10-20');

-- ============================================
-- VERIFICATION
-- ============================================
SELECT 'HR Complete Seed Data - Summary:' as Info;
SELECT COUNT(*) as 'Leave Types' FROM leave_types WHERE companyId = 1;
SELECT COUNT(*) as 'Leave Balances' FROM leave_balances WHERE companyId = 1;
SELECT COUNT(*) as 'Leave Applications' FROM leave_applications WHERE companyId = 1;
SELECT COUNT(*) as 'Attendance Records' FROM attendances WHERE companyId = 1;
SELECT COUNT(*) as 'Training Programs' FROM training_programs WHERE companyId = 1;
SELECT COUNT(*) as 'Training Participants' FROM training_participants WHERE companyId = 1;
SELECT COUNT(*) as 'Salary Components' FROM salary_components WHERE companyId = 1;

SELECT '✅ HR Module seed data completed successfully!' as Status;
