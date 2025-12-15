-- ============================================
-- STAGE MASTERS SEED DATA
-- Based on stage.md specifications
-- ============================================

USE super_lawyer;

-- Clear existing stage data
DELETE FROM file_stages;
DELETE FROM stage_masters;

-- ============================================
-- CONVEYANCING STAGES (17 stages)
-- For SPA and LOAN file types
-- ============================================

INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, fileType, sequenceOrder) VALUES
-- Conveyancing Stages
(1, 'CONVEY-01', 'Initial File Opening & Setup', 'The law firm opens the case file, assigns it internally, contacts the client, and begins preparing documents including early drafting.', 'CONVEYANCING', 'SPA,LOAN', 1),
(1, 'CONVEY-02', 'Consent & MOT Prep', 'The firm applies for necessary consents like developer consent, PR1MA consent, or prepares for transfer of ownership (MOT).', 'CONVEYANCING', 'SPA,LOAN', 2),
(1, 'CONVEY-03', 'Agreement Execution', 'All parties (buyer, seller, borrower) sign the Sale and Purchase Agreement (SPA) and Loan Agreement (LA), which are then stamped.', 'CONVEYANCING', 'SPA,LOAN', 3),
(1, 'CONVEY-04', 'Developer & SPA Solicitor Correspondence', 'The firm communicates with the developer or liquidator to obtain required property documents such as Letter of No Objection (LONO) or Redemption Statement (RS).', 'CONVEYANCING', 'SPA,LOAN', 4),
(1, 'CONVEY-05', 'Loan Agreement Execution', 'The firm finalizes execution of the Loan Agreement and submits it as per the bank''s legal documentation process.', 'CONVEYANCING', 'LOAN', 5),
(1, 'CONVEY-06', 'FA Stamping', 'Stamp duty for the Facility Agreement is paid and the stamped documents are forwarded to the lending bank.', 'CONVEYANCING', 'LOAN', 6),
(1, 'CONVEY-07', 'Consent & Low-Cost Application', 'Applications for developer consent and low-cost housing approvals are submitted and monitored.', 'CONVEYANCING', 'SPA,LOAN', 7),
(1, 'CONVEY-08', 'Kaveat Registration', 'The firm registers a caveat on behalf of the bank to protect the bank''s interest in the property.', 'CONVEYANCING', 'LOAN', 8),
(1, 'CONVEY-09', 'Redeem Preparation', 'The firm compiles all necessary documents to allow the buyer''s bank to redeem (settle) the seller''s outstanding loan.', 'CONVEYANCING', 'SPA,LOAN', 9),
(1, 'CONVEY-10', 'Redeem Execution', 'The buyer''s bank disburses the redemption sum to the seller''s bank to remove the existing charge.', 'CONVEYANCING', 'SPA,LOAN', 10),
(1, 'CONVEY-11', 'Discharge of Charge Process', 'The seller''s bank provides discharge documents, and the firm ensures they are received and forwarded for title updates.', 'CONVEYANCING', 'SPA,LOAN', 11),
(1, 'CONVEY-12', 'Stamp Duty & Adjudication', 'Stamp duty for transfer documents (Form 16A/16N, DRR) is calculated, paid, and documents are stamped.', 'CONVEYANCING', 'SPA,LOAN', 12),
(1, 'CONVEY-13', 'Blanket Consent & PA', 'The firm obtains blanket consent from the developer and files additional documents like Power of Attorney.', 'CONVEYANCING', 'SPA,LOAN', 13),
(1, 'CONVEY-14', 'Land Office Presentation', 'The complete set of title transfer documents is presented to the Land Office for official processing.', 'CONVEYANCING', 'SPA,LOAN', 14),
(1, 'CONVEY-15', 'Bank Payment Processing (BPP)', 'The firm advises the bank to prepare the final disbursement (BPP) to the seller after presentation.', 'CONVEYANCING', 'SPA,LOAN', 15),
(1, 'CONVEY-16', 'Bank Disbursement BPP', 'The buyer''s bank releases the balance purchase price to the seller and confirms it to the firm.', 'CONVEYANCING', 'SPA,LOAN', 16),
(1, 'CONVEY-17', 'Finalization & Vacant Possession', 'The firm arranges for vacant possession (handover of keys) and sends original documents for safekeeping.', 'CONVEYANCING', 'SPA,LOAN', 17);

