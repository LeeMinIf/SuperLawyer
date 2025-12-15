-- ============================================
-- SEED: COMPANIES
-- Law firm companies (RUBIX is NOT a company - it's SuperAdmin)
-- ============================================

USE super_lawyer;

-- NOTE: RUBIX is the SuperAdmin organization, NOT a company
-- SuperAdmin users have companyId = NULL

INSERT INTO companies (id, name, subscriptionId) VALUES
(1, 'Ace Law Firm', 1), -- Enterprise plan (all 5 modules)
(2, 'Legal Solutions Sdn Bhd', 2), -- Professional plan
(3, 'Justice Partners', 3); -- Starter plan

SELECT '✅ Companies seeded!' AS Status;
SELECT c.*, s.moduleMarketing, s.moduleConvey, s.moduleLitigation, s.moduleAccounts, s.moduleHR
FROM companies c
JOIN subscriptions s ON c.subscriptionId = s.id;
