-- ============================================
-- NEW FILE INTAKE FOR PIC CONVEY TESTING
-- Created by: Front Desk (David)
-- Assigned to: Hadi Convey PIC (pic.convey@rubix.com)
-- Company: Rubix (ID: 1)
-- ============================================

USE super_lawyer;

-- ============================================
-- 1. INSERT NEW CLIENT - NURUL AINA BINTI ISMAIL
-- ============================================
INSERT INTO clients (
  name,
  nric,
  phone,
  email,
  address,
  companyId
) VALUES (
  'Nurul Aina binti Ismail',
  '920825-14-6789',
  '+60198765432',
  'nurul.aina@email.com',
  'No 18, Jalan Kenanga 5/2, Taman Bunga Raya, 47000 Petaling Jaya, Selangor',
  1
);

SET @newClientId = LAST_INSERT_ID();
SELECT CONCAT('✅ Created Client ID: ', @newClientId) as result;

-- ============================================
-- 2. INSERT PROPERTY
-- ============================================
INSERT INTO properties (
  propertyAddress,
  propertyType,
  unitNo,
  developerName,
  purchasePrice,
  loanAmount,
  markupPrice,
  consent,
  title,
  titleType,
  companyId
) VALUES (
  'Unit B-22-05, Residensi Harmony, Jalan Harmony 3, Taman Sri Gombak, 53100 Kuala Lumpur',
  'Condominium',
  'B-22-05',
  'Harmony Properties Sdn Bhd',
  550000.00,
  450000.00,
  NULL,
  'Approved',
  'Pending',
  'Strata',
  1
);

SET @newPropertyId = LAST_INSERT_ID();
SELECT CONCAT('✅ Created Property ID: ', @newPropertyId) as result;

-- ============================================
-- 3. INSERT FINANCIAL
-- ============================================
INSERT INTO financials (
  totalQuotation,
  legalFees,
  disbursement,
  sst,
  stampDuty,
  balanceUnpaid,
  paidToDate,
  statusPayment,
  companyId
) VALUES (
  9500.00,
  5500.00,
  2200.00,
  528.00,
  1272.00,
  9500.00,
  0.00,
  'Pending',
  1
);

SET @newFinancialId = LAST_INSERT_ID();
SELECT CONCAT('✅ Created Financial ID: ', @newFinancialId) as result;

-- ============================================
-- 4. INSERT FILE (SPA TYPE - FOR CONVEYANCING)
-- ============================================
INSERT INTO files (
  refNumber,
  fileType,
  fileStatus,
  dof,
  handoverDate,
  clientId,
  propertyId,
  financialId,
  picId,
  submittedToPIC,
  submittedDate,
  fileFrom,
  internalIntroducer,
  typeOfCase,
  pairingFile,
  year,
  sourceSheet,
  department,
  actingFor,
  bank,
  bankBranch,
  agentBanker,
  agencyBank,
  loanSolicitor,
  purchaserSolicitor,
  vendorSolicitor,
  dateReceivedLI,
  dateClosedFile,
  spaDate,
  completionDate,
  estimatedCompDate,
  currentStageId,
  companyId
) VALUES (
  'RBX/SPA/2025/07/001',
  'SPA',
  'Active',
  CURDATE(),
  NULL,
  @newClientId,
  @newPropertyId,
  @newFinancialId,
  11, -- PIC Convey (Hadi)
  FALSE, -- Not yet submitted - PIC needs to submit
  NULL,
  'Walk-in',
  'Sarah Marketing Manager',
  'Purchase',
  NULL,
  2025,
  'Manual Entry',
  'Conveyancing',
  'Purchaser',
  'CIMB Bank',
  'CIMB Damansara Branch',
  'Farah Nadia',
  'CIMB Bank Berhad',
  NULL,
  NULL,
  'Lim & Partners',
  NULL,
  NULL,
  DATE_ADD(CURDATE(), INTERVAL -5 DAY),
  NULL,
  DATE_ADD(CURDATE(), INTERVAL 90 DAY),
  NULL,
  1
);

SET @newFileId = LAST_INSERT_ID();
SELECT CONCAT('✅ Created File ID: ', @newFileId, ' - Ref: RBX/SPA/2025/07/001') as result;

-- ============================================
-- 5. LOG ACTIVITY
-- ============================================
INSERT INTO activity_logs (
  userId,
  action,
  entityType,
  entityId,
  details,
  createdAt
) VALUES (
  8, -- Front Desk User (David)
  'create_file',
  'file',
  @newFileId,
  JSON_OBJECT(
    'refNumber', 'RBX/SPA/2025/07/001',
    'fileType', 'SPA',
    'clientName', 'Nurul Aina binti Ismail',
    'assignedTo', 'Hadi Convey PIC'
  ),
  NOW()
);

SELECT '✅ Activity logged' as result;

-- ============================================
-- SUMMARY
-- ============================================
SELECT '
╔══════════════════════════════════════════════════════════════╗
║          ✅ FILE INTAKE CREATED SUCCESSFULLY!               ║
╠══════════════════════════════════════════════════════════════╣
║ 📋 Ref Number: RBX/SPA/2025/07/001                           ║
║ 👤 Client: Nurul Aina binti Ismail                           ║
║ 🏠 Property: Residensi Harmony (Unit B-22-05)                ║
║ 💰 Purchase Price: RM 550,000.00                             ║
║ 🏦 Loan Amount: RM 450,000.00                                ║
║ 📊 Total Quotation: RM 9,500.00                              ║
║ 👨‍💼 Assigned PIC: Hadi Convey PIC (pic.convey@rubix.com)      ║
║ ⚠️  Status: NOT SUBMITTED YET                                ║
║                                                              ║
║ 🔥 READY FOR TESTING!                                        ║
║ ➡️  Login as pic.convey@rubix.com                            ║
║ ➡️  Go to "My Files" page                                    ║
║ ➡️  Click "Submit File to Start Stages"                      ║
║ ➡️  Then update stages in "Update Stages" page              ║
╚══════════════════════════════════════════════════════════════╝
' as SUMMARY;

-- Verify the data
SELECT
  f.id AS FileID,
  f.refNumber AS RefNumber,
  c.name AS ClientName,
  f.fileType AS FileType,
  f.fileStatus AS Status,
  f.submittedToPIC AS IsSubmitted,
  u.name AS AssignedPIC,
  p.propertyAddress AS Property,
  fin.totalQuotation AS Quotation,
  fin.balanceUnpaid AS Balance
FROM files f
LEFT JOIN clients c ON f.clientId = c.id
LEFT JOIN users u ON f.picId = u.id
LEFT JOIN properties p ON f.propertyId = p.id
LEFT JOIN financials fin ON f.financialId = fin.id
WHERE f.id = @newFileId;