-- ============================================
-- POT/POC STAGES (11 stages)
-- Perfection of Title / Perfection of Charge
-- ============================================

INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, fileType, sequenceOrder) VALUES
(1, 'POT-01', 'Request Docs (Client)', 'Requesting initial documents from the client to begin the process.', 'POT_POC', 'POT,POC', 1),
(1, 'POT-02', 'Drafting Docs & Set Appointment', 'Preparing all necessary legal documents and scheduling an appointment for signing.', 'POT_POC', 'POT,POC', 2),
(1, 'POT-03', 'Signing', 'All relevant parties are signing the legal documents.', 'POT_POC', 'POT,POC', 3),
(1, 'POT-04', 'Submit Execution MOT (Dev)', 'Submitting the executed Memorandum of Transfer (MOT) to the developer.', 'POT_POC', 'POT,POC', 4),
(1, 'POT-05', 'Submit Execution MOC (Bank)', 'Submitting the executed Memorandum of Charge (MOC) to the bank.', 'POT_POC', 'POC', 5),
(1, 'POT-06', 'Request Ori Title (Dev)', 'Requesting the original title document from the developer.', 'POT_POC', 'POT,POC', 6),
(1, 'POT-07', 'Request Settlement of Legal Fees, Quit Rent & Assessment', 'Requesting final payment for legal fees and settlement of quit rent and assessment taxes.', 'POT_POC', 'POT,POC', 7),
(1, 'POT-08', 'Stamping LHDN (14A & 16A)', 'Getting the transfer (14A) and charge (16A) forms stamped by the Inland Revenue Board (LHDN).', 'POT_POC', 'POT,POC', 8),
(1, 'POT-09', 'Request Original FA (Bank)', 'Requesting the original Facility Agreement from the financing bank.', 'POT_POC', 'POC', 9),
(1, 'POT-10', 'Presentation / Registration Land Office', 'Presenting all stamped documents to the Land Office for official registration of transfer and charge.', 'POT_POC', 'POT,POC', 10),
(1, 'POT-11', 'Safekeeping', 'Placing all original and registered documents into secure storage.', 'POT_POC', 'POT,POC', 11),
(1, 'POT-15', 'Completed', 'The entire process is complete and the file is closed.', 'POT_POC', 'POT,POC', 15);

-- ============================================
-- SMALL ESTATE STAGES (10 stages)
-- SE - Pusaka Kecil
-- ============================================

INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, fileType, sequenceOrder) VALUES
(1, 'SE-01', 'Meeting Determination & Appointment Confirmation', 'Initial meeting with the client to understand the issue, discuss strategy, and confirm our appointment.', 'SMALL_ESTATE', 'SE', 1),
(1, 'SE-02', 'Submission of Final & Complete Documents', 'Collection of all necessary and final documents from the client and heirs.', 'SMALL_ESTATE', 'SE', 2),
(1, 'SE-03', 'Drafting, System Entry & Filing', 'Preparing drafts (Form A), entering details into the system (Myland), and filing the application.', 'SMALL_ESTATE', 'SE', 3),
(1, 'SE-04', 'Draft Review & Confirmation by Client', 'Client and heirs review and confirm the accuracy of the prepared drafts.', 'SMALL_ESTATE', 'SE', 4),
(1, 'SE-05', 'Follow-up on Hearing Date (Recurring)', 'Contacting the registrar every 2 weeks to check for the hearing date status.', 'SMALL_ESTATE', 'SE', 5),
(1, 'SE-06', 'Receive Hearing Date via Land Office System', 'The hearing date is officially received and recorded from the Land Office system.', 'SMALL_ESTATE', 'SE', 6),
(1, 'SE-07', 'Completing Attendance Docs & Oath Affirmation', 'Preparing attendance forms and Commissioner for Oaths affirmations for the heirs.', 'SMALL_ESTATE', 'SE', 7),
(1, 'SE-08', 'Small Estate Hearing', 'Attending the hearing, bringing all supporting documents and original assets for the magistrate.', 'SMALL_ESTATE', 'SE', 8),
(1, 'SE-09', 'Payment of Order', 'Making the required payment for the official order at the Land Office.', 'SMALL_ESTATE', 'SE', 9),
(1, 'SE-10', 'Order Stamping & Confirmation by Land Office', 'Receiving the stamped and officially recognized order, then delivering it to the client.', 'SMALL_ESTATE', 'SE', 10);

