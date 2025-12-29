'use client'

/**
 * Client-side Layout Component
 * Tracks app lifecycle via console logs
 * Includes global notification toast system
 */

import { useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'
import { Bell, FileText, Trash2, RotateCcw } from 'lucide-react'

export function LayoutClient({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const lastNotificationId = useRef<number | null>(null)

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

  // Poll for new notifications and show toast
  useEffect(() => {
    if (!session?.user) return

    const checkForNewNotifications = async () => {
      try {
        const response = await fetch('/api/notifications')
        const data = await response.json()

        if (data.success && data.data.notifications.length > 0) {
          const latestNotification = data.data.notifications[0]

          // Only show toast if this is a new notification
          if (lastNotificationId.current !== null && latestNotification.id !== lastNotificationId.current) {
            // Get icon based on notification type
            const getIcon = (type: string) => {
              switch (type) {
                case 'new_assignment':
                  return <FileText className="h-5 w-5" />
                case 'client_deleted':
                  return <Trash2 className="h-5 w-5" />
                case 'file_deleted':
                  return <Trash2 className="h-5 w-5" />
                case 'client_restored':
                  return <RotateCcw className="h-5 w-5" />
                default:
                  return <Bell className="h-5 w-5" />
              }
            }

            // Show toast notification
            toast(latestNotification.title, {
              description: latestNotification.message,
              icon: getIcon(latestNotification.type),
              duration: 5000, // 5 seconds
              position: 'bottom-right',
            })
          }

          // Update last notification ID
          lastNotificationId.current = latestNotification.id
        }
      } catch (error) {
        console.error('Error checking notifications:', error)
      }
    }

    // Check immediately on mount
    checkForNewNotifications()

    // Poll every 10 seconds for real-time feel
    const interval = setInterval(checkForNewNotifications, 10000)

    return () => clearInterval(interval)
  }, [session])

  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        expand={true}
        richColors
      />
    </>
  )
}
