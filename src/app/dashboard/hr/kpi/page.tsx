"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  Award,
  BarChart3,
  Star,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface KPIData {
  summary: {
    totalActiveKPIs: number
    individualKPIs: number
    departmentKPIs: number
    overallAvgScore: number
    overallAvgAchievement: number
    excellentPerformers: number
    goodPerformers: number
    needsImprovement: number
    employeesWithKPI: number
    departmentsWithKPI: number
  }
  kpiScores: Array<{
    id: number
    measurementDate: string
    periodStart: string
    periodEnd: string
    actualValue: number
    targetValue: number
    achievementPercentage: number
    score: number
    rating: string
    remarks: string
    metricName: string
    metricCode: string
    metricDescription: string
    employeeName: string
    employeeEmail: string
    departmentName: string
    departmentColor: string
    targetType: string
  }>
  topPerformers: Array<{
    id: number
    name: string
    email: string
    department: string
    departmentColor: string
    avgScore: number
    avgAchievement: number
    totalKPIs: number
    excellentCount: number
    goodCount: number
    needsImprovementCount: number
  }>
  departmentPerformance: Array<{
    id: number
    departmentName: string
    color: string
    totalKPIs: number
    avgScore: number
    avgAchievement: number
    outstandingCount: number
    exceedsCount: number
    meetsCount: number
    belowCount: number
    poorCount: number
  }>
  contributionsSummary: Array<{
    metricName: string
    employeeName: string
    totalFiles: number
    totalPoints: number
    totalRevenue: number
    avgCompletionDays: number
  }>
}

