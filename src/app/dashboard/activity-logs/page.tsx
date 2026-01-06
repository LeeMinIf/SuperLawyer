'use client'

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Activity,
  FileText,
  Users,
  Home,
  DollarSign,
  CheckCircle2,
  XCircle,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  Calendar,
  RotateCcw
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ActivityLog {
  id: number
  userId: number
  action: string
  module: string
  description: string
  entityType: string
  entityId: number | null
  details: string | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
  userName?: string
  userRole?: string
  userDepartment?: string
}

interface PIC {
  id: number
  name: string
  role: string
  department: string
}

export default function ActivityLogsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { toast } = useToast()

  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<'all' | 'file' | 'client' | 'property' | 'financial' | 'file_stage' | 'submission'>('all')
  const [filterAction, setFilterAction] = useState<'all' | 'update' | 'delete' | 'complete' | 'approve' | 'reject' | 'submit' | 'restore'>('all')
  const [filterPic, setFilterPic] = useState<string>('all')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [pics, setPics] = useState<PIC[]>([])
  const [isManager, setIsManager] = useState(false)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch activity logs
  useEffect(() => {
    if (status === "authenticated") {
      fetchActivityLogs()
    }
  }, [status, filterPic, startDate, endDate])

  // Filter logs based on search and filters
  useEffect(() => {
    let filtered = [...logs]

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(log =>
        log.action.toLowerCase().includes(query) ||
        log.entityType.toLowerCase().includes(query) ||
        log.details?.toLowerCase().includes(query)
      )
    }

    // Filter by entity type
    if (filterType !== 'all') {
      filtered = filtered.filter(log => log.entityType.toLowerCase() === filterType)
    }

    // Filter by action type
    if (filterAction !== 'all') {
      filtered = filtered.filter(log => log.action.toLowerCase().includes(filterAction))
    }

    setFilteredLogs(filtered)
  }, [logs, searchQuery, filterType, filterAction])

  async function fetchActivityLogs() {
    try {
      setLoading(true)

      // Build query params
      const params = new URLSearchParams()
      if (filterPic !== 'all') params.append('picId', filterPic)
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)

      const url = `/api/activity-logs${params.toString() ? '?' + params.toString() : ''}`
      const response = await fetch(url)
      const data = await response.json()

      if (data.success && data.data) {
        // Handle both response formats
        const logsData = Array.isArray(data.data) ? data.data : (data.data.logs || [])
        setLogs(logsData)
        setFilteredLogs(logsData)

        // Only set pics and isManager if they exist in the response
        if (data.data.pics) setPics(data.data.pics)
        if (data.data.isManager !== undefined) setIsManager(data.data.isManager)
      } else {
        setLogs([])
        setFilteredLogs([])
        toast({
          title: "Error",
          description: data.error || "Failed to fetch activity logs",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("Error fetching activity logs:", error)
      setLogs([])
      setFilteredLogs([])
      toast({
        title: "Error",
        description: "Failed to load activity logs",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Get icon based on entity type
  function getEntityIcon(entityType: string | null | undefined) {
    if (!entityType) return <Activity className="h-4 w-4" />

    switch (entityType.toLowerCase()) {
      case 'file':
        return <FileText className="h-4 w-4" />
      case 'client':
        return <Users className="h-4 w-4" />
      case 'property':
        return <Home className="h-4 w-4" />
      case 'financial':
        return <DollarSign className="h-4 w-4" />
      case 'stage':
      case 'file_stage':
        return <CheckCircle2 className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  // Get color based on action type
  function getActionColor(action: string | null | undefined) {
    if (!action) return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'

    const actionLower = action.toLowerCase()
    if (actionLower.includes('create') || actionLower.includes('add')) return 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
    if (actionLower.includes('update') || actionLower.includes('edit')) return 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
    if (actionLower.includes('delete') || actionLower.includes('remove')) return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
    if (actionLower.includes('restore')) return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300'
    if (actionLower.includes('complete')) return 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
    if (actionLower.includes('submit')) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300'
    if (actionLower.includes('approve')) return 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
    if (actionLower.includes('reject')) return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
  }

  // Get action icon
  function getActionIcon(action: string | null | undefined) {
    if (!action) return <Activity className="h-3 w-3" />

    const actionLower = action.toLowerCase()
    if (actionLower.includes('create') || actionLower.includes('add')) return <Plus className="h-3 w-3" />
    if (actionLower.includes('update') || actionLower.includes('edit')) return <Edit className="h-3 w-3" />
    if (actionLower.includes('delete') || actionLower.includes('remove')) return <Trash2 className="h-3 w-3" />
    if (actionLower.includes('restore')) return <RotateCcw className="h-3 w-3" />
    if (actionLower.includes('complete')) return <CheckCircle2 className="h-3 w-3" />
    if (actionLower.includes('submit')) return <FileText className="h-3 w-3" />
    if (actionLower.includes('approve')) return <CheckCircle2 className="h-3 w-3" />
    if (actionLower.includes('reject')) return <XCircle className="h-3 w-3" />
    return <Activity className="h-3 w-3" />
  }

  // Format date
  function formatDate(dateString: string) {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`

    return date.toLocaleString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Activity Logs</h1>
          <p className="text-muted-foreground">Track all your actions and changes</p>
        </div>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Entity Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-background [&>option]:text-foreground dark:[&>option]:bg-gray-800 dark:[&>option]:text-white"
            >
              <option value="all">All Types</option>
              <option value="file">Files</option>
              <option value="client">Clients</option>
              <option value="property">Properties</option>
              <option value="financial">Financial</option>
              <option value="file_stage">File Stages</option>
              <option value="submission">Submissions</option>
            </select>

            {/* Action Filter */}
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value as any)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-background [&>option]:text-foreground dark:[&>option]:bg-gray-800 dark:[&>option]:text-white"
            >
              <option value="all">All Actions</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="restore">Restore</option>
              <option value="complete">Complete</option>
              <option value="submit">Submit</option>
              {isManager && (
                <>
                  <option value="approve">Approve</option>
                  <option value="reject">Reject</option>
                </>
              )}
            </select>
          </div>

          {/* Additional Filters for Manager */}
          {isManager && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              {/* PIC Filter */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Filter by Staff</label>
                <select
                  value={filterPic}
                  onChange={(e) => setFilterPic(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-background [&>option]:text-foreground dark:[&>option]:bg-gray-800 dark:[&>option]:text-white"
                >
                  <option value="all">All Staff</option>
                  {pics.map((pic) => (
                    <option key={pic.id} value={pic.id.toString()}>
                      {pic.name} ({pic.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Date Filter */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">From Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              {/* End Date Filter */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">To Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Date Range Filters for non-Manager users */}
          {!isManager && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {/* Start Date Filter */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">From Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              {/* End Date Filter */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">To Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Activity History</CardTitle>
          <CardDescription>
            {filteredLogs.length} {filteredLogs.length === 1 ? 'activity' : 'activities'} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No activities found</h3>
              <p className="text-sm text-muted-foreground mt-2">
                {searchQuery || filterType !== 'all' || filterAction !== 'all'
                  ? "Try adjusting your filters"
                  : "Your activities will appear here"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  {/* Icon */}
                  <div className="mt-1 p-2 rounded-full bg-primary/10 text-primary">
                    {getEntityIcon(log.entityType)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Badges Row */}
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {/* Action Badge */}
                      <Badge className={getActionColor(log.action)}>
                        {getActionIcon(log.action)}
                        <span className="ml-1 capitalize">{log.action || 'Unknown'}</span>
                      </Badge>

                      {/* Module Badge */}
                      {log.module && (
                        <Badge variant="outline" className="text-xs">
                          {log.module}
                        </Badge>
                      )}

                      {/* User Badge (Manager view) */}
                      {isManager && log.userName && (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          <Users size={12} className="mr-1" />
                          {log.userName}
                        </Badge>
                      )}
                    </div>

                    {/* Description (main text) */}
                    {log.description && (
                      <p className="text-sm font-medium text-foreground mb-1">
                        {log.description}
                      </p>
                    )}

                    {/* Additional details */}
                    {log.details && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {log.details}
                      </p>
                    )}

                    {/* Timestamp */}
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(log.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
