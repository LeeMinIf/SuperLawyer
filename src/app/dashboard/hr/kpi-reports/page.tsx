"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  TrendingUp,
  Users,
  Activity,
  FileText,
  Calendar,
  BarChart3,
  Clock,
  Award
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
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts"
import { format } from "date-fns"

interface KPIData {
  summary: {
    totalStaff: number
    activeStaff: number
    staffWithActivity: number
    totalActivities: number
    uniqueFilesAccessed: number
    completedFiles: number
    avgDailyActivities: number
  }
  dailyTrends: Array<{
    date: string
    activeUsers: number
    totalActivities: number
    filesAccessed: number
    logins: number
  }>
  weeklyMetrics: Array<{
    week: number
    weekStart: string
    weekEnd: string
    activeUsers: number
    totalActivities: number
    filesAccessed: number
    movingAverage: number
  }>
  monthlyMetrics: Array<{
    month: string
    activeUsers: number
    totalActivities: number
    filesAccessed: number
    completedFiles: number
  }>
  departmentDistribution: Array<{
    department: string
    color: string
    totalActivities: number
    activeStaff: number
  }>
  peakHours: Array<{
    hour: number
    activityCount: number
    uniqueUsers: number
  }>
  topPerformers: Array<{
    id: number
    name: string
    email: string
    department: string
    departmentColor: string
    totalActivities: number
    filesHandled: number
    activeDays: number
  }>
  period: string
  days: number
}

export default function KPIReportsPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<KPIData | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState("daily")
  const [days, setDays] = useState("30")

  useEffect(() => {
    fetchKPIData()
  }, [period, days])

  const fetchKPIData = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/hr/kpi-reports?period=${period}&days=${days}`)
      const result = await res.json()

      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error("Failed to fetch KPI reports:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading KPI reports...</p>
        </div>
      </div>
    )
  }

  const completionRate = data?.summary.uniqueFilesAccessed
    ? Math.round((data.summary.completedFiles / data.summary.uniqueFilesAccessed) * 100)
    : 0

  const engagementRate = data?.summary.totalStaff
    ? Math.round((data.summary.staffWithActivity / data.summary.totalStaff) * 100)
    : 0

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">
            KPI Reports
          </h1>
          <p className="text-muted-foreground">
            Staff performance metrics and analytics
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="60">Last 60 Days</SelectItem>
              <SelectItem value="90">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Staff Engagement</CardTitle>
            <Users className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {engagementRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              {data?.summary.staffWithActivity} of {data?.summary.totalStaff} staff active
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {data?.summary.totalActivities?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Avg {Math.round(data?.summary.avgDailyActivities || 0)} per day
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Files Accessed</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {data?.summary.uniqueFilesAccessed || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {data?.summary.completedFiles || 0} completed
            </p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {completionRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              File completion rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Daily Activity Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-orange-600" />
            Daily Activity Trends
          </CardTitle>
          <CardDescription>Activity patterns over the last {days} days</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data?.dailyTrends ? [...data.dailyTrends].reverse() : []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => format(new Date(value), "MMM dd")}
              />
              <YAxis />
              <Tooltip
                labelFormatter={(value) => format(new Date(value), "MMMM dd, yyyy")}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="totalActivities"
                stroke="#f97316"
                fill="#fed7aa"
                name="Total Activities"
              />
              <Area
                type="monotone"
                dataKey="activeUsers"
                stroke="#3b82f6"
                fill="#bfdbfe"
                name="Active Users"
              />
              <Area
                type="monotone"
                dataKey="filesAccessed"
                stroke="#10b981"
                fill="#a7f3d0"
                name="Files Accessed"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Department Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              Department Activity Distribution
            </CardTitle>
            <CardDescription>Activity breakdown by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data?.departmentDistribution}
                  dataKey="totalActivities"
                  nameKey="department"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry: any) => entry.department}
                >
                  {data?.departmentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Peak Performance Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              Peak Performance Hours
            </CardTitle>
            <CardDescription>Hourly activity distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data?.peakHours}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="hour"
                  tickFormatter={(value) => `${value}:00`}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(value) => `${value}:00 - ${value}:59`}
                />
                <Legend />
                <Bar
                  dataKey="activityCount"
                  fill="#f97316"
                  name="Activities"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="uniqueUsers"
                  fill="#3b82f6"
                  name="Active Users"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-orange-600" />
            Monthly Performance Trends
          </CardTitle>
          <CardDescription>Monthly aggregated metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.monthlyMetrics.reverse()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="totalActivities"
                stroke="#f97316"
                strokeWidth={2}
                name="Total Activities"
              />
              <Line
                type="monotone"
                dataKey="filesAccessed"
                stroke="#10b981"
                strokeWidth={2}
                name="Files Accessed"
              />
              <Line
                type="monotone"
                dataKey="completedFiles"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Completed Files"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Performers Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-orange-600" />
            Top Performers
          </CardTitle>
          <CardDescription>Most active staff in the last {days} days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data?.topPerformers.map((performer, index) => (
              <div
                key={performer.id}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div className="flex items-center gap-4">
                  <Badge
                    variant={index < 3 ? "default" : "secondary"}
                    className={
                      index === 0
                        ? "bg-yellow-500 hover:bg-yellow-600"
                        : index === 1
                        ? "bg-gray-400 hover:bg-gray-500"
                        : index === 2
                        ? "bg-orange-600 hover:bg-orange-700"
                        : ""
                    }
                  >
                    #{index + 1}
                  </Badge>
                  <div>
                    <p className="font-medium">{performer.name}</p>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        style={{
                          borderColor: performer.departmentColor,
                          color: performer.departmentColor
                        }}
                      >
                        {performer.department}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {performer.email}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-orange-600">
                    {performer.totalActivities.toLocaleString()}
                  </p>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span>{performer.filesHandled} files</span>
                    <span>{performer.activeDays} days active</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