export default function KPIDashboardPage() {
  const { data: session } = useSession()
  const [kpiData, setKpiData] = useState<KPIData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    fetchKPIData()
  }, [])

  const fetchKPIData = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/hr/kpi`)
      const data = await res.json()

      if (data.success) {
        setKpiData(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch KPI data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getRatingColor = (rating: string) => {
    const colors: Record<string, string> = {
      Outstanding: "bg-purple-100 text-purple-800 border-purple-300",
      Exceeds: "bg-green-100 text-green-800 border-green-300",
      Meets: "bg-blue-100 text-blue-800 border-blue-300",
      Below: "bg-orange-100 text-orange-800 border-orange-300",
      Poor: "bg-red-100 text-red-800 border-red-300"
    }
    return colors[rating] || "bg-gray-100 text-gray-800"
  }

  const renderStars = (score: number) => {
    const fullStars = Math.floor(score)
    const hasHalfStar = score % 1 >= 0.5
    const stars = []

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        )
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Star key={i} className="w-4 h-4 fill-yellow-400/50 text-yellow-400" />
        )
      } else {
        stars.push(
          <Star key={i} className="w-4 h-4 fill-gray-200 text-gray-300" />
        )
      }
    }

    return <div className="flex gap-0.5">{stars}</div>
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
          <p className="mt-4 text-sm text-muted-foreground">Loading KPI data...</p>
        </div>
      </div>
    )
  }

  if (!kpiData) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground">No KPI data available</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">KPI Dashboard</h1>
        <p className="text-muted-foreground">Monitor individual and department performance metrics</p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active KPIs</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.summary.totalActiveKPIs}</div>
            <p className="text-xs text-muted-foreground">
              {kpiData.summary.individualKPIs} individual • {kpiData.summary.departmentKPIs} department
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {kpiData.summary.overallAvgScore?.toFixed(1) || "0.0"}
            </div>
            <p className="text-xs text-muted-foreground">
              {kpiData.summary.overallAvgAchievement?.toFixed(0)}% achievement rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performers</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {kpiData.summary.excellentPerformers}
            </div>
            <p className="text-xs text-muted-foreground">
              Score ≥ 4 (Outstanding/Exceeds)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Needs Improvement</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {kpiData.summary.needsImprovement}
            </div>
            <p className="text-xs text-muted-foreground">
              Score ≤ 2 (Below/Poor)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="individual">Individual KPIs</TabsTrigger>
          <TabsTrigger value="department">Department KPIs</TabsTrigger>
          <TabsTrigger value="leaderboard">Top Performers</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Top Performers Card */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
                <CardDescription>Ranked by average KPI scores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {kpiData.topPerformers.slice(0, 5).map((performer, index) => (
                    <div key={performer.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{performer.name}</p>
                          <Badge variant="outline" className="text-xs mt-1">
                            {performer.department}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        {renderStars(performer.avgScore)}
                        <p className="text-xs text-muted-foreground mt-1">
                          {performer.avgScore.toFixed(1)} • {performer.avgAchievement?.toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Department Performance Card */}
            <Card>
              <CardHeader>
                <CardTitle>Department Performance</CardTitle>
                <CardDescription>Average scores by department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {kpiData.departmentPerformance.map((dept) => (
                    <div key={dept.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: dept.color }}
                          />
                          <span className="font-medium">{dept.departmentName}</span>
                        </div>
                        {renderStars(dept.avgScore)}
                      </div>
                      <Progress value={dept.avgAchievement} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{dept.avgScore.toFixed(1)} average score</span>
                        <span>{dept.avgAchievement?.toFixed(0)}% achievement</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Individual KPIs Tab */}
        <TabsContent value="individual" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Individual Performance Metrics</CardTitle>
              <CardDescription>Detailed breakdown of personal KPIs</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Metric</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Actual</TableHead>
                    <TableHead>Achievement</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kpiData.kpiScores
                    .filter(kpi => kpi.targetType === 'Individual')
                    .map((kpi) => (
                      <TableRow key={kpi.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{kpi.employeeName}</p>
                            <p className="text-sm text-muted-foreground">{kpi.departmentName}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{kpi.metricName}</p>
                            <p className="text-sm text-muted-foreground">{kpi.metricCode}</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold">{kpi.targetValue}</TableCell>
                        <TableCell className="font-bold">{kpi.actualValue}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Progress value={kpi.achievementPercentage} className="h-2" />
                            <span className="text-sm font-semibold">{kpi.achievementPercentage?.toFixed(0)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getRatingColor(kpi.rating)}>
                            {kpi.rating}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {renderStars(kpi.score)}
                            <span className="text-xs text-muted-foreground">{kpi.score.toFixed(1)}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Department KPIs Tab */}
        <TabsContent value="department" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Department KPI Scores</CardTitle>
              <CardDescription>Team-level performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead>Metric</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Actual</TableHead>
                    <TableHead>Achievement</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kpiData.kpiScores
                    .filter(kpi => kpi.targetType === 'Department')
                    .map((kpi) => (
                      <TableRow key={kpi.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: kpi.departmentColor }}
                            />
                            <span className="font-medium">{kpi.departmentName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{kpi.metricName}</p>
                            <p className="text-sm text-muted-foreground">{kpi.metricCode}</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold">{kpi.targetValue}</TableCell>
                        <TableCell className="font-bold">{kpi.actualValue}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Progress value={kpi.achievementPercentage} className="h-2" />
                            <span className="text-sm font-semibold">{kpi.achievementPercentage?.toFixed(0)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getRatingColor(kpi.rating)}>
                            {kpi.rating}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {renderStars(kpi.score)}
                            <span className="text-xs text-muted-foreground">{kpi.score.toFixed(1)}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee Leaderboard</CardTitle>
              <CardDescription>Ranked by average KPI score and achievement rate</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Rank</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Total KPIs</TableHead>
                    <TableHead>Avg Score</TableHead>
                    <TableHead>Achievement</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kpiData.topPerformers.map((performer, index) => (
                    <TableRow key={performer.id}>
                      <TableCell>
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{performer.name}</p>
                          <p className="text-sm text-muted-foreground">{performer.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          style={{ borderColor: performer.departmentColor }}
                        >
                          {performer.department}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold">{performer.totalKPIs}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {renderStars(performer.avgScore)}
                          <span className="text-xs text-muted-foreground">{performer.avgScore.toFixed(1)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={performer.avgAchievement} className="h-2 w-24" />
                          <span className="text-sm font-semibold">{performer.avgAchievement?.toFixed(0)}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
