'use client'

import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  duration?: number // Animation duration in milliseconds
  formatValue?: (value: number) => string // Optional formatter
  className?: string
  decimals?: number // Number of decimal places
}

export function AnimatedNumber({
  value,
  duration = 2000,
  formatValue,
  className = '',
  decimals = 0,
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const frameRef = useRef<number | undefined>(undefined)
  const startTimeRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    // Ensure value is a valid number
    const safeValue = typeof value === 'number' && !isNaN(value) ? value : 0

    // Reset animation when value changes
    setIsAnimating(true)
    setDisplayValue(0)
    startTimeRef.current = undefined

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp
      }

      const elapsed = timestamp - startTimeRef.current
      const progress = Math.min(elapsed / duration, 1)

      // Easing function (ease-out cubic)
      const easeOut = 1 - Math.pow(1 - progress, 3)

      const currentValue = easeOut * safeValue

      setDisplayValue(currentValue)

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      } else {
        setIsAnimating(false)
        setDisplayValue(safeValue) // Ensure final value is exact
      }
    }

    frameRef.current = requestAnimationFrame(animate)

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
    }
  }, [value, duration])

  // Ensure displayValue is always a valid number
  const safeDisplayValue = typeof displayValue === 'number' && !isNaN(displayValue) ? displayValue : 0

  const formattedValue = formatValue
    ? formatValue(safeDisplayValue)
    : safeDisplayValue.toFixed(decimals)

  return <span className={className}>{formattedValue}</span>
}

// Preset for currency formatting
export function AnimatedCurrency({
  value,
  duration = 2000,
  className = '',
  showRM = true,
}: {
  value: number
  duration?: number
  className?: string
  showRM?: boolean
}) {
  const formatCurrency = (num: number) => {
    // Convert to number if it's a string, then validate
    const numValue = typeof num === 'string' ? parseFloat(num) : num
    const safeNum = typeof numValue === 'number' && !isNaN(numValue) ? numValue : 0

    // Manual thousand separator formatting to ensure it works in all browsers
    const [integerPart, decimalPart] = safeNum.toFixed(2).split('.')
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    const formatted = `${formattedInteger}.${decimalPart}`
    return showRM ? `${formatted}` : formatted
  }

  return (
    <AnimatedNumber
      value={value}
      duration={duration}
      formatValue={formatCurrency}
      className={className}
    />
  )
}

// Preset for percentage formatting
export function AnimatedPercentage({
  value,
  duration = 2000,
  className = '',
  decimals = 1,
}: {
  value: number
  duration?: number
  className?: string
  decimals?: number
}) {
  const formatPercentage = (num: number) => {
    // Ensure num is a valid number
    const safeNum = typeof num === 'number' && !isNaN(num) ? num : 0
    return `${safeNum.toFixed(decimals)}%`
  }

  return (
    <AnimatedNumber
      value={value}
      duration={duration}
      formatValue={formatPercentage}
      className={className}
    />
  )
}
