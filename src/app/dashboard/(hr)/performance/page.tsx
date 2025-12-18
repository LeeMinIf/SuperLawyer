"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  TrendingUp,
  Award,
  BarChart3,
  Users2,
  FileText,
  Clock,
  Target,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { format } from "date-fns"

interface PerformanceData {
  summary: {
    topPerformer: string
    averageActivityPerUser: number
    totalActivities: number
    mostActiveDay: string
  }
  performers: Array<{
    id: number
    name: string
    email: string
    role: string
    department: string
    departmentColor: string
    totalActivities: number
    filesHandled: number
    completedFiles: number
    averageResponseTime: number
    lastActivity: string
    ranking: number
    performanceScore: number
  }>
  departmentComparison: Array<{
    department: string
    color: string
    totalActivities: number
    avgActivitiesPerUser: number
    userCount: number
  }>
  timeframe: string
}

export default function StaffPerformancePage() {
  const { data: session } = useSession()
  const [performance, setPerformance] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState("month")

  useEffect(() => {
    fetchPerformance()
  }, [timeframe])

  const fetchPerformance = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/hr/performance?timeframe=${timeframe}`)
      const data = await res.json()

      if (data.success) {
        setPerformance(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch performance data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getRankBadge = (ranking: number) => {
    if (ranking === 1) {
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600">
          <Award className="h-3 w-3 mr-1" />
          #1
        </Badge>
      )
    } else if (ranking === 2) {
      return (
        <Badge className="bg-gray-400 hover:bg-gray-500">
          <Award className="h-3 w-3 mr-1" />
          #2
        </Badge>
      )
    } else if (ranking === 3) {
      return (
        <Badge className="bg-orange-600 hover:bg-orange-700">
          <Award className="h-3 w-3 mr-1" />
          #3
        </Badge>
      )
    } else {
      return (
        <Badge variant="secondary">
          #{ranking}
        </Badge>
      )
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

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading performance data...</p>
        </div>
      </div>
    )
  }

  const maxActivities = Math.max(...(performance?.performers.map(p => p.totalActivities) || [1]))

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">Staff Performance</h1>
          <p className="text-muted-foreground">
            Detailed performance metrics and rankings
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
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-yellow-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {performance?.summary.topPerformer || "-"}
            </div>
            <p className="text-xs text-muted-foreground">Most active staff</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {performance?.summary.totalActivities || 0}
            </div>
            <p className="text-xs text-muted-foreground">All staff combined</p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg per User</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {performance?.summary.averageActivityPerUser.toFixed(1) || 0}
            </div>
            <p className="text-xs text-muted-foreground">Average activities</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Most Active Day</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {performance?.summary.mostActiveDay || "-"}
            </div>
            <p className="text-xs text-muted-foreground">Peak activity day</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Performance Rankings */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              Performance Rankings
            </CardTitle>
            <CardDescription>Staff ranked by activity and performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {performance?.performers.map((performer) => (
                <div key={performer.id} className="p-4 rounded-lg border space-y-3">
                  {/* Header Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getRankBadge(performer.ranking)}
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className={getRoleBadgeColor(performer.role)}>
                          {getInitials(performer.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{performer.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{performer.role}</span>
                          {performer.department && (
                            <>
                              <span>•</span>
                              <span style={{ color: performer.departmentColor }}>
                                {performer.department}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-orange-600">
                        {performer.performanceScore}%
                      </div>
                      <p className="text-xs text-muted-foreground">Performance</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <Progress
                    value={(performer.totalActivities / maxActivities) * 100}
                    className="h-2"
                  />

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{performer.totalActivities}</p>
                        <p className="text-xs text-muted-foreground">Activities</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{performer.filesHandled}</p>
                        <p className="text-xs text-muted-foreground">Files</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{performer.completedFiles}</p>
                        <p className="text-xs text-muted-foreground">Completed</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{performer.averageResponseTime}h</p>
                        <p className="text-xs text-muted-foreground">Avg Time</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Department Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users2 className="h-5 w-5 text-orange-600" />
              Department Comparison
            </CardTitle>
            <CardDescription>Activity by department</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {performance?.departmentComparison.map((dept) => (
              <div key={dept.department} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: dept.color }}
                    />
                    <span className="font-medium text-sm">{dept.department}</span>
                  </div>
                  <Badge variant="outline">{dept.userCount} staff</Badge>
                </div>
                <Progress
                  value={(dept.totalActivities / (performance.summary.totalActivities || 1)) * 100}
                  className="h-2"
                  style={{ backgroundColor: `${dept.color}20` }}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{dept.totalActivities} activities</span>
                  <span>{dept.avgActivitiesPerUser.toFixed(1)} avg/user</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
