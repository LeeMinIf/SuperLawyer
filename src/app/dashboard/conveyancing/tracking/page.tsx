"use client"

/**
 * Progress Tracking Page for Conveyancing Managers
 * Shows PIC workload, file type breakdown, overdue files, and recent completions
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
import {
  Users2,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  User,
  FileText,
  Clock,
} from "lucide-react"
import { toast } from "sonner"

interface PICProgress {
  id: number
  picName: string
  totalFiles: number
  activeFiles: number
  completedFiles: number
  inProgressFiles: number
  pendingFiles: number
  onHoldFiles: number
  overdueStages: number
  avgCompletionDays: number
}

interface FileTypeProgress {
  fileType: string
  totalFiles: number
  activeFiles: number
  completedFiles: number
  inProgressFiles: number
  pendingFiles: number
}

interface OverdueFile {
  id: number
  refNumber: string
  fileType: string
  fileStatus: string
  pic: string
  clientName: string
  overdueStagesCount: number
}

interface RecentCompleted {
  id: number
  refNumber: string
  fileType: string
  pic: string
  dateClosedFile: string
  dof: string
  clientName: string
  completionDays: number
}

interface TrackingData {
  picProgress: PICProgress[]
  fileTypeProgress: FileTypeProgress[]
  overdueFiles: OverdueFile[]
  recentCompleted: RecentCompleted[]
}

export default function ProgressTrackingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<TrackingData | null>(null)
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

  // Fetch tracking data
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const res = await fetch('/api/conveyancing/tracking')
        const json = await res.json()

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch tracking data')
        }

        if (json.success) {
          setData(json.data)
        }
      } catch (error: any) {
        console.error('Error fetching tracking data:', error)
        toast.error(error.message || 'Failed to load tracking data')
      } finally {
        setLoading(false)
      }
    }

    if (session?.user) {
      fetchData()
    }
  }, [session])

  // Get workload color based on active files
  const getWorkloadColor = (activeFiles: number) => {
    if (activeFiles <= 5) return "text-green-600"
    if (activeFiles <= 10) return "text-yellow-600"
    return "text-red-600"
  }

  // Loading skeleton
  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Progress Tracking</h2>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-muted rounded-lg" />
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
          <AlertDescription>Failed to load tracking data</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Progress Tracking</h2>
          <p className="text-muted-foreground">
            Monitor team workload, file progress, and completion metrics
          </p>
        </div>
      </div>

      {/* PIC Progress Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.picProgress.map((pic) => {
          const completionRate =
            pic.totalFiles > 0 ? (pic.completedFiles / pic.totalFiles) * 100 : 0

          return (
            <Card key={pic.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5 text-blue-600" />
                  {pic.picName}
                </CardTitle>
                <CardDescription>
                  <span className={`text-2xl font-bold ${getWorkloadColor(pic.activeFiles)}`}>
                    {pic.totalFiles}
                  </span>{" "}
                  total files
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Completion Rate</span>
                    <span className="font-medium">{completionRate.toFixed(0)}%</span>
                  </div>
                  <Progress value={completionRate} className="h-2" />
                </div>

                {/* File Status Grid */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Active:</span>
                    <Badge variant="default" className="bg-blue-600">
                      {pic.activeFiles}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Completed:</span>
                    <Badge variant="secondary">{pic.completedFiles}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">In Progress:</span>
                    <Badge variant="outline">{pic.inProgressFiles}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Pending:</span>
                    <Badge variant="outline">{pic.pendingFiles}</Badge>
                  </div>
                </div>

                {/* Overdue Badge */}
                {pic.overdueStages > 0 && (
                  <Badge variant="destructive" className="w-full justify-center">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {pic.overdueStages} Overdue Stage{pic.overdueStages > 1 ? "s" : ""}
                  </Badge>
                )}

                {/* Average Completion Days */}
                {pic.avgCompletionDays > 0 && (
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Avg Completion:
                    </span>
                    <span className="font-medium">{pic.avgCompletionDays.toFixed(1)} days</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Empty state for PICs */}
      {data.picProgress.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center h-32 text-muted-foreground">
            <div className="text-center space-y-2">
              <Users2 className="h-8 w-8 mx-auto" />
              <p>No PICs with assigned files found</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* File Type Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            File Type Breakdown
          </CardTitle>
          <CardDescription>Distribution of files by type and status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.fileTypeProgress.map((type) => (
              <div key={type.fileType} className="flex items-center justify-between pb-3 border-b last:border-0">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{type.fileType}</span>
                  <Badge variant="outline" className="ml-2">
                    {type.totalFiles} total
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Badge variant="default" className="bg-blue-600">
                    {type.activeFiles} Active
                  </Badge>
                  <Badge variant="secondary">
                    {type.completedFiles} Done
                  </Badge>
                  {type.inProgressFiles > 0 && (
                    <Badge variant="outline">
                      {type.inProgressFiles} In Progress
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data.fileTypeProgress.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              No file data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Overdue Files Alert */}
      {data.overdueFiles.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Overdue Files Requiring Attention</AlertTitle>
          <AlertDescription>
            {data.overdueFiles.length} file{data.overdueFiles.length > 1 ? "s have" : " has"} overdue stages
          </AlertDescription>
        </Alert>
      )}

      {/* Overdue Files Table */}
      {data.overdueFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Overdue Files
            </CardTitle>
            <CardDescription>
              Files with stages that are past their target completion date
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref Number</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>PIC</TableHead>
                  <TableHead className="text-right">Overdue Stages</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.overdueFiles.map((file) => (
                  <TableRow key={file.id}>
                    <TableCell>
                      <Link
                        href={`/dashboard/files/${file.id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {file.refNumber}
                      </Link>
                    </TableCell>
                    <TableCell>{file.clientName || "N/A"}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{file.fileType}</Badge>
                    </TableCell>
                    <TableCell>{file.pic || "Unassigned"}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="destructive">
                        {file.overdueStagesCount}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Recent Completed Files */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            Recently Completed Files
          </CardTitle>
          <CardDescription>Last 10 files completed successfully</CardDescription>
        </CardHeader>
        <CardContent>
          {data.recentCompleted.length > 0 ? (
            <div className="space-y-2">
              {data.recentCompleted.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <div>
                      <Link
                        href={`/dashboard/files/${file.id}`}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        {file.refNumber}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {file.clientName || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{file.fileType}</Badge>
                      <Badge variant="secondary">
                        {file.completionDays} days
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      by {file.pic || "Unknown"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              No completed files yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
