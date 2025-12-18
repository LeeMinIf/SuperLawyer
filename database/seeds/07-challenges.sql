-- ============================================
-- SEED: CHALLENGES (Marketing Challenges)
-- Purpose: Marketing Dashboard - Challenge Tracking
-- ============================================

USE super_lawyer;

-- ============================================
-- CHALLENGES - All Companies
-- ============================================
INSERT INTO challenges (id, companyId, challengeName, challengeType, description, startDate, endDate, targetMetric, targetValue, prizeDetails, isActive) VALUES

-- ============================================
-- RUBIX (Company 1) - 5 Challenges
-- ============================================
(1, 1, 'Q1 2025 Agency Challenge', 'Quarterly', 'Top 3 agencies with most files in Q1 2025 win RM5,000, RM3,000, RM2,000', '2025-01-01', '2025-03-31', 'totalFiles', 100, 'Champion: RM5,000\nRunner-up: RM3,000\nThird Place: RM2,000', TRUE),

(2, 1, 'Merdeka Challenge 2025', 'Custom', 'Celebrating Malaysia\'s Independence - Most files from Aug 1 to Aug 31 2025', '2025-08-01', '2025-08-31', 'totalFiles', 50, 'Champion: RM10,000 + Trophy\nTop 5 Agencies: Cash prizes', TRUE),

(3, 1, 'Travel Challenge - January 2025', 'Monthly', 'Most stamping files wins trip to Bangkok', '2025-01-01', '2025-01-31', 'stampingFiles', 30, 'Winner: 3D2N Bangkok Trip\nRunner-up: RM2,000 cash', TRUE),

(4, 1, 'Agent Challenge Q1 2025', 'Quarterly', 'Top individual agents by file introductions', '2025-01-01', '2025-03-31', 'totalFiles', 50, 'Top 3 agents win RM3,000, RM2,000, RM1,000', TRUE),

(5, 1, 'Revenue Challenge Q2 2025', 'Quarterly', 'Highest total revenue generated', '2025-04-01', '2025-06-30', 'revenue', 500000, 'Champion: RM8,000\nRunner-up: RM5,000\nThird: RM3,000', FALSE),

-- ============================================
-- ASIAH & HISAM (Company 2) - 3 Challenges
-- ============================================
(6, 2, 'Q1 2025 Best Agency', 'Quarterly', 'Top agency in Q1 2025 by total files', '2025-01-01', '2025-03-31', 'totalFiles', 50, 'Winner: RM4,000\nRunner-up: RM2,000', TRUE),

(7, 2, 'Monthly Agent Challenge - Jan 2025', 'Monthly', 'Best performing agent in January', '2025-01-01', '2025-01-31', 'totalFiles', 20, 'Winner: RM1,500\nRunner-up: RM800', TRUE),

(8, 2, 'Travel Challenge - Penang March 2025', 'Monthly', 'Most stamping files wins Penang trip', '2025-03-01', '2025-03-31', 'stampingFiles', 15, 'Winner: 3D2N Penang Trip + RM1,000', TRUE);

SELECT '✅ Challenges seeded (8 records)!' AS Status;

-- ============================================
-- CHALLENGE PARTICIPANTS
-- ============================================

-- Q1 2025 Agency Challenge (Rubix) - All 10 agencies participate
INSERT INTO challenge_participants (challengeId, participantType, agencyId, agentId) VALUES
(1, 'agency', 1, NULL),
(1, 'agency', 2, NULL),
(1, 'agency', 3, NULL),
(1, 'agency', 4, NULL),
(1, 'agency', 5, NULL),
(1, 'agency', 6, NULL),
(1, 'agency', 7, NULL),
(1, 'agency', 8, NULL),
(1, 'agency', 9, NULL),
(1, 'agency', 10, NULL);

-- Merdeka Challenge 2025 (Rubix) - Top 5 agencies
INSERT INTO challenge_participants (challengeId, participantType, agencyId, agentId) VALUES
(2, 'agency', 1, NULL),
(2, 'agency', 2, NULL),
(2, 'agency', 3, NULL),
(2, 'agency', 5, NULL),
(2, 'agency', 4, NULL);

-- Travel Challenge January 2025 (Rubix) - 6 agencies
INSERT INTO challenge_participants (challengeId, participantType, agencyId, agentId) VALUES
(3, 'agency', 1, NULL),
(3, 'agency', 2, NULL),
(3, 'agency', 3, NULL),
(3, 'agency', 4, NULL),
(3, 'agency', 5, NULL),
(3, 'agency', 8, NULL);

-- Agent Challenge Q1 2025 (Rubix) - Top 7 agents
INSERT INTO challenge_participants (challengeId, participantType, agencyId, agentId) VALUES
(4, 'agent', NULL, 1),
(4, 'agent', NULL, 2),
(4, 'agent', NULL, 3),
(4, 'agent', NULL, 4),
(4, 'agent', NULL, 5),
(4, 'agent', NULL, 6),
(4, 'agent', NULL, 7);

-- Asiah & Hisam - Q1 Agency Challenge - All 8 agencies
INSERT INTO challenge_participants (challengeId, participantType, agencyId, agentId) VALUES
(6, 'agency', 11, NULL),
(6, 'agency', 12, NULL),
(6, 'agency', 13, NULL),
(6, 'agency', 14, NULL),
(6, 'agency', 15, NULL),
(6, 'agency', 16, NULL),
(6, 'agency', 17, NULL),
(6, 'agency', 18, NULL);

