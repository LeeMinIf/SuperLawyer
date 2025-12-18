-- ============================================
-- FILE STAGES SEED DATA
-- Links files with their progress stages
-- NOTE: Run this AFTER seed-stages.sql
-- ============================================

USE super_lawyer;

-- ============================================
-- FILE STAGES (Progress Tracking)
-- ============================================

-- File 1 (SPA-2024-001) - Active SPA file with multiple stages
INSERT INTO file_stages (fileId, stageId, date, remarks, status) VALUES
(1, 1, '2024-01-15', 'File opened and assigned to Bob', 'Completed'),
(1, 2, '2024-01-20', 'Consent application submitted', 'Completed'),
(1, 3, '2024-01-18', 'SPA signed by all parties', 'Completed'),
(1, 4, '2024-01-25', 'Awaiting LONO from developer', 'Pending');

-- File 2 (LOAN-2024-002) - Active LOAN file with sequential progress
INSERT INTO file_stages (fileId, stageId, date, remarks, status) VALUES
(2, 1, '2024-02-10', 'File opened and assigned', 'Completed'),
(2, 2, '2024-02-12', 'Consent application submitted', 'Completed'),
(2, 3, '2024-02-15', 'Loan agreement signed and executed', 'Completed'),
(2, 4, '2024-02-20', 'LONO received from bank', 'Completed'),
(2, 5, '2024-02-25', 'LA executed and submitted to Maybank', 'Pending');

-- File 3 (POT-2024-003) - Active POT file with sequential POT stages
INSERT INTO file_stages (fileId, stageId, date, remarks, status) VALUES
(3, 18, '2024-03-05', 'Requested docs from client', 'Completed'),
(3, 19, '2024-03-10', 'Drafting documents and appointment set', 'Completed'),
(3, 20, '2024-03-15', 'Documents signed by all parties', 'Completed'),
(3, 21, '2024-03-18', 'Submitted executed MOT to developer', 'Completed'),
(3, 22, '2024-03-20', 'Awaiting submission of executed MOC to bank', 'Pending');

-- File 4 (LIT-2024-004) - Pending litigation file (no specific stages yet)
-- Litigation stages would be different and case-specific

-- File 5 (SPA-2024-005) - Active SPA file for Asiah & Hisam
INSERT INTO file_stages (fileId, stageId, date, remarks, status) VALUES
(5, 1, '2024-05-01', 'File opened by Tom', 'Completed'),
(5, 2, '2024-05-03', 'Consent application submitted', 'Completed'),
(5, 3, '2024-05-05', 'SPA signed by all parties', 'Completed'),
(5, 4, '2024-05-10', 'Pending LONO from developer', 'Pending');

-- File 6 (LOAN-2024-006) - DELETED (belongs to Legal Solutions company which was removed)

SELECT '✅ File stages seed data inserted successfully!' AS Status;
SELECT COUNT(*) AS 'Total File Stages' FROM file_stages;
