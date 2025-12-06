'use client'

/**
 * Client-side Layout Component
 * Tracks app lifecycle via console logs
 */

import { useEffect } from 'react'

export function LayoutClient({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Log app initialization (console only - browser compatible)
    console.log('[SYSTEM] Application initialized', {
      userAgent: navigator.userAgent.substring(0, 50),
      screen: `${window.screen.width}x${window.screen.height}`,
    })

    // Log when user leaves
    const handleUnload = () => {
      console.log('[SYSTEM] Application closed')
    }

    window.addEventListener('beforeunload', handleUnload)
    return () => window.removeEventListener('beforeunload', handleUnload)
  }, [])

  return <>{children}</>
}