-- Asiah & Hisam - Monthly Agent Challenge - Top 6 agents
INSERT INTO challenge_participants (challengeId, participantType, agencyId, agentId) VALUES
(7, 'agent', NULL, 13),
(7, 'agent', NULL, 14),
(7, 'agent', NULL, 15),
(7, 'agent', NULL, 16),
(7, 'agent', NULL, 17),
(7, 'agent', NULL, 18);

SELECT '✅ Challenge participants seeded (43 records)!' AS Status;

-- ============================================
-- CHALLENGE RESULTS (Sample Data)
-- ============================================

-- Q1 2025 Agency Challenge (Rubix) - Current standings
INSERT INTO challenge_results (challengeId, participantType, agencyId, agentId, totalFiles, completedFiles, stampingFiles, totalRevenue, ranking, score) VALUES
(1, 'agency', 3, NULL, 32, 28, 15, 125000.00, 1, 32),
(1, 'agency', 1, NULL, 25, 22, 12, 98000.00, 2, 25),
(1, 'agency', 5, NULL, 22, 20, 10, 87500.00, 3, 22),
(1, 'agency', 2, NULL, 18, 16, 8, 72000.00, 4, 18),
(1, 'agency', 4, NULL, 15, 13, 7, 60000.00, 5, 15),
(1, 'agency', 6, NULL, 12, 10, 5, 48000.00, 6, 12),
(1, 'agency', 7, NULL, 8, 7, 3, 32000.00, 7, 8),
(1, 'agency', 8, NULL, 10, 9, 4, 40000.00, 8, 10),
(1, 'agency', 9, NULL, 14, 12, 6, 56000.00, 9, 14),
(1, 'agency', 10, NULL, 11, 10, 5, 44000.00, 10, 11);

-- Agent Challenge Q1 2025 (Rubix)
INSERT INTO challenge_results (challengeId, participantType, agencyId, agentId, totalFiles, completedFiles, stampingFiles, totalRevenue, ranking, score) VALUES
(4, 'agent', NULL, 1, 45, 40, 20, 180000.00, 1, 45),
(4, 'agent', NULL, 2, 38, 35, 18, 152000.00, 2, 38),
(4, 'agent', NULL, 3, 32, 30, 15, 128000.00, 3, 32),
(4, 'agent', NULL, 4, 28, 26, 12, 112000.00, 4, 28),
(4, 'agent', NULL, 5, 25, 23, 10, 100000.00, 5, 25),
(4, 'agent', NULL, 6, 22, 20, 9, 88000.00, 6, 22),
(4, 'agent', NULL, 7, 20, 18, 8, 80000.00, 7, 20);

-- Asiah & Hisam Q1 Agency Challenge
INSERT INTO challenge_results (challengeId, participantType, agencyId, agentId, totalFiles, completedFiles, stampingFiles, totalRevenue, ranking, score) VALUES
(6, 'agency', 11, NULL, 16, 14, 8, 64000.00, 1, 16),
(6, 'agency', 12, NULL, 13, 11, 7, 52000.00, 2, 13),
(6, 'agency', 13, NULL, 11, 10, 6, 44000.00, 3, 11),
(6, 'agency', 14, NULL, 9, 8, 4, 36000.00, 4, 9),
(6, 'agency', 15, NULL, 8, 7, 4, 32000.00, 5, 8),
(6, 'agency', 16, NULL, 7, 6, 3, 28000.00, 6, 7),
(6, 'agency', 17, NULL, 6, 5, 2, 24000.00, 7, 6),
(6, 'agency', 18, NULL, 5, 4, 2, 20000.00, 8, 5);

-- Asiah & Hisam Agent Challenge
INSERT INTO challenge_results (challengeId, participantType, agencyId, agentId, totalFiles, completedFiles, stampingFiles, totalRevenue, ranking, score) VALUES
(7, 'agent', NULL, 13, 30, 28, 15, 120000.00, 1, 30),
(7, 'agent', NULL, 14, 24, 22, 12, 96000.00, 2, 24),
(7, 'agent', NULL, 15, 21, 19, 10, 84000.00, 3, 21),
(7, 'agent', NULL, 16, 18, 16, 8, 72000.00, 4, 18),
(7, 'agent', NULL, 17, 16, 14, 7, 64000.00, 5, 16),
(7, 'agent', NULL, 18, 12, 10, 5, 48000.00, 6, 12);

SELECT '✅ Challenge results seeded (31 records)!' AS Status;

-- Show challenge summary
SELECT
  ch.id,
  c.name AS company,
  ch.challengeName,
  ch.challengeType,
  ch.startDate,
  ch.endDate,
  ch.targetMetric,
  ch.isActive,
  COUNT(DISTINCT cp.id) AS participants
FROM challenges ch
JOIN companies c ON ch.companyId = c.id
LEFT JOIN challenge_participants cp ON ch.id = cp.challengeId
GROUP BY ch.id, c.name, ch.challengeName, ch.challengeType, ch.startDate, ch.endDate, ch.targetMetric, ch.isActive
ORDER BY ch.companyId, ch.startDate DESC;

-- Show leaderboard for Q1 2025 Agency Challenge (Ace Law Firm)
SELECT
  cr.ranking,
  a.agencyName,
  cr.totalFiles AS files,
  cr.completedFiles AS completed,
  cr.stampingFiles AS stamping,
  CONCAT('RM ', FORMAT(cr.totalRevenue, 2)) AS revenue
FROM challenge_results cr
JOIN agencies a ON cr.agencyId = a.id
WHERE cr.challengeId = 1
ORDER BY cr.ranking;
