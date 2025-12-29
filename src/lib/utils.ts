import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format number with thousand separators (comma)
 * Examples: 1000 → 1,000 | 1234567 → 1,234,567
 * @param value - Number to format
 * @param showDecimals - If true, always show .00 (for currency)
 */
export function formatNumber(value: number | string, showDecimals: boolean = false): string {
  const num = typeof value === 'string' ? parseFloat(value) : value

  if (isNaN(num)) return showDecimals ? '0.00' : '0'

  return num.toLocaleString('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: 2
  })
}

/**
 * Format number as Malaysian Ringgit currency with comma separators
 * @param amount - The amount to format
 * @param showPrefix - Whether to show "RM" prefix (default: true)
 * @returns Formatted currency string (e.g., "RM 15,000.00")
 */
export function formatCurrency(amount?: number | null | string | any, showPrefix: boolean = true): string {
  // Convert to number and validate
  const numAmount = typeof amount === 'number' ? amount : parseFloat(amount as string)

  // Check if conversion resulted in a valid number
  if (isNaN(numAmount) || !isFinite(numAmount) || amount === null || amount === undefined) {
    return showPrefix ? "RM 0.00" : "0.00"
  }

  // Manual thousand separator formatting to ensure it works consistently
  const [integerPart, decimalPart] = numAmount.toFixed(2).split('.')
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const formatted = `${formattedInteger}.${decimalPart}`

  return showPrefix ? `RM ${formatted}` : formatted
}

/**
 * Format date to Malaysian format (DD MMM YYYY)
 * @param date - Date string or Date object
 * @returns Formatted date string (e.g., "24 Dec 2025")
 */
export function formatDate(date?: Date | string): string {
  if (!date) return "N/A"
  try {
    const d = new Date(date)
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  } catch {
    return "Invalid date"
  }
}

/**
 * Map file type to stage category
 * @param fileType - The file type (SPA, LOAN, POT, POC, Litigation, Developer, SE, OFS, LOD)
 * @returns Stage category (CONVEYANCING, POT_POC, LITIGATION, SMALL_ESTATE, ORDER_FOR_SALE, LETTER_OF_DEMAND)
 */
export function getFileCategoryByType(fileType: string): string {
  const mapping: { [key: string]: string } = {
    'SPA': 'CONVEYANCING',
    'LOAN': 'CONVEYANCING',
    'Developer': 'CONVEYANCING',
    'POT': 'POT_POC',
    'POC': 'POT_POC',
    'Litigation': 'LITIGATION',
    'SE': 'SMALL_ESTATE',
    'OFS': 'ORDER_FOR_SALE',
    'LOD': 'LETTER_OF_DEMAND',
  }

  return mapping[fileType] || 'CONVEYANCING' // Default to CONVEYANCING
}
