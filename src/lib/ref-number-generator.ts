/**
 * Reference Number Generator
 * Generates reference numbers based on configured format templates
 *
 * Format placeholders:
 * {PREFIX} - Company prefix (law firm shortName)
 * {TYPE} - File type (SPA, LOAN, etc.)
 * {NUM:03} - Sequential number with padding (001, 002, etc.)
 * {NUM} - Sequential number without padding
 * {MONTH} - Current month (01-12)
 * {YEAR:2} - Year (last 2 digits: 24, 25)
 * {YEAR:4} - Year (4 digits: 2024, 2025)
 * {MANAGER} - Manager initials (IAM, VIE, QIST, etc.)
 * {AUTO} - Literal "AUTO"
 *
 * Example template: {PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/{MANAGER}
 * Result: AHS/SPA/1/1-26/IAM
 */

import { query, execute } from './db';

interface RefNumberConfig {
  id: number;
  fileType: string;
  formatTemplate: string;
  autoGenerate: boolean;
  nextNumber: number;
  resetPeriod: 'YEARLY' | 'MONTHLY' | 'NEVER';
  lastResetDate: Date | null;
}

/**
 * Generate reference number for a file
 * @param companyId - Company ID
 * @param fileType - File type (SPA, LOAN, etc.)
 * @param lawFirmShortName - Law firm short name (e.g., "AHS", "SANCO")
 * @param managerInitials - Manager initials (e.g., "IAM", "VIE", "QIST")
 * @returns Generated reference number or null if manual entry required
 */
export async function generateRefNumber(
  companyId: number,
  fileType: string,
  lawFirmShortName: string,
  managerInitials?: string
): Promise<string | null> {
  try {
    // Determine the base file type for config lookup
    // For bank-specific LOAN types (RHBANK, LPSSA, etc.), use 'LOAN' config
    const LOAN_BANK_TYPES = ['LPSSA', 'RHBANK', 'CIMB', 'MAYBANK', 'PUBLIC', 'AMBANK', 'HONG LEONG', 'OCBC', 'UOB', 'AFFIN', 'BSN', 'AGRO', 'MBSB'];
    const isLoanBankType = LOAN_BANK_TYPES.includes(fileType.toUpperCase());
    const configFileType = isLoanBankType ? 'LOAN' : fileType;
    // fileType is kept as-is for display in the ref number (e.g., RHBANK)

    // Get config for this file type
    const configs = await query(`
      SELECT id, fileType, format AS formatTemplate, autoGenerate, nextNumber, resetPeriod, lastResetDate
      FROM ref_number_config
      WHERE companyId = ? AND fileType = ?
      LIMIT 1
    `, [companyId, configFileType]) as RefNumberConfig[];

    if (configs.length === 0) {
      throw new Error(`No reference number config found for file type: ${fileType}`);
    }

    const config = configs[0];

    // If not auto-generate, return null (manual entry required)
    if (!config.autoGenerate) {
      return null;
    }

    // Check if counter needs to be reset based on resetPeriod
    const needsReset = await checkAndResetCounter(config);

    let nextNumber = config.nextNumber;
    if (needsReset) {
      nextNumber = 1;
    }

    // Build reference number from template
    const refNumber = buildRefNumber(
      config.formatTemplate,
      lawFirmShortName,
      fileType,
      nextNumber,
      managerInitials
    );

    // Increment nextNumber for next file
    await execute(`
      UPDATE ref_number_config
      SET nextNumber = nextNumber + 1,
          lastResetDate = ${needsReset ? 'NOW()' : 'lastResetDate'}
      WHERE id = ?
    `, [config.id]);

    return refNumber;
  } catch (error) {
    console.error('Error generating ref number:', error);
    throw error;
  }
}

/**
 * Check if counter needs to be reset based on resetPeriod
 * @param config - Reference number config
 * @returns True if counter should be reset
 */
async function checkAndResetCounter(config: RefNumberConfig): Promise<boolean> {
  if (config.resetPeriod === 'NEVER') {
    return false;
  }

  if (!config.lastResetDate) {
    return true; // First time, needs reset
  }

  const now = new Date();
  const lastReset = new Date(config.lastResetDate);

  if (config.resetPeriod === 'YEARLY') {
    // Reset if year changed
    return now.getFullYear() > lastReset.getFullYear();
  }

  if (config.resetPeriod === 'MONTHLY') {
    // Reset if month or year changed
    return (
      now.getFullYear() > lastReset.getFullYear() ||
      (now.getFullYear() === lastReset.getFullYear() && now.getMonth() > lastReset.getMonth())
    );
  }

  return false;
}

