-- ============================================
-- SEED: CLIENTS
-- Clients belong to companies (companyId foreign key)
-- ============================================

USE super_lawyer;

INSERT INTO clients (id, name, nric, phone, address, email, companyId) VALUES

-- Ace Law Firm clients (Company 1)
(1, 'Ahmad bin Abdullah', '850101-01-1234', '012-3456789', '123 Jalan Bukit, Kuala Lumpur', 'ahmad@email.com', 1),
(2, 'Siti Nurhaliza binti Hassan', '900505-02-5678', '013-9876543', '456 Taman Melawati, Selangor', 'siti@email.com', 1),
(3, 'Tan Wei Ming', '880808-10-9876', '014-5555666', '789 Jalan Ipoh, Kuala Lumpur', 'tanwm@email.com', 1),
(4, 'Rajesh Kumar', '920303-12-3456', '016-7778888', '321 Brickfields, Kuala Lumpur', 'rajesh@email.com', 1),
(5, 'Nurul Izzah binti Ismail', '950201-11-2222', '018-4445555', '200 Damansara Heights, Selangor', 'nurul@email.com', 1),

-- Legal Solutions clients (Company 2)
(6, 'Lee Chong Wei', '820612-08-1111', '017-2223333', '100 Jalan Sultan, Petaling Jaya', 'lcw@email.com', 2),
(7, 'David Lim', '870707-14-3333', '019-6667777', '300 Jalan Ampang, Kuala Lumpur', 'davidlim@email.com', 2),
(8, 'Priya Ramesh', '910404-05-4444', '011-8889999', '400 Mont Kiara, Kuala Lumpur', 'priya@email.com', 2),

-- Justice Partners clients (Company 3)
(9, 'Wong Kar Wai', '780303-10-5555', '012-111222', '500 Jalan Gasing, Petaling Jaya', 'wkw@email.com', 3),
(10, 'Fatimah Zahra', '920505-12-6666', '013-333444', '600 Bandar Utama, Selangor', 'fatimah@email.com', 3);

SELECT '✅ Clients seeded!' AS Status;
SELECT cl.*, c.name AS company_name
FROM clients cl
JOIN companies c ON cl.companyId = c.id
ORDER BY cl.companyId, cl.id;
