"use client"

import { useEffect, useState } from "react"
import { Bell, Check, CheckCheck, FileText, Trash2, AlertCircle, RefreshCw, RotateCcw } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"

interface Notification {
  id: number
  type: string
  title: string
  message: string
  relatedEntityType?: string
  relatedEntityId?: number
  isRead: boolean
  readAt?: string
  createdByName?: string
  createdAt: string
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [clearDialogOpen, setClearDialogOpen] = useState(false)

  useEffect(() => {
    fetchNotifications()
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true)
      }

      const response = await fetch("/api/notifications")
      const data = await response.json()

      if (data.success) {
        setNotifications(data.data.notifications)
        setUnreadCount(data.data.unreadCount)
      }
    } catch (error) {
      console.error("Error fetching notifications:", error)
    } finally {
      setLoading(false)
      if (isManualRefresh) {
        setRefreshing(false)
      }
    }
  }

  const markAsRead = async (notificationIds: number[]) => {
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationIds })
      })

      if (response.ok) {
        fetchNotifications() // Refresh
      }
    } catch (error) {
      console.error("Error marking as read:", error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllAsRead: true })
      })

      if (response.ok) {
        fetchNotifications() // Refresh
      }
    } catch (error) {
      console.error("Error marking all as read:", error)
    }
  }

  const handleClearClick = () => {
    setClearDialogOpen(true)
  }

  const handleClearConfirm = async () => {
    try {
      const response = await fetch("/api/notifications", {
        method: "DELETE",
      })

      if (response.ok) {
        fetchNotifications() // Refresh
      }
    } catch (error) {
      console.error("Error clearing notifications:", error)
    } finally {
      setClearDialogOpen(false)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "new_assignment":
        return <FileText className="h-5 w-5 text-blue-600" />
      case "client_deleted":
        return <Trash2 className="h-5 w-5 text-red-600" />
      case "file_deleted":
        return <Trash2 className="h-5 w-5 text-orange-600" />
      case "client_restored":
        return <RotateCcw className="h-5 w-5 text-green-600" />
      default:
        return <Bell className="h-5 w-5 text-gray-600" />
    }
  }

  const getNotificationBadge = (type: string) => {
    switch (type) {
      case "new_assignment":
        return <Badge variant="default" className="bg-blue-600">New Assignment</Badge>
      case "client_deleted":
        return <Badge variant="destructive">Deleted</Badge>
      case "file_deleted":
        return <Badge variant="destructive">Deleted</Badge>
      case "client_restored":
        return <Badge variant="default" className="bg-green-600">Restored</Badge>
      default:
        return <Badge variant="secondary">Info</Badge>
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Bell className="h-8 w-8" />
            Notifications
            {unreadCount > 0 && (
              <Badge className="bg-red-600 text-white">{unreadCount}</Badge>
            )}
          </h1>
          <p className="text-gray-500 mt-2">Stay updated with your latest notifications</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchNotifications(true)}
            disabled={refreshing}
            className="hover:bg-blue-50 hover:border-blue-400 hover:text-blue-600 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={markAllAsRead}
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark all as read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearClick}
              className="text-red-600 hover:text-red-700 hover:border-red-600"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4 relative">
        {/* Loading Overlay - Only covers notification list */}
        {refreshing && (
          <div className="absolute inset-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm z-50 flex items-center justify-center rounded-lg">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Refreshing...</p>
            </div>
          </div>
        )}

        {notifications.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="text-center py-12">
              <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No notifications yet</p>
              <p className="text-gray-400 text-sm mt-2">
                You'll see updates about file assignments and deletions here
              </p>
            </CardContent>
          </Card>
        ) : (
          notifications.map((notification) => (
            <Card
              key={notification.id}
              className={`transition-all hover:shadow-md ${
                !notification.isRead ? "border-l-4 border-l-blue-600 bg-blue-50/50 dark:bg-blue-950/20" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{notification.title}</h3>
                        {getNotificationBadge(notification.type)}
                      </div>
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAsRead([notification.id])}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Mark read
                        </Button>
                      )}
                    </div>

                    <p className="text-gray-700 dark:text-gray-300 mb-3">
                      {notification.message}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Bell className="h-3 w-3" />
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </span>
                      {notification.createdByName && (
                        <span>by {notification.createdByName}</span>
                      )}
                      {notification.isRead && notification.readAt && (
                        <Badge variant="outline" className="text-xs">
                          Read {formatDistanceToNow(new Date(notification.readAt), { addSuffix: true })}
                        </Badge>
                      )}
                    </div>

                    {/* Action Button */}
                    {notification.relatedEntityType === "file" && notification.relatedEntityId && (
                      <Link href={`/dashboard/my-files`}>
                        <Button variant="link" size="sm" className="mt-2 p-0 h-auto">
                          View file →
                        </Button>
                      </Link>
                    )}
                    {notification.type === "client_deleted" && (
                      <Link href={`/dashboard/trash`}>
                        <Button variant="link" size="sm" className="mt-2 p-0 h-auto">
                          Go to History Bin →
                        </Button>
                      </Link>
                    )}
                    {notification.type === "client_restored" && (
                      <Link href={`/dashboard/clients`}>
                        <Button variant="link" size="sm" className="mt-2 p-0 h-auto">
                          View clients →
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Clear All Confirmation Dialog */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent className="sm:max-w-[425px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-semibold">
              Clear All Notifications
            </AlertDialogTitle>
            <AlertDialogDescription className="pt-3 text-base">
              Are you sure you want to clear all notifications? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="bg-secondary hover:bg-secondary/80 text-secondary-foreground border-input">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 dark:bg-red-600 dark:hover:bg-red-700"
            >
              Clear All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
