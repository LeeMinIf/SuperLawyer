"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  FileText,
  Search,
  Filter,
  Calendar,
  User,
  Activity,
  Download,
  RefreshCw
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { format } from "date-fns"

interface ActivityLog {
  id: number
  userId: number
  userName: string
  userEmail: string
  userRole: string
  department: string
  departmentColor: string
  action: string
  entityType: string
  entityId: number | null
  details: string | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
}

interface ActivityLogsData {
  logs: ActivityLog[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
  filters: {
    users: Array<{ id: number; name: string }>
    departments: Array<{ name: string; color: string }>
    actions: string[]
    entityTypes: string[]
  }
}

export default function ActivityLogsPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<ActivityLogsData | null>(null)
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState("")
  const [userFilter, setUserFilter] = useState("all")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [actionFilter, setActionFilter] = useState("all")
  const [entityTypeFilter, setEntityTypeFilter] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [page, setPage] = useState(1)
  const [limit] = useState(50)

  useEffect(() => {
    fetchLogs()
  }, [page, userFilter, departmentFilter, actionFilter, entityTypeFilter, dateFrom, dateTo])

  const fetchLogs = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(userFilter !== "all" && { userId: userFilter }),
        ...(departmentFilter !== "all" && { department: departmentFilter }),
        ...(actionFilter !== "all" && { action: actionFilter }),
        ...(entityTypeFilter !== "all" && { entityType: entityTypeFilter }),
        ...(dateFrom && { dateFrom }),
        ...(dateTo && { dateTo }),
        ...(search && { search })
      })

      const res = await fetch(`/api/hr/activity-logs?${params}`)
      const result = await res.json()

      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error("Failed to fetch activity logs:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setPage(1)
    fetchLogs()
  }

  const handleClearFilters = () => {
    setSearch("")
    setUserFilter("all")
    setDepartmentFilter("all")
    setActionFilter("all")
    setEntityTypeFilter("all")
    setDateFrom("")
    setDateTo("")
    setPage(1)
  }

  const handleExport = async () => {
    try {
      // Build query params for export (same filters as current view)
      const params = new URLSearchParams()
      params.set("export", "true")
      if (userFilter !== "all") params.set("userId", userFilter)
      if (departmentFilter !== "all") params.set("department", departmentFilter)
      if (actionFilter !== "all") params.set("action", actionFilter)
      if (entityTypeFilter !== "all") params.set("entityType", entityTypeFilter)
      if (dateFrom) params.set("dateFrom", dateFrom)
      if (dateTo) params.set("dateTo", dateTo)

      // Fetch all matching logs for export
      const res = await fetch(`/api/hr/activity-logs?${params}`)
      const data = await res.json()

      if (!data.success || !data.data || data.data.length === 0) {
        alert("No data to export")
        return
      }

      // Convert to CSV
      const logs = data.data
      const headers = ["Date & Time", "User", "Department", "Action", "Entity Type", "Details", "IP Address"]
      const csvRows = [headers.join(",")]

      logs.forEach((log: any) => {
        const row = [
          `"${new Date(log.createdAt).toLocaleString()}"`,
          `"${log.userName || 'N/A'}"`,
          `"${log.departmentName || 'N/A'}"`,
          `"${log.action}"`,
          `"${log.entityType}"`,
          `"${(log.details || '').replace(/"/g, '""')}"`, // Escape quotes
          `"${log.ipAddress || 'N/A'}"`
        ]
        csvRows.push(row.join(","))
      })

      // Create CSV file and download
      const csvContent = csvRows.join("\n")
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `activity-logs-${new Date().toISOString().split('T')[0]}.csv`
      link.click()
      URL.revokeObjectURL(url)

    } catch (error) {
      console.error("Export failed:", error)
      alert("Failed to export activity logs")
    }
  }

  const getActionBadgeColor = (action: string) => {
    const lowerAction = action.toLowerCase()
    if (lowerAction.includes("create")) return "bg-green-500"
    if (lowerAction.includes("update") || lowerAction.includes("edit")) return "bg-blue-500"
    if (lowerAction.includes("delete")) return "bg-red-500"
    if (lowerAction.includes("view") || lowerAction.includes("access")) return "bg-gray-500"
    if (lowerAction.includes("login") || lowerAction.includes("logout")) return "bg-purple-500"
    return "bg-orange-500"
  }

  const getEntityIcon = (entityType: string) => {
    switch (entityType.toLowerCase()) {
      case "file":
        return "📁"
      case "client":
        return "👤"
      case "user":
        return "👥"
      case "department":
        return "🏢"
      case "property":
        return "🏠"
      case "financial":
        return "💰"
      default:
        return "📄"
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "SuperAdmin":
        return "bg-purple-600"
      case "Admin":
        return "bg-blue-600"
      case "Manager":
        return "bg-green-600"
      case "PIC":
        return "bg-yellow-600"
      default:
        return "bg-gray-600"
    }
  }

  if (loading && !data) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading activity logs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">Activity Logs</h1>
          <p className="text-muted-foreground">
            Complete audit trail of all system activities
          </p>
        </div>
        <Button onClick={handleExport} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {data?.pagination.total || 0}
            </div>
            <p className="text-xs text-muted-foreground">Activity records</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {data?.filters.users.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">With logged activities</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Action Types</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {data?.filters.actions.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Different actions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Showing</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {data?.logs.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              of {data?.pagination.total || 0} total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-orange-600" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Date Range */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search details..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-10"
              />
            </div>

            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              placeholder="From date"
            />

            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              placeholder="To date"
            />
          </div>

          {/* Dropdown Filters */}
          <div className="grid gap-4 md:grid-cols-4">
            <Select value={userFilter} onValueChange={setUserFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Users" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                {data?.filters.users.map((user) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {data?.filters.departments.map((dept) => (
                  <SelectItem key={dept.name} value={dept.name}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {data?.filters.actions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {data?.filters.entityTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter Actions */}
          <div className="flex gap-2">
            <Button onClick={handleSearch} size="sm">
              <Search className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
            <Button onClick={handleClearFilters} size="sm" variant="outline">
              Clear Filters
            </Button>
            <Button onClick={fetchLogs} size="sm" variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log Entries</CardTitle>
          <CardDescription>
            Page {data?.pagination.page || 1} of {data?.pagination.totalPages || 1}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {data?.logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-4 p-4 rounded-lg border hover:bg-gray-50 transition-colors"
              >
                {/* Avatar */}
                <Avatar className="h-10 w-10 flex-shrink-0 mt-1">
                  <AvatarFallback className={getRoleBadgeColor(log.userRole)}>
                    {getInitials(log.userName)}
                  </AvatarFallback>
                </Avatar>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-2">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{log.userName}</span>
                      <Badge variant="outline" className="text-xs">
                        {log.userRole}
                      </Badge>
                      {log.department && (
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: log.departmentColor,
                            color: log.departmentColor,
                          }}
                          className="text-xs"
                        >
                          {log.department}
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(log.createdAt), "MMM dd, yyyy HH:mm:ss")}
                    </span>
                  </div>

                  {/* Activity Details */}
                  <div className="flex items-center gap-3 text-sm">
                    <Badge className={getActionBadgeColor(log.action)}>
                      {log.action}
                    </Badge>
                    <span className="text-lg">{getEntityIcon(log.entityType)}</span>
                    <span className="text-muted-foreground">
                      {log.entityType}
                      {log.entityId && ` #${log.entityId}`}
                    </span>
                  </div>

                  {/* Additional Details */}
                  {log.details && (
                    <p className="text-sm text-muted-foreground">{log.details}</p>
                  )}

                  {/* IP and User Agent */}
                  {(log.ipAddress || log.userAgent) && (
                    <div className="text-xs text-muted-foreground flex gap-4">
                      {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                      {log.userAgent && (
                        <span className="truncate max-w-md" title={log.userAgent}>
                          {log.userAgent}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {data?.logs.length === 0 && (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">No activity logs found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or date range
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {data && data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="px-4 py-2 text-sm">
                Page {page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={page === data.pagination.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
