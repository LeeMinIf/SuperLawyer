-- ============================================
-- SEED: AGENCIES (External Law Firms)
-- Purpose: Marketing Dashboard - Agency Performance Tracking
-- ============================================

USE super_lawyer;

-- ============================================
-- ACE LAW FIRM (Company 1) - 8 Agencies
-- ============================================
INSERT INTO agencies (id, companyId, agencyCode, agencyName, contact, email, address, isActive, totalFilesReceived) VALUES
(1, 1, 'AG001', 'Lembah Jaya Lawyers', '012-3456789', 'contact@lembahjaya.com', 'Kuala Lumpur', TRUE, 25),
(2, 1, 'AG002', 'Azhar & Associates', '012-9876543', 'info@azhar.com', 'Petaling Jaya', TRUE, 18),
(3, 1, 'AG003', 'Rahman & Co', '013-2345678', 'rahman@lawyers.com', 'Shah Alam', TRUE, 32),
(4, 1, 'AG004', 'Lee & Partners', '014-5678901', 'lee@partners.com', 'Subang Jaya', TRUE, 15),
(5, 1, 'AG005', 'Siti Hajar Legal Services', '016-7890123', 'siti@legal.com', 'Klang', TRUE, 22),
(6, 1, 'AG006', 'Wong & Lim Advocates', '017-3456789', 'wong@advocates.com', 'Cheras', TRUE, 12),
(7, 1, 'AG007', 'Faridah & Sons', '018-9012345', 'faridah@sons.com', 'Ampang', TRUE, 8),
(8, 1, 'AG008', 'Kumar Legal Chambers', '019-2345678', 'kumar@chambers.com', 'Puchong', TRUE, 10);

-- ============================================
-- LEGAL SOLUTIONS (Company 2) - 6 Agencies
-- ============================================
INSERT INTO agencies (id, companyId, agencyCode, agencyName, contact, email, address, isActive, totalFilesReceived) VALUES
(9, 2, 'AG009', 'Hamzah & Partners', '012-1234567', 'hamzah@partners.com', 'Johor Bahru', TRUE, 14),
(10, 2, 'AG010', 'Aminah Legal Group', '013-7654321', 'aminah@legal.com', 'Skudai', TRUE, 11),
(11, 2, 'AG011', 'Tan & Associates', '014-8765432', 'tan@associates.com', 'Kulai', TRUE, 9),
(12, 2, 'AG012', 'Rashid & Co', '015-5432109', 'rashid@co.com', 'Pasir Gudang', TRUE, 7),
(13, 2, 'AG013', 'Lim Legal Services', '016-6543210', 'lim@services.com', 'Pontian', TRUE, 6),
(14, 2, 'AG014', 'Zainab Advocates', '017-7654321', 'zainab@advocates.com', 'Batu Pahat', TRUE, 5);

-- ============================================
-- JUSTICE PARTNERS (Company 3) - 4 Agencies
-- ============================================
INSERT INTO agencies (id, companyId, agencyCode, agencyName, contact, email, address, isActive, totalFilesReceived) VALUES
(15, 3, 'AG015', 'Ibrahim & Partners', '018-8765432', 'ibrahim@partners.com', 'Ipoh', TRUE, 8),
(16, 3, 'AG016', 'Chan Legal Firm', '019-9876543', 'chan@legal.com', 'Taiping', TRUE, 6),
(17, 3, 'AG017', 'Noor & Associates', '012-3456780', 'noor@associates.com', 'Kampar', TRUE, 4),
(18, 3, 'AG018', 'Singh & Co', '013-4567891', 'singh@co.com', 'Teluk Intan', TRUE, 3);

SELECT '✅ Agencies seeded (18 records)!' AS Status;

-- Show agency summary by company
SELECT
  c.name AS company_name,
  COUNT(a.id) AS total_agencies,
  SUM(a.totalFilesReceived) AS total_files_received
FROM agencies a
JOIN companies c ON a.companyId = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Show all agencies
SELECT
  a.id,
  a.agencyCode,
  a.agencyName,
  a.contact,
  a.totalFilesReceived AS files,
  c.name AS company
FROM agencies a
JOIN companies c ON a.companyId = c.id
ORDER BY a.companyId, a.totalFilesReceived DESC;