/**
 * Build reference number from format template
 * @param template - Format template string
 * @param prefix - Law firm short name
 * @param fileType - File type
 * @param sequenceNumber - Sequential number
 * @param managerInitials - Manager initials
 * @returns Built reference number
 */
function buildRefNumber(
  template: string,
  prefix: string,
  fileType: string,
  sequenceNumber: number,
  managerInitials?: string
): string {
  const now = new Date();

  let result = template;

  // Replace {PREFIX}
  result = result.replace(/{PREFIX}/g, prefix);

  // Replace {TYPE}
  result = result.replace(/{TYPE}/g, fileType);

  // Replace {NUM:XX} with padded number
  result = result.replace(/{NUM:(\d+)}/g, (match, padding) => {
    return sequenceNumber.toString().padStart(parseInt(padding), '0');
  });

  // Replace {NUM} with plain number
  result = result.replace(/{NUM}/g, sequenceNumber.toString());

  // Replace {MONTH}
  result = result.replace(/{MONTH}/g, (now.getMonth() + 1).toString().padStart(2, '0'));

  // Replace {YEAR:2} with 2-digit year
  result = result.replace(/{YEAR:2}/g, now.getFullYear().toString().slice(-2));

  // Replace {YEAR:4} with 4-digit year
  result = result.replace(/{YEAR:4}/g, now.getFullYear().toString());

  // Replace {YEAR} with 4-digit year (default)
  result = result.replace(/{YEAR}/g, now.getFullYear().toString());

  // Replace {MANAGER}
  result = result.replace(/{MANAGER}/g, managerInitials || 'MGR');

  // Replace {AUTO}
  result = result.replace(/{AUTO}/g, 'AUTO');

  // If template ends with / and managerInitials provided, append them
  // This supports the format: AHS/SPA/1/1-26/ + IAM = AHS/SPA/1/1-26/IAM
  if (result.endsWith('/') && managerInitials && !template.includes('{MANAGER}')) {
    result = result + managerInitials;
  }

  return result;
}

/**
 * Validate format template
 * @param template - Format template string
 * @returns True if valid
 */
export function validateFormatTemplate(template: string): boolean {
  // Must contain at least {NUM} placeholder
  if (!template.includes('{NUM')) {
    return false;
  }

  // Check for valid placeholders only
  const validPlaceholders = [
    '{PREFIX}',
    '{TYPE}',
    '{NUM}',
    '{NUM:\\d+}',
    '{MONTH}',
    '{YEAR}',
    '{YEAR:2}',
    '{YEAR:4}',
    '{MANAGER}',
    '{AUTO}'
  ];

  // Extract all placeholders
  const placeholders = template.match(/{[^}]+}/g) || [];

  for (const placeholder of placeholders) {
    const isValid = validPlaceholders.some(valid => {
      if (valid.includes('\\d+')) {
        // Regex pattern validation for {NUM:XX}
        const regex = new RegExp(valid.replace('\\d+', '\\d+'));
        return regex.test(placeholder);
      }
      return valid === placeholder;
    });

    if (!isValid) {
      return false;
    }
  }

  return true;
}

/**
 * Get format template help text
 * @returns Help text for format template
 */
export function getFormatTemplateHelp(): string {
  return `
Available placeholders:
{PREFIX} - Company prefix (law firm shortName: AHS, SANCO, etc.)
{TYPE} - File type (SPA, LOAN, POT, POC, etc.)
{NUM:03} - Sequential number with padding (001, 002, 003, etc.)
{NUM} - Sequential number without padding (1, 2, 3, etc.)
{MONTH} - Current month (01-12)
{YEAR:2} - Year (last 2 digits: 24, 25, etc.)
{YEAR:4} - Year (4 digits: 2024, 2025, etc.)
{MANAGER} - Manager initials (IAM, VIE, QIST, etc.)
{AUTO} - Literal "AUTO"

Example template: {PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/{MANAGER}
Result: AHS/SPA/1/1-26/IAM

Example template: {PREFIX}-{TYPE}-{YEAR:4}-{NUM:04}
Result: SANCO-LOAN-2024-0001
  `.trim();
}
