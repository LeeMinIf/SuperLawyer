"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  Users,
  Activity,
  TrendingUp,
  Clock,
  AlertCircle,
  BarChart3,
  Calendar
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { format } from "date-fns"
import { AnimatedNumber } from "@/components/ui/animated-number"

interface HRAnalytics {
  summary: {
    totalActiveUsers: number
    activeInTimeframe: number
    totalActivities: number
  }
  departments: Array<{
    id: number
    departmentName: string
    color: string
    totalStaff: number
    activeNow: number
    activityCount: number
  }>
  topPerformers: Array<{
    id: number
    name: string
    email: string
    department: string
    departmentColor: string
    activityCount: number
    lastActivity: string
  }>
  activityHeatmap: Array<{
    hour: number
    count: number
  }>
  activityByType: Array<{
    action: string
    count: number
  }>
  recentActivities: Array<{
    id: number
    action: string
    entityType: string
    details: string
    createdAt: string
    userName: string
    userEmail: string
    department: string
    departmentColor: string
  }>
  timeframe: string
}

export default function HROverviewPage() {
  const { data: session } = useSession()
  const [analytics, setAnalytics] = useState<HRAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState("today")

  useEffect(() => {
    fetchAnalytics()
  }, [timeframe])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/hr/analytics?timeframe=${timeframe}`)
      const data = await res.json()

      if (data.success) {
        setAnalytics(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch HR analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading HR analytics...</p>
        </div>
      </div>
    )
  }

  const maxHeatmapValue = Math.max(...(analytics?.activityHeatmap.map(h => h.count) || [1]))

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">HR Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor staff activity, performance, and department metrics
          </p>
        </div>
        <Select value={timeframe} onValueChange={setTimeframe}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              <AnimatedNumber value={analytics?.summary.totalActiveUsers || 0} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">Active users</p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              <AnimatedNumber value={analytics?.summary.activeInTimeframe || 0} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">
              In {timeframe === "today" ? "today" : `last ${timeframe}`}
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              <AnimatedNumber value={analytics?.summary.totalActivities || 0} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">Actions performed</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Department Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              Department Overview
            </CardTitle>
            <CardDescription>Staff count and activity by department</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analytics?.departments.map((dept) => (
              <div key={dept.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: dept.color }}
                    />
                    <span className="font-medium">{dept.departmentName}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-muted-foreground">
                      {dept.totalStaff} staff
                    </span>
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      {dept.activeNow} online
                    </Badge>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: `${(dept.activityCount / (analytics.summary.totalActivities || 1)) * 100}%`,
                      backgroundColor: dept.color
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {dept.activityCount} activities
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              Top Performers
            </CardTitle>
            <CardDescription>Most active staff members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics?.topPerformers.slice(0, 8).map((performer, index) => (
                <div key={performer.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={index < 3 ? "default" : "secondary"}
                      className={
                        index === 0
                          ? "bg-yellow-500"
                          : index === 1
                          ? "bg-gray-400"
                          : index === 2
                          ? "bg-orange-600"
                          : ""
                      }
                    >
                      #{index + 1}
                    </Badge>
                    <div>
                      <p className="font-medium text-sm">{performer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {performer.department}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">{performer.activityCount} actions</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-orange-600" />
            Activity Heatmap (Today)
          </CardTitle>
          <CardDescription>Hourly activity distribution</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-24 gap-1">
            {Array.from({ length: 24 }, (_, i) => {
              const hourData = analytics?.activityHeatmap.find(h => h.hour === i)
              const intensity = hourData ? (hourData.count / maxHeatmapValue) : 0

              return (
                <div
                  key={i}
                  className="aspect-square rounded relative group cursor-pointer"
                  style={{
                    backgroundColor: `rgba(249, 115, 22, ${intensity})`, // orange-500
                    border: "1px solid rgba(0,0,0,0.1)"
                  }}
                  title={`${i}:00 - ${hourData?.count || 0} activities`}
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 text-[8px]">
                    {i}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>12AM</span>
            <span>6AM</span>
            <span>12PM</span>
            <span>6PM</span>
            <span>11PM</span>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-orange-600" />
            Recent Activities
          </CardTitle>
          <CardDescription>Latest staff actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics?.recentActivities.slice(0, 10).map((activity) => (
              <div key={activity.id} className="flex items-start justify-between border-b pb-3 last:border-0">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{activity.userName}</span>
                    <Badge
                      variant="outline"
                      style={{
                        borderColor: activity.departmentColor,
                        color: activity.departmentColor
                      }}
                    >
                      {activity.department}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {activity.action} - {activity.entityType}
                  </p>
                  {activity.details && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.details}
                    </p>
                  )}
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {format(new Date(activity.createdAt), "HH:mm")}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