-- ============================================
-- ORDER FOR SALE STAGES (10 stages)
-- OFS - Perintah Jualan
-- ============================================

INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, fileType, sequenceOrder) VALUES
(1, 'OFS-01', 'Meeting Determination & Appointment Confirmation', 'Initial meeting with the client to understand the case, strategize, and confirm our appointment.', 'ORDER_FOR_SALE', 'OFS', 1),
(1, 'OFS-02', 'Submission of Final & Complete Documents', 'Collection of all necessary and final documents from the client and heirs.', 'ORDER_FOR_SALE', 'OFS', 2),
(1, 'OFS-03', 'Drafting, System Entry & Filing', 'Reviewing documents, drafting the summons and all affidavits, and filing with the court.', 'ORDER_FOR_SALE', 'OFS', 3),
(1, 'OFS-04', 'Draft Review & Confirmation by Client', 'Client reviews and confirms all court documents and affidavits before they are finalized and filed.', 'ORDER_FOR_SALE', 'OFS', 4),
(1, 'OFS-05', 'Follow-up on Hearing Date (Recurring)', 'Checking the court system every 2 weeks for the updated hearing schedule.', 'ORDER_FOR_SALE', 'OFS', 5),
(1, 'OFS-06', 'Receive Hearing Date via Court System', 'The official hearing date is received and recorded from the court system.', 'ORDER_FOR_SALE', 'OFS', 6),
(1, 'OFS-07', 'First Hearing at Court', 'Lawyer appears before the magistrate/judge to receive further directions from the court.', 'ORDER_FOR_SALE', 'OFS', 7),
(1, 'OFS-08', 'Hearing for Order for Sale Application', 'Lawyer presents the application, bringing all supporting documents for the court''s decision.', 'ORDER_FOR_SALE', 'OFS', 8),
(1, 'OFS-09', 'Drafting of Order & Payment', 'Preparing the draft order for the court and making the necessary payment.', 'ORDER_FOR_SALE', 'OFS', 9),
(1, 'OFS-10', 'Order Stamping & Confirmation by Court', 'Receiving the officially sealed order from the court and proceeding with the subsequent sale process.', 'ORDER_FOR_SALE', 'OFS', 10);

-- ============================================
-- LETTER OF DEMAND STAGES (7 stages)
-- LOD - Surat Tuntutan
-- ============================================

INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, fileType, sequenceOrder) VALUES
(1, 'LOD-01', 'Meeting & Appointment Confirmation', 'Initial meeting with the client to understand the issue, review facts, and confirm our appointment.', 'LETTER_OF_DEMAND', 'LOD', 1),
(1, 'LOD-02', 'Submission of Complete Documents', 'Gathering all relevant and final documents from the client.', 'LETTER_OF_DEMAND', 'LOD', 2),
(1, 'LOD-03', 'Drafting Preparation', 'Preparing the draft Letter of Demand based on the documents and case facts.', 'LETTER_OF_DEMAND', 'LOD', 3),
(1, 'LOD-04', 'Draft Review & Confirmation by Client', 'The client reviews and approves the final draft of the Letter of Demand.', 'LETTER_OF_DEMAND', 'LOD', 4),
(1, 'LOD-05', 'Service to the Demanded Party', 'Sending the official letter to the party from whom payment or action is being demanded.', 'LETTER_OF_DEMAND', 'LOD', 5),
(1, 'LOD-06', 'Monitor for Reply (If any)', 'Awaiting a response from the demanded party; may involve negotiations or settlement discussions.', 'LETTER_OF_DEMAND', 'LOD', 6),
(1, 'LOD-07', 'File Closure or Further Legal Action', 'Closing the file if the matter is resolved, or proceeding with further legal action if required.', 'LETTER_OF_DEMAND', 'LOD', 7);

-- ============================================
-- CIVIL/SYARIAH/LITIGATION STAGES (1 default)
-- More stages will be added based on case type
-- ============================================

INSERT INTO stage_masters (companyId, stageCode, stageName, stageDescription, category, fileType, sequenceOrder) VALUES
(1, 'LIT-01', 'File Registered', 'The case has been registered in our system. Specific timeline will be shown based on case type.', 'LITIGATION', 'Litigation', 1);

SELECT 'Stage Masters Created Successfully!' AS Status;
SELECT COUNT(*) as TotalStages, category FROM stage_masters WHERE companyId = 1 GROUP BY category;
