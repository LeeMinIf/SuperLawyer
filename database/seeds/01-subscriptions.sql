-- ============================================
-- SEED: SUBSCRIPTIONS
-- Subscription plans with module access control
-- ============================================

USE super_lawyer;

INSERT INTO subscriptions (
  id, moduleMarketing, moduleConvey, moduleLitigation,
  moduleAccounts, moduleHR, maxUsers, maxFiles, isActive
) VALUES
(1, TRUE, TRUE, TRUE, TRUE, TRUE, 50, 10000, TRUE), -- Enterprise plan (all 5 modules)
(2, TRUE, TRUE, FALSE, TRUE, FALSE, 20, 5000, TRUE), -- Professional plan (Marketing, Conveyancing, Accounts)
(3, TRUE, TRUE, FALSE, FALSE, FALSE, 10, 1000, TRUE); -- Starter plan (Marketing, Conveyancing only)

SELECT '✅ Subscriptions seeded!' AS Status;
SELECT * FROM subscriptions;
