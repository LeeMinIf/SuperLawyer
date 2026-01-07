"use client"

import { useEffect, useState } from "react"

interface AnimatedCounterProps {
  value: number
  duration?: number
  className?: string
  prefix?: string
  suffix?: string
  decimals?: number
  formatNumber?: boolean
}

export function AnimatedCounter({
  value,
  duration = 1000,
  className = "",
  prefix = "",
  suffix = "",
  decimals = 0,
  formatNumber = true,
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    // Convert value to number if it's a string
    const numericValue = typeof value === 'string' ? parseFloat(value) : value
    const safeValue = typeof numericValue === 'number' && !isNaN(numericValue) ? numericValue : 0

    let startTime: number | null = null
    let animationFrame: number

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const progress = Math.min((currentTime - startTime) / duration, 1)

      // Easing function (easeOutQuart)
      const easeOut = 1 - Math.pow(1 - progress, 4)
      const currentCount = easeOut * safeValue

      setCount(currentCount)

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      } else {
        setCount(safeValue) // Ensure final value is exact
      }
    }

    animationFrame = requestAnimationFrame(animate)

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
    }
  }, [value, duration])

  const formatValue = (num: number) => {
    // Ensure num is a valid number
    const safeNum = typeof num === 'number' && !isNaN(num) ? num : 0

    if (!formatNumber) return safeNum.toFixed(decimals)

    // Manual formatting with commas for better browser compatibility
    const fixedNum = safeNum.toFixed(decimals)
    const [integerPart, decimalPart] = fixedNum.split('.')

    // Add commas to integer part
    const withCommas = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

    // Return with or without decimal part based on decimals setting
    return decimals > 0 ? `${withCommas}.${decimalPart}` : withCommas
  }

  return (
    <span className={className}>
      {prefix}
      {formatValue(count)}
      {suffix}
    </span>
  )
}
