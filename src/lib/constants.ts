/**
 * Application Constants
 * TAT (Turn Around Time) target days for different file types
 */

/**
 * TAT Target Days by File Type
 * Defines expected completion time (in days) from Date of File (DOF) to completion
 */
export const TAT_TARGETS_DAYS = {
  'SPA': 60,           // Sale & Purchase Agreement - 60 days
  'LOAN': 45,          // Loan files - 45 days
  'POT': 90,           // Power of Attorney - 90 days
  'POC': 90,           // Probate of Court - 90 days
  'POT&POC': 90,       // Combined POT & POC - 90 days
  'Developer': 120,    // Developer files - 120 days
  'Litigation': 180,   // Litigation cases - 180 days
  'DOC/DRR': 30,       // Documentation/DRR - 30 days
  'AUCTION': 60,       // Auction files - 60 days
} as const

/**
 * Get TAT target days for a given file type
 * @param fileType - The file type
 * @returns Number of target days, or 60 (default) if file type not found
 */
export function getTATTargetDays(fileType: string): number {
  return TAT_TARGETS_DAYS[fileType as keyof typeof TAT_TARGETS_DAYS] || 60
}

/**
 * Calculate if a file is on-time based on completion time
 * @param dof - Date of File (start date)
 * @param dateClosedFile - Date file was closed
 * @param fileType - Type of file
 * @returns true if file was completed within TAT target
 */
export function isFileOnTime(
  dof: Date | string | null,
  dateClosedFile: Date | string | null,
  fileType: string
): boolean {
  if (!dof || !dateClosedFile) return false

  const startDate = typeof dof === 'string' ? new Date(dof) : dof
  const endDate = typeof dateClosedFile === 'string' ? new Date(dateClosedFile) : dateClosedFile

  const daysDiff = Math.floor(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  )

  const targetDays = getTATTargetDays(fileType)

  return daysDiff <= targetDays
}

/**
 * Calculate completion days between two dates
 * @param dof - Start date
 * @param dateClosedFile - End date
 * @returns Number of days between dates, or null if invalid
 */
export function calculateCompletionDays(
  dof: Date | string | null,
  dateClosedFile: Date | string | null
): number | null {
  if (!dof || !dateClosedFile) return null

  const startDate = typeof dof === 'string' ? new Date(dof) : dof
  const endDate = typeof dateClosedFile === 'string' ? new Date(dateClosedFile) : dateClosedFile

  return Math.floor(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  )
}
