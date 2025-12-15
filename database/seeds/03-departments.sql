-- ============================================
-- SEED: DEPARTMENTS
-- 5 departments per company: HR, Marketing, Accounts, Conveyancing, Litigation
-- ============================================

USE super_lawyer;

INSERT INTO departments (id, name, description, headOfDepartment, color, companyId) VALUES
-- Ace Law Firm departments (Company 1)
(1, 'HR', 'Human resources and staff management', 'Alice HR Manager', 'orange', 1),
(2, 'Marketing', 'Client acquisition and lead generation', 'Bob Marketing Manager', 'purple', 1),
(3, 'Accounts', 'Financial management and billing', 'Carol Finance Manager', 'green', 1),
(4, 'Conveyancing', 'Property transactions (SPA, LOAN, POT, POC, Developer) + CO TAT compliance', 'David Conveyancing Manager', 'blue', 1),
(5, 'Litigation', 'Court cases and legal disputes', 'Eve Litigation Manager', 'red', 1),

-- Legal Solutions departments (Company 2)
(6, 'HR', 'Human resources', 'Frank HR Head', 'orange', 2),
(7, 'Marketing', 'Lead generation', 'Grace Marketing Head', 'purple', 2),
(8, 'Accounts', 'Billing and payments', 'Henry Finance Head', 'green', 2),
(9, 'Conveyancing', 'Property transactions + CO TAT', 'Ivy Conveyancing Head', 'blue', 2),
(10, 'Litigation', 'Legal disputes', 'Jack Litigation Head', 'red', 2),

-- Justice Partners departments (Company 3)
(11, 'HR', 'Staff management', 'Karen HR Lead', 'orange', 3),
(12, 'Marketing', 'Client relations', 'Leo Marketing Lead', 'purple', 3),
(13, 'Accounts', 'Finance', 'Maria Finance Lead', 'green', 3),
(14, 'Conveyancing', 'Property law + CO TAT', 'Nina Conveyancing Lead', 'blue', 3),
(15, 'Litigation', 'Court cases', 'Oscar Litigation Lead', 'red', 3);

SELECT '✅ Departments seeded!' AS Status;
SELECT d.*, c.name AS company_name
FROM departments d
JOIN companies c ON d.companyId = c.id
ORDER BY d.companyId, d.id;
