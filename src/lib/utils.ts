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
