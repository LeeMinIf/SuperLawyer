"use client"

/**
 * TAT Compliance Monitoring Page for Conveyancing Managers
 * Monitor Turn-Around Time compliance, overdue files, and team performance
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  FileText,
  AlertCircle,
  Users2,
} from "lucide-react"
import { toast } from "sonner"

interface OverviewData {
  totalFiles: number
  onTimeFiles: number
  overdueFiles: number
  complianceRate: number
  avgCompletionDays: number
  avgTargetDays: number
}

interface PICCompliance {
  picId: number
  picName: string
  totalFiles: number
  onTimeFiles: number
  overdueFiles: number
  complianceRate: number
  avgCompletionDays: number
}

interface OverdueStage {
  fileId: number
  refNumber: string
  clientName: string
  stageId: number
  stageName: string
  pic: string
  startDate: string
  daysOverdue: number
  status: string
}

interface ApproachingDeadline {
  fileId: number
  refNumber: string
  clientName: string
  stageName: string
  pic: string
  startDate: string
  daysElapsed: number
  status: string
}

interface TATData {
  overview: OverviewData
  picCompliance: PICCompliance[]
  overdueStages: OverdueStage[]
  approachingDeadlines: ApproachingDeadline[]
}

export default function TATCompliancePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<TATData | null>(null)
  const [loading, setLoading] = useState(true)

  // Access control check
  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push("/login")
      return
    }

    const userRole = session.user.role
    const userDepartment = session.user.department

    const isAuthorized =
      userRole === 'SuperAdmin' ||
      userRole === 'Admin' ||
      (userRole === 'Manager' && userDepartment === 'Conveyancing')

    if (!isAuthorized) {
      toast.error("Access denied. Conveyancing managers only.")
      router.push("/dashboard")
      return
    }
  }, [session, status, router])

  // Fetch TAT compliance data
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const res = await fetch('/api/conveyancing/tat-compliance')
        const json = await res.json()

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch TAT compliance data')
        }

        if (json.success) {
          setData(json.data)
        }
      } catch (error: any) {
        console.error('Error fetching TAT compliance data:', error)
        toast.error(error.message || 'Failed to load TAT compliance data')
      } finally {
        setLoading(false)
      }
    }

    if (session?.user) {
      fetchData()
    }
  }, [session])

  // Get compliance color based on rate
  const getComplianceColor = (rate: number) => {
    if (rate >= 90) return "text-green-600"
    if (rate >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  const getComplianceBadgeVariant = (rate: number): "default" | "secondary" | "destructive" => {
    if (rate >= 90) return "secondary"
    if (rate >= 70) return "default"
    return "destructive"
  }

  // Loading skeleton
  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">TAT Compliance Monitoring</h2>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-lg" />
            ))}
          </div>
          <div className="h-64 bg-muted rounded-lg" />
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Failed to load TAT compliance data</AlertDescription>
        </Alert>
      </div>
    )
  }

  const { overview, picCompliance, overdueStages, approachingDeadlines } = data

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">TAT Compliance Monitoring</h2>
          <p className="text-muted-foreground">
            Track Turn-Around Time performance and identify overdue files
          </p>
        </div>
      </div>

      {/* Tabs Layout */}
      {data && (
      <Tabs defaultValue="overview" className="flex flex-col md:flex-row gap-4 md:gap-6">
        {/* Left Sidebar - Tab List */}
        <div className="md:w-64 shrink-0">
          <Card className="sticky top-20 md:top-24 shadow-lg">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                View Options
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <TabsList className="flex flex-col h-auto w-full bg-transparent p-2 space-y-1">
                <TabsTrigger
                  value="overview"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <TrendingUp className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Overview</span>
                    <span className="text-xs opacity-80">Compliance summary</span>
                  </div>
                </TabsTrigger>

                <TabsTrigger
                  value="pic-performance"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <Users2 className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">PIC Performance</span>
                    <span className="text-xs opacity-80">Team compliance rates</span>
                  </div>
                </TabsTrigger>

                <TabsTrigger
                  value="overdue"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <AlertTriangle className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Overdue Stages</span>
                    <span className="text-xs opacity-80">Critical attention needed</span>
                  </div>
                  {overdueStages.length > 0 && (
                    <Badge variant="destructive" className="ml-auto">
                      {overdueStages.length}
                    </Badge>
                  )}
                </TabsTrigger>

                <TabsTrigger
                  value="approaching"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <AlertCircle className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Approaching Deadlines</span>
                    <span className="text-xs opacity-80">Requires follow-up</span>
                  </div>
                  {approachingDeadlines.length > 0 && (
                    <Badge variant="secondary" className="ml-auto">
                      {approachingDeadlines.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 space-y-4">
          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-0 space-y-4">
            {/* Compliance Overview Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {/* Overall Compliance Rate */}
              <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overall Compliance</CardTitle>
                  <TrendingUp className={`h-4 w-4 ${getComplianceColor(overview.complianceRate)}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${getComplianceColor(overview.complianceRate)}`}>
                    {overview.complianceRate}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {overview.totalFiles} files completed
                  </p>
                </CardContent>
              </Card>

              {/* On-Time Files */}
              <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">On-Time Files</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{overview.onTimeFiles}</div>
                  <p className="text-xs text-muted-foreground">
                    Completed within target
                  </p>
                </CardContent>
              </Card>

              {/* Overdue Files */}
              <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overdue Files</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{overview.overdueFiles}</div>
                  <p className="text-xs text-muted-foreground">
                    Exceeded target TAT
                  </p>
                </CardContent>
              </Card>

              {/* Average Completion Time */}
              <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Completion</CardTitle>
                  <Clock className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{overview.avgCompletionDays}</div>
                  <p className="text-xs text-muted-foreground">
                    days (target: {overview.avgTargetDays}d)
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* PIC Performance Tab */}
          <TabsContent value="pic-performance" className="mt-0 space-y-4">
            <Card className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  TAT Compliance by PIC
                </CardTitle>
                <CardDescription>
                  Team performance metrics based on completed files (last 6 months)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>PIC Name</TableHead>
                      <TableHead className="text-center">Total Files</TableHead>
                      <TableHead className="text-center">On-Time</TableHead>
                      <TableHead className="text-center">Overdue</TableHead>
                      <TableHead className="text-center">Compliance %</TableHead>
                      <TableHead className="text-right">Avg Days</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {picCompliance.map((pic) => (
                      <TableRow key={pic.picId} className="hover:bg-muted/50 transition-colors cursor-pointer">
                        <TableCell className="font-medium">{pic.picName}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline">{pic.totalFiles}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            {pic.onTimeFiles}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {pic.overdueFiles > 0 ? (
                            <Badge variant="destructive">{pic.overdueFiles}</Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">0</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={getComplianceBadgeVariant(pic.complianceRate)}>
                            {pic.complianceRate}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {pic.avgCompletionDays} days
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {picCompliance.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    No completed files in selected date range
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Overdue Stages Tab */}
          <TabsContent value="overdue" className="mt-0 space-y-4">
            {/* Overdue Stages Alert */}
            {overdueStages.length > 0 && (
              <Alert variant="destructive" className="hover:shadow-lg transition-shadow duration-200">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Critical: Overdue Stages Requiring Immediate Attention</AlertTitle>
                <AlertDescription>
                  {overdueStages.length} stage{overdueStages.length > 1 ? "s are" : " is"} currently overdue
                </AlertDescription>
              </Alert>
            )}

            {/* Overdue Stages Table */}
            {overdueStages.length > 0 ? (
              <Card className="border-red-200 hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    Overdue Stages
                  </CardTitle>
                  <CardDescription>
                    Active stages that are currently past their target completion date
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File Ref</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Stage</TableHead>
                        <TableHead>PIC</TableHead>
                        <TableHead>Started</TableHead>
                        <TableHead className="text-right">Days Overdue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overdueStages.map((stage) => {
                        const startDate = new Date(stage.startDate)
                        const formattedDate = startDate.toLocaleDateString('en-MY', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })

                        return (
                          <TableRow key={`${stage.fileId}-${stage.stageId}`} className="hover:bg-muted/50 transition-colors cursor-pointer">
                            <TableCell>
                              <Link
                                href={`/dashboard/files/${stage.fileId}`}
                                className="text-blue-600 hover:underline font-medium"
                              >
                                {stage.refNumber}
                              </Link>
                            </TableCell>
                            <TableCell>{stage.clientName || "N/A"}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{stage.stageName}</Badge>
                            </TableCell>
                            <TableCell>{stage.pic || "Unassigned"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formattedDate}
                            </TableCell>
                            <TableCell className="text-right">
                              <Badge variant="destructive" className="gap-1">
                                <AlertTriangle className="h-3 w-3" />
                                {stage.daysOverdue} days
                              </Badge>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="flex items-center justify-center h-32 text-muted-foreground">
                  <div className="text-center space-y-2">
                    <CheckCircle2 className="h-8 w-8 mx-auto text-green-600" />
                    <p className="font-medium">No overdue stages!</p>
                    <p className="text-sm">All active stages are within target TAT</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Approaching Deadlines Tab */}
          <TabsContent value="approaching" className="mt-0 space-y-4">
            {/* Approaching Deadlines Alert */}
            {approachingDeadlines.length > 0 && (
              <Alert className="hover:shadow-lg transition-shadow duration-200">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Approaching Deadlines</AlertTitle>
                <AlertDescription>
                  {approachingDeadlines.length} stage{approachingDeadlines.length > 1 ? "s" : ""} in progress for 5+ days - may need attention
                </AlertDescription>
              </Alert>
            )}

            {/* Approaching Deadlines Table */}
            {approachingDeadlines.length > 0 ? (
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-600">
                    <AlertCircle className="h-5 w-5" />
                    Stages Requiring Attention
                  </CardTitle>
                  <CardDescription>
                    Stages in progress for 5+ days that may need follow-up
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File Ref</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Stage</TableHead>
                        <TableHead>PIC</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Days Elapsed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {approachingDeadlines.map((stage) => (
                        <TableRow key={`${stage.fileId}-${stage.stageName}`} className="hover:bg-muted/50 transition-colors cursor-pointer">
                          <TableCell>
                            <Link
                              href={`/dashboard/files/${stage.fileId}`}
                              className="text-blue-600 hover:underline font-medium"
                            >
                              {stage.refNumber}
                            </Link>
                          </TableCell>
                          <TableCell>{stage.clientName || "N/A"}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{stage.stageName}</Badge>
                          </TableCell>
                          <TableCell>{stage.pic || "Unassigned"}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{stage.status}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="default" className="bg-yellow-600">
                              {stage.daysElapsed} days
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="flex items-center justify-center h-32 text-muted-foreground">
                  <div className="text-center space-y-2">
                    <CheckCircle2 className="h-8 w-8 mx-auto text-green-600" />
                    <p className="font-medium">All stages are on track!</p>
                    <p className="text-sm">No stages approaching deadlines found</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </div>
      </Tabs>
      )}
    </div>
  )
}
