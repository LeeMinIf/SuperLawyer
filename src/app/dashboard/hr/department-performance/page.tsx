"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  BarChart3,
  Users2,
  TrendingUp,
  Activity,
  Award,
  Target,
  Percent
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
import { Progress } from "@/components/ui/progress"

interface DepartmentPerformance {
  id: number
  name: string
  color: string
  headOfDepartment: string | null
  totalStaff: number
  activeStaff: number
  onlineNow: number
  totalActivities: number
  averageActivitiesPerUser: number
  filesHandled: number
  completedFiles: number
  completionRate: number
  topPerformer: {
    name: string
    activityCount: number
  } | null
  performanceScore: number
  ranking: number
}

interface DepartmentData {
  departments: DepartmentPerformance[]
  summary: {
    totalDepartments: number
    totalStaff: number
    totalActivities: number
    averageCompletionRate: number
    topDepartment: string
  }
  timeframe: string
}

export default function DepartmentPerformancePage() {
  const { data: session } = useSession()
  const [data, setData] = useState<DepartmentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState("month")

  useEffect(() => {
    fetchDepartmentPerformance()
  }, [timeframe])

  const fetchDepartmentPerformance = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/hr/department-performance?timeframe=${timeframe}`)
      const result = await res.json()

      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error("Failed to fetch department performance:", error)
    } finally {
      setLoading(false)
    }
  }

  const getRankBadge = (ranking: number) => {
    if (ranking === 1) {
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600">
          <Award className="h-3 w-3 mr-1" />
          #1 Best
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

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading department performance...</p>
        </div>
      </div>
    )
  }

  const maxActivities = Math.max(...(data?.departments.map(d => d.totalActivities) || [1]))

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">
            Department Performance
          </h1>
          <p className="text-muted-foreground">
            Compare performance metrics across all departments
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
        <Card className="border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Departments</CardTitle>
            <BarChart3 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {data?.summary.totalDepartments || 0}
            </div>
            <p className="text-xs text-muted-foreground">Active departments</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {data?.summary.totalStaff || 0}
            </div>
            <p className="text-xs text-muted-foreground">Across all departments</p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {data?.summary.totalActivities || 0}
            </div>
            <p className="text-xs text-muted-foreground">All activities combined</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Department</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {data?.summary.topDepartment || "-"}
            </div>
            <p className="text-xs text-muted-foreground">Best performing</p>
          </CardContent>
        </Card>
      </div>

      {/* Department Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {data?.departments.map((dept) => (
          <Card key={dept.id} className="border-2" style={{ borderColor: `${dept.color}40` }}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: dept.color }}
                  />
                  <div>
                    <CardTitle className="text-xl">{dept.name}</CardTitle>
                    {dept.headOfDepartment && (
                      <CardDescription>Head: {dept.headOfDepartment}</CardDescription>
                    )}
                  </div>
                </div>
                {getRankBadge(dept.ranking)}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Performance Score */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Performance Score</span>
                  <span className="text-sm font-bold" style={{ color: dept.color }}>
                    {dept.performanceScore}%
                  </span>
                </div>
                <Progress
                  value={dept.performanceScore}
                  className="h-3"
                  style={{
                    backgroundColor: `${dept.color}20`,
                  }}
                />
              </div>

              {/* Staff Metrics */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold" style={{ color: dept.color }}>
                    <Users2 className="h-5 w-5" />
                    {dept.totalStaff}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Total Staff</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-green-600">
                    <Activity className="h-5 w-5" />
                    {dept.activeStaff}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Active</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-blue-600">
                    <TrendingUp className="h-5 w-5" />
                    {dept.onlineNow}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Online Now</p>
                </div>
              </div>

              {/* Activity Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">Total Activities</span>
                  </div>
                  <p className="text-2xl font-bold">{dept.totalActivities}</p>
                  <Progress
                    value={(dept.totalActivities / maxActivities) * 100}
                    className="h-1 mt-2"
                  />
                </div>

                <div className="p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">Avg per User</span>
                  </div>
                  <p className="text-2xl font-bold">{dept.averageActivitiesPerUser.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground mt-1">activities/user</p>
                </div>
              </div>

              {/* File Metrics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-lg font-bold">{dept.filesHandled}</p>
                  <p className="text-xs text-muted-foreground">Files Handled</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">{dept.completedFiles}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Percent className="h-4 w-4" />
                    <p className="text-lg font-bold">{dept.completionRate}%</p>
                  </div>
                  <p className="text-xs text-muted-foreground">Completion</p>
                </div>
              </div>

              {/* Top Performer */}
              {dept.topPerformer && (
                <div className="p-3 rounded-lg border" style={{ borderColor: dept.color }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Top Performer</p>
                      <p className="font-medium">{dept.topPerformer.name}</p>
                    </div>
                    <Badge variant="outline" style={{ borderColor: dept.color, color: dept.color }}>
                      {dept.topPerformer.activityCount} activities
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {data?.departments.length === 0 && (
          <Card className="md:col-span-2">
            <CardContent className="text-center py-12">
              <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No department data</h3>
              <p className="text-muted-foreground">
                No department performance data available for this timeframe
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
