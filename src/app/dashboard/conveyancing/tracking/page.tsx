"use client"

/**
 * Progress Tracking Page
 * Conveyancing Manager can track PIC progress and file progress
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Clock, TrendingUp, AlertCircle, RefreshCw, CheckCircle, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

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

interface RecentCompletedFile {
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
  recentCompleted: RecentCompletedFile[]
}

export default function ProgressTrackingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [data, setData] = useState<TrackingData>({
    picProgress: [],
    fileTypeProgress: [],
    overdueFiles: [],
    recentCompleted: [],
  })
  const [loading, setLoading] = useState(true)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Check if user is Manager from Conveyancing
  useEffect(() => {
    if (session?.user) {
      const userDepartment = session.user.department as string
      const userRole = session.user.role as string

      if (userDepartment !== 'Conveyancing' && userRole !== 'Admin' && userRole !== 'SuperAdmin') {
        router.push("/dashboard")
      }
    }
  }, [session, router])

  // Fetch tracking data from API
  useEffect(() => {
    if (status === "authenticated") {
      fetchTrackingData()
    }
  }, [status])

  async function fetchTrackingData() {
    try {
      setLoading(true)
      const response = await fetch("/api/conveyancing/tracking")
      const result = await response.json()

      if (result.success) {
        setData(result.data)
      } else {
        console.error("Failed to fetch tracking data:", result.error)
      }
    } catch (error) {
      console.error("Error fetching tracking data:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-MY", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-5 w-96" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>

        <Card>
          <CardContent className="pt-6">
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const totalFiles = data.picProgress.reduce((sum, pic) => sum + pic.totalFiles, 0)
  const totalCompleted = data.picProgress.reduce((sum, pic) => sum + pic.completedFiles, 0)
  const totalOverdue = data.overdueFiles.length
  const avgCompletionTime = data.picProgress.reduce((sum, pic, _, arr) => {
    return sum + (pic.avgCompletionDays / arr.length)
  }, 0)

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center">
            <TrendingUp className="mr-3 h-8 w-8 text-blue-500" />
            Progress Tracking
          </h1>
          <p className="text-muted-foreground">
            Monitor PIC performance and file progress in Conveyancing department
          </p>
        </div>
        <Button onClick={fetchTrackingData} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <FileText className="mr-2 h-4 w-4" />
              Total Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalFiles}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <CheckCircle className="mr-2 h-4 w-4" />
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{totalCompleted}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalFiles > 0 ? ((totalCompleted / totalFiles) * 100).toFixed(1) : 0}% completion rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <AlertCircle className="mr-2 h-4 w-4" />
              Overdue Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{totalOverdue}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <Clock className="mr-2 h-4 w-4" />
              Avg Completion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {avgCompletionTime > 0 ? avgCompletionTime.toFixed(1) : 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">days</p>
          </CardContent>
        </Card>
      </div>

      {/* PIC Progress Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="mr-2 h-5 w-5 text-blue-500" />
            PIC Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.picProgress.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No PIC data available
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PIC Name</TableHead>
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-center">Active</TableHead>
                    <TableHead className="text-center">In Progress</TableHead>
                    <TableHead className="text-center">Completed</TableHead>
                    <TableHead className="text-center">Pending</TableHead>
                    <TableHead className="text-center">On Hold</TableHead>
                    <TableHead className="text-center">Overdue Stages</TableHead>
                    <TableHead className="text-center">Avg Days</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.picProgress.map((pic) => (
                    <TableRow key={pic.id}>
                      <TableCell className="font-medium">{pic.picName}</TableCell>
                      <TableCell className="text-center font-semibold">{pic.totalFiles}</TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-green-600">{pic.activeFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-blue-600">{pic.inProgressFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-gray-600">{pic.completedFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-yellow-600">{pic.pendingFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-orange-600">{pic.onHoldFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {pic.overdueStages > 0 ? (
                          <Badge variant="destructive">{pic.overdueStages}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {pic.avgCompletionDays > 0
                          ? `${pic.avgCompletionDays.toFixed(1)} days`
                          : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Type Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5 text-purple-500" />
            File Type Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.fileTypeProgress.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No file type data available
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>File Type</TableHead>
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-center">Active</TableHead>
                    <TableHead className="text-center">In Progress</TableHead>
                    <TableHead className="text-center">Completed</TableHead>
                    <TableHead className="text-center">Pending</TableHead>
                    <TableHead className="text-center">Completion Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.fileTypeProgress.map((type) => (
                    <TableRow key={type.fileType}>
                      <TableCell className="font-medium">
                        <Badge variant="outline">{type.fileType}</Badge>
                      </TableCell>
                      <TableCell className="text-center font-semibold">{type.totalFiles}</TableCell>
                      <TableCell className="text-center">{type.activeFiles}</TableCell>
                      <TableCell className="text-center">{type.inProgressFiles}</TableCell>
                      <TableCell className="text-center">{type.completedFiles}</TableCell>
                      <TableCell className="text-center">{type.pendingFiles}</TableCell>
                      <TableCell className="text-center">
                        {type.totalFiles > 0
                          ? `${((type.completedFiles / type.totalFiles) * 100).toFixed(1)}%`
                          : "0%"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Overdue Files */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-red-600">
            <AlertCircle className="mr-2 h-5 w-5" />
            Overdue Files ({data.overdueFiles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.overdueFiles.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No overdue files - Great job! 🎉
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ref Number</TableHead>
                    <TableHead>File Type</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>PIC</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Overdue Stages</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.overdueFiles.map((file) => (
                    <TableRow key={file.id}>
                      <TableCell className="font-medium">{file.refNumber}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{file.fileType}</Badge>
                      </TableCell>
                      <TableCell>{file.clientName || "-"}</TableCell>
                      <TableCell>{file.pic || "Unassigned"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{file.fileStatus}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="destructive">{file.overdueStagesCount}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/dashboard/files/${file.id}`}>View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Completed Files */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-green-600">
            <CheckCircle className="mr-2 h-5 w-5" />
            Recently Completed Files
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentCompleted.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No completed files yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ref Number</TableHead>
                    <TableHead>File Type</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>PIC</TableHead>
                    <TableHead>Opened</TableHead>
                    <TableHead>Closed</TableHead>
                    <TableHead className="text-center">Days Taken</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentCompleted.map((file) => (
                    <TableRow key={file.id}>
                      <TableCell className="font-medium">{file.refNumber}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{file.fileType}</Badge>
                      </TableCell>
                      <TableCell>{file.clientName || "-"}</TableCell>
                      <TableCell>{file.pic || "Unassigned"}</TableCell>
                      <TableCell>{formatDate(file.dof)}</TableCell>
                      <TableCell>{formatDate(file.dateClosedFile)}</TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-blue-600">{file.completionDays} days</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
