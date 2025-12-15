-- ============================================
-- SEED: PROPERTIES
-- Properties are linked to files (not directly to companies)
-- ============================================

USE super_lawyer;

INSERT INTO properties (
  id, propertyAddress, propertyType, developerName, unitNo,
  purchasePrice, loanAmount, projectName, title, markupPrice, titleType
) VALUES
-- Ace Law Firm properties
(1, '123 Taman Harmoni, Kuala Lumpur', 'Apartment', 'Harmoni Developments', 'A-12-05', 550000.00, 440000.00, 'Harmoni Heights', 'Strata Title', NULL, 'Residential'),
(2, '456 Bandar Sejahtera, Selangor', 'Terrace House', 'Sejahtera Builders', '45', 750000.00, 600000.00, 'Sejahtera Gardens', 'Individual Title', NULL, 'Residential'),
(3, '789 Kota Bahagia, Petaling Jaya', 'Semi-D', 'Bahagia Properties', '12', 1200000.00, 960000.00, 'Bahagia Residences', 'Master Title', NULL, 'Residential'),
(4, 'Lot 100, Jalan Industri, Shah Alam', 'Factory', NULL, NULL, 2500000.00, 2000000.00, 'Shah Alam Industrial Park', 'Industrial Title', NULL, 'Commercial'),

-- Legal Solutions properties
(5, '200 Kondominium Megah, Kuala Lumpur', 'Condo', 'Megah Developers', 'B-15-10', 850000.00, 680000.00, 'Megah Towers', 'Strata Title', NULL, 'Residential'),
(6, '300 Taman Setia, Subang Jaya', 'Terrace House', 'Setia Group', '78', 680000.00, 544000.00, 'Setia Eco Park', 'Individual Title', NULL, 'Residential'),

-- Justice Partners properties
(7, '500 Pangsapuri Gemilang, Petaling Jaya', 'Apartment', 'Gemilang Builders', 'C-05-08', 420000.00, 336000.00, 'Gemilang Residence', 'Strata Title', NULL, 'Residential');

SELECT '✅ Properties seeded!' AS Status;
SELECT * FROM properties;
