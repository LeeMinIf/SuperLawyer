"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  BarChart3,
  Users,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Award,
  BookOpen,
  Download,
  Filter
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"

interface ReportData {
  headcount?: any
  turnover?: any
  leave?: any
  attendance?: any
  performance?: any
  training?: any
  payroll?: any
}

export default function HRReportsPage() {
  const { data: session } = useSession()
  const [reportData, setReportData] = useState<ReportData>({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("headcount")

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/hr/reports?type=all")
      const data = await res.json()

      if (data.success) {
        setReportData(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Generating reports...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">HR Analytics & Reports</h1>
          <p className="text-muted-foreground">Comprehensive workforce analytics and insights</p>
        </div>
        <Button className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export Reports
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="headcount">Headcount</TabsTrigger>
          <TabsTrigger value="turnover">Turnover</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
        </TabsList>

        {/* HEADCOUNT REPORT */}
        <TabsContent value="headcount" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {reportData.headcount?.byStatus?.reduce((sum: number, item: any) => sum + item.count, 0) || 0}
                </div>
              </CardContent>
            </Card>

            {reportData.headcount?.byStatus?.slice(0, 3).map((status: any) => (
              <Card key={status.employmentStatus}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{status.employmentStatus}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{status.count}</div>
                  <p className="text-xs text-muted-foreground">
                    Avg: RM {status.avgSalary?.toLocaleString() || 0}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* By Department */}
            <Card>
              <CardHeader>
                <CardTitle>Headcount by Department</CardTitle>
                <CardDescription>Employee distribution across departments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {reportData.headcount?.byDepartment?.map((dept: any) => (
                  <div key={dept.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: dept.color }}
                        />
                        <span className="font-medium">{dept.departmentName}</span>
                      </div>
                      <Badge variant="outline">{dept.employeeCount} employees</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                      <span>Permanent: {dept.permanentCount}</span>
                      <span>Probation: {dept.probationCount}</span>
                      <span>Contract: {dept.contractCount}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* By Gender & Grade */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Gender Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {reportData.headcount?.byGender?.map((gender: any) => (
                      <div key={gender.gender} className="flex items-center justify-between">
                        <span className="font-medium">{gender.gender || 'Not Specified'}</span>
                        <Badge>{gender.count}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>By Job Grade</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {reportData.headcount?.byGrade?.map((grade: any) => (
                      <div key={grade.jobGrade} className="flex items-center justify-between">
                        <span className="font-medium">{grade.jobGrade}</span>
                        <div className="text-right">
                          <Badge variant="outline">{grade.count}</Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            RM {grade.avgSalary?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* TURNOVER REPORT */}
        <TabsContent value="turnover" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
                <Users className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {reportData.turnover?.summary?.activeCount || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="border-red-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Resigned</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {reportData.turnover?.summary?.resignedCount || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Terminated</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {reportData.turnover?.summary?.terminatedCount || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Avg Tenure</CardTitle>
                <Calendar className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {reportData.turnover?.avgTenureYears || 0} yrs
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Resignations by Month ({new Date().getFullYear()})</CardTitle>
              <CardDescription>Monthly resignation trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {reportData.turnover?.resignationsByMonth?.map((month: any) => {
                  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                  return (
                    <div key={month.month} className="flex items-center gap-4">
                      <span className="w-12 text-sm font-medium">{monthNames[month.month - 1]}</span>
                      <Progress value={(month.count / 10) * 100} className="flex-1" />
                      <Badge>{month.count}</Badge>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* LEAVE REPORT */}
        <TabsContent value="leave" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Leave Utilization ({new Date().getFullYear()})</CardTitle>
              <CardDescription>Leave balance and usage statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Total Entitlement</TableHead>
                    <TableHead>Used</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Utilization Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.leave?.utilization?.map((leave: any) => (
                    <TableRow key={leave.leaveTypeName}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: leave.color }}
                          />
                          <span className="font-medium">{leave.leaveTypeName}</span>
                        </div>
                      </TableCell>
                      <TableCell>{leave.totalEntitlement} days</TableCell>
                      <TableCell>{leave.totalUsed} days</TableCell>
                      <TableCell>{leave.totalBalance} days</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={leave.utilizationRate} className="w-24" />
                          <span className="text-sm">{leave.utilizationRate}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Leave Applications by Status</CardTitle>
              </CardHeader>
              <CardContent>
                {reportData.leave?.applications?.map((app: any) => (
                  <div key={app.status} className="flex items-center justify-between mb-2">
                    <span className="font-medium">{app.status}</span>
                    <div className="text-right">
                      <Badge variant="outline">{app.count} applications</Badge>
                      <p className="text-xs text-muted-foreground">{app.totalDays} days</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Leave Takers</CardTitle>
                <CardDescription>Most leave days taken (approved)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {reportData.leave?.topTakers?.map((emp: any, index: number) => (
                    <div key={emp.employeeNumber} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">#{index + 1}</Badge>
                        <div>
                          <p className="font-medium text-sm">{emp.fullName}</p>
                          <p className="text-xs text-muted-foreground">{emp.departmentName}</p>
                        </div>
                      </div>
                      <Badge>{emp.totalLeaveDays} days</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ATTENDANCE REPORT */}
        <TabsContent value="attendance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Present</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {reportData.attendance?.summary?.presentCount || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="border-red-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Absent</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {reportData.attendance?.summary?.absentCount || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="border-yellow-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Late Arrivals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {reportData.attendance?.summary?.lateCount || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Half Day</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {reportData.attendance?.summary?.halfDayCount || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Punctuality Report - Most Late Arrivals</CardTitle>
              <CardDescription>Current month</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Late Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.attendance?.lateArrivals?.map((emp: any, index: number) => (
                    <TableRow key={emp.employeeNumber}>
                      <TableCell>
                        <Badge variant={index < 3 ? "destructive" : "outline"}>
                          #{index + 1}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{emp.fullName}</p>
                          <p className="text-sm text-muted-foreground">{emp.employeeNumber}</p>
                        </div>
                      </TableCell>
                      <TableCell>{emp.departmentName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-yellow-100">
                          {emp.lateCount} times
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PERFORMANCE REPORT */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Rating Distribution</CardTitle>
              <CardDescription>Completed performance reviews</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportData.performance?.distribution?.map((rating: any) => {
                  const ratingNames = ['Poor', 'Below Expectations', 'Meets Expectations', 'Exceeds Expectations', 'Outstanding']
                  const total = reportData.performance?.distribution?.reduce((sum: number, r: any) => sum + r.count, 0) || 1
                  const percentage = (rating.count / total) * 100

                  return (
                    <div key={rating.overallRating} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {ratingNames[rating.overallRating - 1]} ({rating.overallRating}/5)
                        </span>
                        <Badge>{rating.count} employees</Badge>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Performers (Rating ≥ 4)</CardTitle>
              <CardDescription>Employees with excellent performance ratings</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Review Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.performance?.topPerformers?.map((emp: any) => (
                    <TableRow key={emp.employeeNumber}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{emp.fullName}</p>
                          <p className="text-sm text-muted-foreground">{emp.employeeNumber}</p>
                        </div>
                      </TableCell>
                      <TableCell>{emp.departmentName}</TableCell>
                      <TableCell>
                        <Badge className="bg-green-500">
                          {emp.overallRating}/5
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(emp.reviewDate).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TRAINING REPORT */}
        <TabsContent value="training" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Programs</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {reportData.training?.summary?.totalPrograms || 0}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {reportData.training?.summary?.totalParticipants || 0}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Budget</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  RM {(reportData.training?.summary?.totalBudget || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Spent</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  RM {(reportData.training?.summary?.totalSpent || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Training Programs by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {reportData.training?.byStatus?.map((status: any) => (
                    <div key={status.status} className="flex items-center justify-between">
                      <span className="font-medium">{status.status}</span>
                      <Badge>{status.count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Most Active Trainees</CardTitle>
                <CardDescription>Top training participants</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {reportData.training?.activeTrainees?.map((emp: any, index: number) => (
                    <div key={emp.employeeNumber} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">#{index + 1}</Badge>
                        <div>
                          <p className="font-medium text-sm">{emp.fullName}</p>
                          <p className="text-xs text-muted-foreground">{emp.departmentName}</p>
                        </div>
                      </div>
                      <Badge>{emp.programsAttended} programs</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* PAYROLL REPORT */}
        <TabsContent value="payroll" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Monthly Salary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  RM {(reportData.payroll?.summary?.totalMonthlySalary || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Salary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  RM {(reportData.payroll?.summary?.avgSalary || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Minimum</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  RM {(reportData.payroll?.summary?.minSalary || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Maximum</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  RM {(reportData.payroll?.summary?.maxSalary || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payroll Cost by Department</CardTitle>
              <CardDescription>Total salary expenses per department</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead>Employees</TableHead>
                    <TableHead>Total Salary</TableHead>
                    <TableHead>Avg Salary</TableHead>
                    <TableHead>Min-Max</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.payroll?.byDepartment?.map((dept: any) => (
                    <TableRow key={dept.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: dept.color }}
                          />
                          <span className="font-medium">{dept.departmentName}</span>
                        </div>
                      </TableCell>
                      <TableCell>{dept.employeeCount}</TableCell>
                      <TableCell className="font-medium">
                        RM {(dept.totalSalary || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>RM {(dept.avgSalary || 0).toLocaleString()}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        RM {dept.minSalary?.toLocaleString()} - RM {dept.maxSalary?.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Salary Distribution</CardTitle>
              <CardDescription>Employee count by salary range</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportData.payroll?.distribution?.map((range: any) => {
                  const total = reportData.payroll?.distribution?.reduce((sum: number, r: any) => sum + r.count, 0) || 1
                  const percentage = (range.count / total) * 100

                  return (
                    <div key={range.salaryRange} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{range.salaryRange}</span>
                        <Badge>{range.count} employees</Badge>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
