-- ============================================
-- SEED: FINANCIALS
-- Financial records linked to files (1-to-1 relationship)
-- ============================================

USE super_lawyer;

INSERT INTO financials (
  id, totalQuotation, legalFees, subsidiaryFees, disbursement,
  sst, stampDuty, paidToDate, balanceUnpaid, statusPayment, remarks
) VALUES
(1, 15000.00, 8000.00, 2000.00, 1500.00, 600.00, 2900.00, 10000.00, 5000.00, 'Partial', 'Awaiting final payment'),
(2, 20000.00, 10000.00, 3000.00, 2000.00, 800.00, 4200.00, 20000.00, 0.00, 'Paid', 'Fully settled'),
(3, 25000.00, 12000.00, 4000.00, 2500.00, 1000.00, 5500.00, 15000.00, 10000.00, 'Partial', 'Payment plan agreed'),
(4, 30000.00, 15000.00, 5000.00, 3000.00, 1200.00, 5800.00, 0.00, 30000.00, 'Unpaid', 'Invoice sent'),
(5, 18000.00, 9000.00, 2500.00, 1800.00, 720.00, 3980.00, 18000.00, 0.00, 'Paid', 'Completed'),
(6, 22000.00, 11000.00, 3500.00, 2200.00, 880.00, 4420.00, 12000.00, 10000.00, 'Partial', 'Follow up required'),
(7, 12000.00, 6000.00, 1500.00, 1000.00, 480.00, 3020.00, 8000.00, 4000.00, 'Partial', 'Client requested installment');

SELECT '✅ Financials seeded!' AS Status;
SELECT * FROM financials;
