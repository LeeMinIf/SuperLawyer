import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format number as Malaysian Ringgit currency with comma separators
 * @param amount - The amount to format
 * @param showPrefix - Whether to show "RM" prefix (default: true)
 * @returns Formatted currency string (e.g., "RM 15,000.00")
 */
export function formatCurrency(amount?: number | null, showPrefix: boolean = true): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return showPrefix ? "RM 0.00" : "0.00"
  }

  const formatted = amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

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
