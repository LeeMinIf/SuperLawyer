-- ============================================
-- SEED: FILES
-- Central hub table - links clients, properties, financials
-- All files MUST have companyId for multi-tenant isolation
-- ============================================

USE super_lawyer;

INSERT INTO files (
  id, refNumber, pic, fileType, dof, handoverDate, fileStatus,
  fileFrom, internalIntroducer, year, department,
  actingFor, bank, spaDate, completionDate,
  clientId, propertyId, financialId, companyId
) VALUES

-- Ace Law Firm files (Company 1)
(1, 'SPA-2024-001', 'Grace Conveyancing PIC', 'SPA', '2024-01-15', '2024-01-20', 'Active', 'Walk-in', 'Jack Marketing User', 2024, 'Conveyancing', 'P', NULL, '2024-01-18', NULL, 1, 1, 1, 1),
(2, 'LOAN-2024-002', 'Henry Conveyancing PIC', 'LOAN', '2024-02-10', '2024-02-12', 'Completed', 'Referral', 'Carol Marketing Manager', 2024, 'Conveyancing', 'P', 'Maybank', NULL, '2024-03-01', 2, 2, 2, 1),
(3, 'POT-2024-003', 'Grace Conveyancing PIC', 'POT', '2024-03-05', '2024-03-08', 'Active', 'Agent', 'Eve Conveyancing Manager', 2024, 'Conveyancing', 'P&V', NULL, NULL, NULL, 3, 3, 3, 1),
(4, 'LIT-2024-004', 'Ivy Litigation PIC', 'Litigation', '2024-04-01', NULL, 'Pending', 'Walk-in', NULL, 2024, 'Litigation', NULL, NULL, NULL, NULL, 4, 4, 4, 1),

-- Legal Solutions files (Company 2)
(5, 'SPA-2024-005', 'Oscar Conveyancing PIC', 'SPA', '2024-05-01', '2024-05-05', 'Active', 'Online', 'Maria Marketing Manager', 2024, 'Conveyancing', 'V', NULL, '2024-05-03', NULL, 6, 5, 5, 2),
(6, 'LOAN-2024-006', 'Oscar Conveyancing PIC', 'LOAN', '2024-06-10', '2024-06-12', 'Completed', 'Referral', 'Leo Admin', 2024, 'Conveyancing', 'P', 'CIMB Bank', NULL, '2024-07-01', 7, 6, 6, 2),

-- Justice Partners files (Company 3)
(7, 'SPA-2024-007', 'Sam Conveyancing PIC', 'SPA', '2024-07-15', '2024-07-18', 'Active', 'Walk-in', 'Quinn Admin', 2024, 'Conveyancing', 'P', NULL, '2024-07-20', NULL, 9, 7, 7, 3);

SELECT '✅ Files seeded!' AS Status;
SELECT
  f.id,
  f.refNumber,
  f.fileType,
  f.pic,
  f.fileStatus,
  cl.name AS client_name,
  c.name AS company_name
FROM files f
JOIN clients cl ON f.clientId = cl.id
JOIN companies c ON f.companyId = c.id
ORDER BY f.companyId, f.id;
