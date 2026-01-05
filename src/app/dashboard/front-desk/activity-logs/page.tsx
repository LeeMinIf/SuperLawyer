'use client'

/**
 * Front Desk Activity Logs Page
 * Track all activities in Front Desk and Profile modules
 */

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Filter,
  User,
  Activity,
  Eye,
  Edit,
  Trash2,
  Plus,
  Upload,
  RefreshCw,
  Clock,
} from 'lucide-react'
import { toast } from 'sonner'

interface ActivityLog {
  id: number
  userId: number
  userName: string
  action: string
  module: string
  description: string
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
}

export default function ActivityLogsPage() {
  const { data: session } = useSession()
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterAction, setFilterAction] = useState('all')
  const [filterDateRange, setFilterDateRange] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 20

  // Fetch activity logs
  useEffect(() => {
    fetchLogs()
  }, [currentPage, filterAction, filterDateRange])

  const fetchLogs = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      })

      if (filterAction !== 'all') {
        params.append('action', filterAction)
      }

      if (filterDateRange !== 'all') {
        params.append('dateRange', filterDateRange)
      }

      const response = await fetch(`/api/activity-logs?${params}`)
      const data = await response.json()

      if (data.success && data.data) {
        setLogs(data.data || [])
        setTotalPages(Math.ceil((data.total || 0) / itemsPerPage))
      } else {
        setLogs([])
        toast.error(data.error || 'Failed to load activity logs')
      }
    } catch (error) {
      console.error('Error fetching logs:', error)
      setLogs([])
      toast.error('Error loading activity logs')
    } finally {
      setIsLoading(false)
    }
  }

  // Get action badge color
  const getActionBadgeColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
      case 'import':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'update':
      case 'edit':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'delete':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'restore':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      case 'view':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
      case 'export':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  // Get action icon
  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return <Plus className="h-4 w-4" />
      case 'update':
      case 'edit':
        return <Edit className="h-4 w-4" />
      case 'delete':
        return <Trash2 className="h-4 w-4" />
      case 'restore':
        return <RefreshCw className="h-4 w-4" />
      case 'view':
        return <Eye className="h-4 w-4" />
      case 'import':
        return <Upload className="h-4 w-4" />
      case 'export':
        return <Activity className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  // Format time only (for activity items)
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-MY', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Get date label (Today, Yesterday, or formatted date)
  const getDateLabel = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    // Reset time to compare dates only
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate())

    if (dateOnly.getTime() === todayOnly.getTime()) {
      return 'Today'
    } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString('en-MY', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    }
  }

  // Group logs by date
  const groupedLogs = logs.reduce((groups, log) => {
    const date = new Date(log.createdAt)
    const dateKey = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

    if (!groups[dateKey]) {
      groups[dateKey] = []
    }
    groups[dateKey].push(log)
    return groups
  }, {} as Record<number, ActivityLog[]>)

  // Sort date groups (newest first)
  const sortedDateKeys = Object.keys(groupedLogs)
    .map(Number)
    .sort((a, b) => b - a)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Activity Logs</h1>
        <p className="text-muted-foreground">
          Track all system activities including Front Desk and Profile updates
        </p>
      </div>

      {/* Filters Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Action Filter */}
            <div className="flex-1">
              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger className="cursor-pointer">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="cursor-pointer">All Actions</SelectItem>
                  <SelectItem value="create" className="cursor-pointer">Create</SelectItem>
                  <SelectItem value="update" className="cursor-pointer">Update</SelectItem>
                  <SelectItem value="delete" className="cursor-pointer">Delete</SelectItem>
                  <SelectItem value="restore" className="cursor-pointer">Restore</SelectItem>
                  <SelectItem value="view" className="cursor-pointer">View</SelectItem>
                  <SelectItem value="import" className="cursor-pointer">Import</SelectItem>
                  <SelectItem value="export" className="cursor-pointer">Export</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Range Filter */}
            <div className="flex-1">
              <Select value={filterDateRange} onValueChange={setFilterDateRange}>
                <SelectTrigger className="cursor-pointer">
                  <SelectValue placeholder="All Time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="cursor-pointer">All Time</SelectItem>
                  <SelectItem value="today" className="cursor-pointer">Today</SelectItem>
                  <SelectItem value="yesterday" className="cursor-pointer">Yesterday</SelectItem>
                  <SelectItem value="week" className="cursor-pointer">This Week</SelectItem>
                  <SelectItem value="month" className="cursor-pointer">This Month</SelectItem>
                  <SelectItem value="year" className="cursor-pointer">This Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reset Button */}
            <Button
              variant="outline"
              onClick={() => {
                setFilterAction('all')
                setFilterDateRange('all')
                setCurrentPage(1)
              }}
              className="w-full md:w-auto cursor-pointer hover:bg-red-50 hover:text-red-600 hover:border-red-300 dark:hover:bg-red-950 dark:hover:text-red-400 dark:hover:border-red-800"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="mr-2 h-5 w-5" />
            Activity History
          </CardTitle>
          <CardDescription>
            Showing {logs.length} of {logs.length} activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No activity logs found</p>
            </div>
          ) : (
            <>
              {/* Grouped by Date View */}
              <div className="space-y-6">
                {sortedDateKeys.map((dateKey) => {
                  const dateLogs = groupedLogs[dateKey]
                  const firstLog = dateLogs[0]

                  return (
                    <div key={dateKey} className="space-y-3">
                      {/* Date Header */}
                      <div className="sticky top-0 z-10 flex items-center gap-3 pb-2">
                        <div className="flex-shrink-0">
                          <div className="h-2 w-2 rounded-full bg-primary" />
                        </div>
                        <h3 className="text-sm font-semibold text-foreground">
                          {getDateLabel(firstLog.createdAt)}
                        </h3>
                        <div className="flex-1 h-px bg-border" />
                        <span className="text-xs text-muted-foreground">
                          {dateLogs.length} {dateLogs.length === 1 ? 'activity' : 'activities'}
                        </span>
                      </div>

                      {/* Activities for this date */}
                      <div className="space-y-2 pl-5">
                        {dateLogs.map((log) => (
                          <div
                            key={log.id}
                            className="group relative flex items-start gap-3 rounded-lg border bg-card p-3 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-200"
                          >
                            {/* Action Icon (smaller) */}
                            <div className="flex-shrink-0 mt-0.5">
                              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                                log.action === 'create' || log.action === 'import' ? 'bg-green-100 dark:bg-green-950' :
                                log.action === 'update' || log.action === 'edit' ? 'bg-blue-100 dark:bg-blue-950' :
                                log.action === 'delete' ? 'bg-red-100 dark:bg-red-950' :
                                log.action === 'restore' ? 'bg-yellow-100 dark:bg-yellow-950' :
                                log.action === 'view' ? 'bg-gray-100 dark:bg-gray-900' :
                                'bg-purple-100 dark:bg-purple-950'
                              }`}>
                                <span className={`${
                                  log.action === 'create' || log.action === 'import' ? 'text-green-600 dark:text-green-400' :
                                  log.action === 'update' || log.action === 'edit' ? 'text-blue-600 dark:text-blue-400' :
                                  log.action === 'delete' ? 'text-red-600 dark:text-red-400' :
                                  log.action === 'restore' ? 'text-yellow-600 dark:text-yellow-400' :
                                  log.action === 'view' ? 'text-gray-600 dark:text-gray-400' :
                                  'text-purple-600 dark:text-purple-400'
                                }`}>
                                  {getActionIcon(log.action)}
                                </span>
                              </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <Badge className={getActionBadgeColor(log.action)}>
                                  {log.action}
                                </Badge>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatTime(log.createdAt)}
                                </span>
                              </div>

                              {/* Description */}
                              <p className="text-sm text-foreground mb-1.5 leading-relaxed">
                                {log.description}
                              </p>

                              {/* User Info */}
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <User className="h-3 w-3" />
                                <span>{log.userName}</span>
                              </div>
                            </div>

                            {/* Hover Indicator */}
                            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg transition-opacity ${
                              log.action === 'create' || log.action === 'import' ? 'bg-green-500' :
                              log.action === 'update' || log.action === 'edit' ? 'bg-blue-500' :
                              log.action === 'delete' ? 'bg-red-500' :
                              log.action === 'restore' ? 'bg-yellow-500' :
                              log.action === 'view' ? 'bg-gray-400' :
                              'bg-purple-500'
                            } opacity-0 group-hover:opacity-100`} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="cursor-pointer"
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="cursor-pointer"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
