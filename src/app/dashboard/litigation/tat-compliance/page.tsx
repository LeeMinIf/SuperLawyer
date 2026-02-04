"use client"

/**
 * TAT Compliance Monitoring Page for Litigation Managers
 * Monitor Turn-Around Time compliance, overdue cases, and team performance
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
import { Progress } from "@/components/ui/progress"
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
  Shield,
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

export default function LitigationTATCompliancePage() {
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
      (userRole === 'Manager' && userDepartment === 'Litigation')

    if (!isAuthorized) {
      toast.error("Access denied. Litigation managers only.")
      router.push("/dashboard")
      return
    }
  }, [session, status, router])

  // Fetch TAT compliance data
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const res = await fetch('/api/litigation/tat-compliance')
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
          <h2 className="text-3xl font-bold tracking-tight">Litigation TAT Compliance</h2>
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
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-8 w-8 text-red-600" />
            Litigation TAT Compliance
          </h2>
          <p className="text-muted-foreground">
            Monitor case Turn-Around Time compliance and team performance
          </p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Compliance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getComplianceColor(overview.complianceRate)}`}>
              {overview.complianceRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Target: 90%+
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On-Time Cases</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{overview.onTimeFiles}</div>
            <p className="text-xs text-muted-foreground">
              Completed within target
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Cases</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overview.overdueFiles}</div>
            <p className="text-xs text-muted-foreground">
              Exceeded target time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Completion</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview.avgCompletionDays.toFixed(0)} days</div>
            <p className="text-xs text-muted-foreground">
              Target: {overview.avgTargetDays} days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pic-performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pic-performance" className="flex items-center gap-2">
            <Users2 className="h-4 w-4" />
            PIC Performance
          </TabsTrigger>
          <TabsTrigger value="overdue-stages" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Overdue Stages
            {overdueStages.length > 0 && (
              <Badge variant="destructive" className="ml-1">
                {overdueStages.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approaching" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Approaching Deadlines
          </TabsTrigger>
        </TabsList>

        {/* PIC Performance Tab */}
        <TabsContent value="pic-performance">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users2 className="h-5 w-5" />
                Team Compliance Rates
              </CardTitle>
              <CardDescription>
                Based on completed cases in the last 6 months
              </CardDescription>
            </CardHeader>
            <CardContent>
              {picCompliance.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>PIC Name</TableHead>
                      <TableHead className="text-center">Total Cases</TableHead>
                      <TableHead className="text-center">On-Time</TableHead>
                      <TableHead className="text-center">Overdue</TableHead>
                      <TableHead className="text-center">Compliance Rate</TableHead>
                      <TableHead className="text-center">Avg Days</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {picCompliance.map((pic) => (
                      <TableRow key={pic.picId}>
                        <TableCell className="font-medium">{pic.picName}</TableCell>
                        <TableCell className="text-center">{pic.totalFiles}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">{pic.onTimeFiles}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {pic.overdueFiles > 0 ? (
                            <Badge variant="destructive">{pic.overdueFiles}</Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Progress
                              value={pic.complianceRate}
                              className="h-2 w-16"
                            />
                            <span className={`font-medium ${getComplianceColor(pic.complianceRate)}`}>
                              {pic.complianceRate.toFixed(0)}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {pic.avgCompletionDays.toFixed(0)} days
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No compliance data available for the selected period
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Overdue Stages Tab */}
        <TabsContent value="overdue-stages">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-5 w-5" />
                Overdue Stages
              </CardTitle>
              <CardDescription>
                Cases with stages that are past their target completion date
              </CardDescription>
            </CardHeader>
            <CardContent>
              {overdueStages.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ref Number</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>PIC</TableHead>
                      <TableHead className="text-right">Days Overdue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {overdueStages.map((stage) => (
                      <TableRow key={`${stage.fileId}-${stage.stageId}`}>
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
                        <TableCell className="text-right">
                          <Badge variant="destructive">
                            {stage.daysOverdue} days
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex items-center justify-center h-32 text-muted-foreground">
                  <div className="text-center space-y-2">
                    <CheckCircle2 className="h-8 w-8 mx-auto text-green-600" />
                    <p>No overdue stages - Great job!</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Approaching Deadlines Tab */}
        <TabsContent value="approaching">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-600" />
                Approaching Deadlines
              </CardTitle>
              <CardDescription>
                Stages in progress for 5+ days that may need follow-up
              </CardDescription>
            </CardHeader>
            <CardContent>
              {approachingDeadlines.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ref Number</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>PIC</TableHead>
                      <TableHead className="text-right">Days Elapsed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approachingDeadlines.map((deadline, index) => (
                      <TableRow key={`${deadline.fileId}-${index}`}>
                        <TableCell>
                          <Link
                            href={`/dashboard/files/${deadline.fileId}`}
                            className="text-blue-600 hover:underline font-medium"
                          >
                            {deadline.refNumber}
                          </Link>
                        </TableCell>
                        <TableCell>{deadline.clientName || "N/A"}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{deadline.stageName}</Badge>
                        </TableCell>
                        <TableCell>{deadline.pic || "Unassigned"}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="default" className="bg-yellow-600">
                            {deadline.daysElapsed} days
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex items-center justify-center h-32 text-muted-foreground">
                  <div className="text-center space-y-2">
                    <CheckCircle2 className="h-8 w-8 mx-auto text-green-600" />
                    <p>No stages approaching deadlines</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
