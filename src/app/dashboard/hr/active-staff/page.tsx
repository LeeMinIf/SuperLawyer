"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Users2, Activity, Clock, Search, Filter } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { format, formatDistanceToNow } from "date-fns"

interface StaffMember {
  id: number
  name: string
  email: string
  role: string
  department: string
  departmentColor: string
  isActive: boolean
  lastActivity: string | null
  activityCount: number
  isOnline: boolean
}

export default function ActiveStaffPage() {
  const { data: session } = useSession()
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    fetchStaff()
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStaff, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchStaff = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/hr/active-staff")
      const data = await res.json()

      if (data.success) {
        setStaff(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch staff:", error)
    } finally {
      setLoading(false)
    }
  }

  // Filter staff
  const filteredStaff = staff.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(search.toLowerCase()) ||
      member.email.toLowerCase().includes(search.toLowerCase())

    const matchesDepartment =
      departmentFilter === "all" || member.department === departmentFilter

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "online" && member.isOnline) ||
      (statusFilter === "offline" && !member.isOnline) ||
      (statusFilter === "active" && member.isActive && member.activityCount > 0) ||
      (statusFilter === "inactive" && (!member.isActive || member.activityCount === 0))

    return matchesSearch && matchesDepartment && matchesStatus
  })

  // Get unique departments
  const departments = Array.from(new Set(staff.map((s) => s.department))).filter(Boolean)

  // Calculate stats
  const onlineCount = staff.filter((s) => s.isOnline).length
  const activeToday = staff.filter((s) => s.activityCount > 0).length
  const totalStaff = staff.filter((s) => s.isActive).length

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
        return "bg-purple-500"
      case "Admin":
        return "bg-blue-500"
      case "Manager":
        return "bg-green-500"
      case "PIC":
        return "bg-yellow-500"
      default:
        return "bg-gray-500"
    }
  }

  if (loading && staff.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading staff data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-orange-600">Active Staff Monitoring</h1>
        <p className="text-muted-foreground">Real-time staff activity and online status</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Online Now</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{onlineCount}</div>
            <p className="text-xs text-muted-foreground">
              Active in last hour
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Today</CardTitle>
            <Users2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{activeToday}</div>
            <p className="text-xs text-muted-foreground">
              With activity today
            </p>
          </CardContent>
        </Card>

        <Card className="border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users2 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{totalStaff}</div>
            <p className="text-xs text-muted-foreground">
              Active employees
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
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="online">Online Now</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
                <SelectItem value="active">Active Today</SelectItem>
                <SelectItem value="inactive">Inactive Today</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Staff List */}
      <Card>
        <CardHeader>
          <CardTitle>Staff Members ({filteredStaff.length})</CardTitle>
          <CardDescription>
            Last updated: {format(new Date(), "HH:mm:ss")} • Auto-refreshes every 30s
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredStaff.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* Avatar with online indicator */}
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className={getRoleBadgeColor(member.role)}>
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    {member.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>

                  {/* Staff Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium truncate">{member.name}</p>
                      <Badge variant="outline" className={`${getRoleBadgeColor(member.role)} text-white text-xs`}>
                        {member.role}
                      </Badge>
                      {member.department && (
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: member.departmentColor,
                            color: member.departmentColor,
                          }}
                        >
                          {member.department}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{member.email}</p>
                  </div>

                  {/* Activity Info */}
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {member.activityCount} {member.activityCount === 1 ? "action" : "actions"}
                      </span>
                    </div>

                    {member.lastActivity && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          {formatDistanceToNow(new Date(member.lastActivity), { addSuffix: true })}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Online Status Badge */}
                  <Badge variant={member.isOnline ? "default" : "secondary"} className={member.isOnline ? "bg-green-500" : ""}>
                    {member.isOnline ? "Online" : "Offline"}
                  </Badge>
                </div>
              </div>
            ))}

            {filteredStaff.length === 0 && (
              <div className="text-center py-12">
                <Users2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">No staff found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or search query
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
