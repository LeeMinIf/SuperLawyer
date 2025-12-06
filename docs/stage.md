const TIMELINES = {
            conveyancing: [
                { id: 1, title: 'Initial File Opening & Setup', description: 'The law firm opens the case file, assigns it internally, contacts the client, and begins preparing documents including early drafting.' },
                { id: 2, title: 'Consent & MOT Prep', description: 'The firm applies for necessary consents like developer consent, PR1MA consent, or prepares for transfer of ownership (MOT).'},
                { id: 3, title: 'Agreement Execution', description: 'All parties (buyer, seller, borrower) sign the Sale and Purchase Agreement (SPA) and Loan Agreement (LA), which are then stamped.'},
                { id: 4, title: 'Developer & SPA Solicitor Correspondence', description: 'The firm communicates with the developer or liquidator to obtain required property documents such as Letter of No Objection (LONO) or Redemption Statement (RS).'},
                { id: 5, title: 'Loan Agreement Execution', description: 'The firm finalizes execution of the Loan Agreement and submits it as per the bank’s legal documentation process.'},
                { id: 6, title: 'FA Stamping', description: 'Stamp duty for the Facility Agreement is paid and the stamped documents are forwarded to the lending bank.'},
                { id: 7, title: 'Consent & Low-Cost Application', description: 'Applications for developer consent and low-cost housing approvals are submitted and monitored.'},
                { id: 8, title: 'Kaveat Registration', description: 'The firm registers a caveat on behalf of the bank to protect the bank’s interest in the property.'},
                { id: 9, title: 'Redeem Preparation', description: 'The firm compiles all necessary documents to allow the buyer’s bank to redeem (settle) the seller’s outstanding loan.'},
                { id: 10, title: 'Redeem Execution', description: 'The buyer’s bank disburses the redemption sum to the seller’s bank to remove the existing charge.'},
                { id: 11, title: 'Discharge of Charge Process', description: 'The seller’s bank provides discharge documents, and the firm ensures they are received and forwarded for title updates.'},
                { id: 12, title: 'Stamp Duty & Adjudication', description: 'Stamp duty for transfer documents (Form 16A/16N, DRR) is calculated, paid, and documents are stamped.'},
                { id: 13, title: 'Blanket Consent & PA', description: 'The firm obtains blanket consent from the developer and files additional documents like Power of Attorney.'},
                { id: 14, title: 'Land Office Presentation', description: 'The complete set of title transfer documents is presented to the Land Office for official processing.'},
                { id: 15, title: 'Bank Payment Processing (BPP)', description: 'The firm advises the bank to prepare the final disbursement (BPP) to the seller after presentation.'},
                { id: 16, title: 'Bank Disbursement BPP', description: 'The buyer’s bank releases the balance purchase price to the seller and confirms it to the firm.'},
                { id: 17, title: 'Finalization & Vacant Possession', description: 'The firm arranges for vacant possession (handover of keys) and sends original documents for safekeeping.'}
            ],
            pot_poc: [
                { id: 1, title: 'REQUEST DOCS (CLIENT)', description: 'Requesting initial documents from the client to begin the process.' },
                { id: 2, title: 'DRAFTING DOCS & SET APPOINTMENT', description: 'Preparing all necessary legal documents and scheduling an appointment for signing.' },
                { id: 3, title: 'SIGNING', description: 'All relevant parties are signing the legal documents.' },
                { id: 4, title: 'SUBMIT EXECUTION MOT (DEV)', description: 'Submitting the executed Memorandum of Transfer (MOT) to the developer.' },
                { id: 5, title: 'SUBMIT EXECUTION MOC (BANK)', description: 'Submitting the executed Memorandum of Charge (MOC) to the bank.' },
                { id: 6, title: 'REQUEST ORI TITLE (DEV)', description: 'Requesting the original title document from the developer.' },
                { id: 7, title: 'REQUEST SETTLEMENT OF LEGAL FEES, QUIT RENT & ASSESEMENT', description: 'Requesting final payment for legal fees and settlement of quit rent and assessment taxes.' },
                { id: 8, title: 'STAMPING LHDN (14A & 16A)', description: 'Getting the transfer (14A) and charge (16A) forms stamped by the Inland Revenue Board (LHDN).' },
                { id: 9, title: 'REQUEST ORIGINAL FA (BANK)', description: 'Requesting the original Facility Agreement from the financing bank.' },
                { id: 10, title: 'PRESENTATION / REGISTRATION LAND OFFICE', description: 'Presenting all stamped documents to the Land Office for official registration of transfer and charge.' },
                { id: 11, 'title': 'SAFEKEEPING', description: 'Placing all original and registered documents into secure storage.' },
                { id: 15, 'title': 'COMPLETED', description: 'The entire process is complete and the file is closed.' }
            ],
            civil_syariah: [
                { id: 1, title: 'File Registered', description: 'The case has been registered in our system. Specific timeline will be shown based on case type.' }
            ],
            small_estate: [
                { id: 1, title: 'Meeting Determination & Appointment Confirmation', description: 'Initial meeting with the client to understand the issue, discuss strategy, and confirm our appointment.' },
                { id: 2, title: 'Submission of Final & Complete Documents', description: 'Collection of all necessary and final documents from the client and heirs.' },
                { id: 3, title: 'Drafting, System Entry & Filing', description: 'Preparing drafts (Form A), entering details into the system (Myland), and filing the application.' },
                { id: 4, title: 'Draft Review & Confirmation by Client', description: 'Client and heirs review and confirm the accuracy of the prepared drafts.' },
                { id: 5, title: 'Follow-up on Hearing Date (Recurring)', description: 'Contacting the registrar every 2 weeks to check for the hearing date status.' },
                { id: 6, title: 'Receive Hearing Date via Land Office System', description: 'The hearing date is officially received and recorded from the Land Office system.' },
                { id: 7, title: 'Completing Attendance Docs & Oath Affirmation', description: 'Preparing attendance forms and Commissioner for Oaths affirmations for the heirs.' },
                { id: 8, title: 'Small Estate Hearing', description: 'Attending the hearing, bringing all supporting documents and original assets for the magistrate.' },
                { id: 9, title: 'Payment of Order', description: 'Making the required payment for the official order at the Land Office.' },
                { id: 10, title: 'Order Stamping & Confirmation by Land Office', description: 'Receiving the stamped and officially recognized order, then delivering it to the client.' }
            ],
            order_for_sale: [
                { id: 1, title: 'Meeting Determination & Appointment Confirmation', description: 'Initial meeting with the client to understand the case, strategize, and confirm our appointment.' },
                { id: 2, title: 'Submission of Final & Complete Documents', description: 'Collection of all necessary and final documents from the client and heirs.' },
                { id: 3, title: 'Drafting, System Entry & Filing', description: 'Reviewing documents, drafting the summons and all affidavits, and filing with the court.' },
                { id: 4, title: 'Draft Review & Confirmation by Client', description: 'Client reviews and confirms all court documents and affidavits before they are finalized and filed.' },
                { id: 5, title: 'Follow-up on Hearing Date (Recurring)', description: 'Checking the court system every 2 weeks for the updated hearing schedule.' },
                { id: 6, title: 'Receive Hearing Date via Court System', description: 'The official hearing date is received and recorded from the court system.' },
                { id: 7, title: 'First Hearing at Court', description: 'Lawyer appears before the magistrate/judge to receive further directions from the court.' },
                { id: 8, title: 'Hearing for Order for Sale Application', description: 'Lawyer presents the application, bringing all supporting documents for the court\'s decision.' },
                { id: 9, title: 'Drafting of Order & Payment', description: 'Preparing the draft order for the court and making the necessary payment.' },
                { id: 10, title: 'Order Stamping & Confirmation by Court', description: 'Receiving the officially sealed order from the court and proceeding with the subsequent sale process.' }
            ],
            letter_of_demand: [
                { id: 1, title: 'Meeting & Appointment Confirmation', description: 'Initial meeting with the client to understand the issue, review facts, and confirm our appointment.' },
                { id: 2, title: 'Submission of Complete Documents', description: 'Gathering all relevant and final documents from the client.' },
                { id: 3, title: 'Drafting Preparation', description: 'Preparing the draft Letter of Demand based on the documents and case facts.' },
                { id: 4, title: 'Draft Review & Confirmation by Client', description: 'The client reviews and approves the final draft of the Letter of Demand.' },
                { id: 5, title: 'Service to the Demanded Party', description: 'Sending the official letter to the party from whom payment or action is being demanded.' },
                { id: 6, title: 'Monitor for Reply (If any)', description: 'Awaiting a response from the demanded party; may involve negotiations or settlement discussions.' },
                { id: 7, title: 'File Closure or Further Legal Action', description: 'Closing the file if the matter is resolved, or proceeding with further legal action if required.' }
            ]
        };