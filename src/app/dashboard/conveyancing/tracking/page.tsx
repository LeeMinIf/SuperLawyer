"use client"

/**
 * Progress Tracking Page for Conveyancing Managers
 * Shows PIC workload, file type breakdown, overdue files, and recent completions
 */

import { useState, useEffect, useMemo } from "react"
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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users2,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  User,
  FileText,
  Clock,
  Search,
  LayoutGrid,
  LayoutList,
  ArrowUpDown,
  Filter,
  Eye,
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

type ViewMode = "grid" | "table"
type SortOption = "name" | "workload" | "completion" | "overdue"
type WorkloadFilter = "all" | "light" | "medium" | "heavy"

export default function ProgressTrackingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<TrackingData | null>(null)
  const [loading, setLoading] = useState(true)

  // UI state
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<ViewMode>("table") // Default to table for better scalability
  const [sortBy, setSortBy] = useState<SortOption>("workload")
  const [workloadFilter, setWorkloadFilter] = useState<WorkloadFilter>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = viewMode === "grid" ? 9 : 20 // Show more items in table view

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

          // Smart view detection: Use grid view only if there are 5 or fewer PICs
          if (json.data?.picProgress && json.data.picProgress.length <= 5) {
            setViewMode("grid")
          }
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

  // Get workload level
  const getWorkloadLevel = (activeFiles: number): WorkloadFilter => {
    if (activeFiles <= 5) return "light"
    if (activeFiles <= 10) return "medium"
    return "heavy"
  }

  // Get workload color based on active files
  const getWorkloadColor = (activeFiles: number) => {
    if (activeFiles <= 5) return "text-green-600"
    if (activeFiles <= 10) return "text-yellow-600"
    return "text-red-600"
  }

  // Filter, sort, and paginate PICs
  const filteredAndSortedPics = useMemo(() => {
    if (!data?.picProgress) return []

    let filtered = [...data.picProgress]

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((pic) =>
        pic.picName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Workload filter
    if (workloadFilter !== "all") {
      filtered = filtered.filter((pic) => getWorkloadLevel(pic.activeFiles) === workloadFilter)
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.picName.localeCompare(b.picName)
        case "workload":
          return b.activeFiles - a.activeFiles
        case "completion":
          const aRate = a.totalFiles > 0 ? (a.completedFiles / a.totalFiles) * 100 : 0
          const bRate = b.totalFiles > 0 ? (b.completedFiles / b.totalFiles) * 100 : 0
          return bRate - aRate
        case "overdue":
          return b.overdueStages - a.overdueStages
        default:
          return 0
      }
    })

    return filtered
  }, [data?.picProgress, searchQuery, workloadFilter, sortBy])

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedPics.length / itemsPerPage)
  const paginatedPics = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage
    return filteredAndSortedPics.slice(start, end)
  }, [filteredAndSortedPics, currentPage, itemsPerPage])

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, workloadFilter, sortBy])

  // Team summary stats
  const teamStats = useMemo(() => {
    if (!data?.picProgress) return null
    return {
      totalPics: data.picProgress.length,
      totalFiles: data.picProgress.reduce((sum, pic) => sum + pic.totalFiles, 0),
      totalActive: data.picProgress.reduce((sum, pic) => sum + pic.activeFiles, 0),
      totalCompleted: data.picProgress.reduce((sum, pic) => sum + pic.completedFiles, 0),
      totalOverdue: data.picProgress.reduce((sum, pic) => sum + pic.overdueStages, 0),
    }
  }, [data?.picProgress])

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

      {/* Team Summary Stats */}
      {teamStats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total PICs</CardTitle>
              <Users2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teamStats.totalPics}</div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Files</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teamStats.totalFiles}</div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Files</CardTitle>
              <FolderOpen className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{teamStats.totalActive}</div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{teamStats.totalCompleted}</div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue Stages</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{teamStats.totalOverdue}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs Navigation - Vertical Sidebar Layout */}
      {data && (
      <Tabs defaultValue="pic-workload" className="flex flex-col md:flex-row gap-4 md:gap-6">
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
                  value="pic-workload"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <Users2 className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">PIC Workload</span>
                    <span className="text-xs opacity-80">View team performance</span>
                  </div>
                </TabsTrigger>

                <TabsTrigger
                  value="file-types"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <FileText className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">File Types</span>
                    <span className="text-xs opacity-80">Breakdown by type</span>
                  </div>
                </TabsTrigger>

                <TabsTrigger
                  value="overdue"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <AlertTriangle className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Overdue Files</span>
                    <span className="text-xs opacity-80">
                      {data?.overdueFiles?.length || 0} file{(data?.overdueFiles?.length || 0) !== 1 ? 's' : ''} overdue
                    </span>
                  </div>
                  {(data?.overdueFiles?.length || 0) > 0 && (
                    <Badge variant="destructive" className="ml-auto">
                      {data.overdueFiles.length}
                    </Badge>
                  )}
                </TabsTrigger>

                <TabsTrigger
                  value="completed"
                  className="w-full justify-start gap-3 px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_20px_rgba(59,130,246,0.5)] data-[state=active]:border-2 data-[state=active]:border-primary dark:data-[state=active]:shadow-[0_0_25px_rgba(59,130,246,0.7)] hover:bg-muted/50 transition-all duration-200 rounded-md border-2 border-transparent"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Completed</span>
                    <span className="text-xs opacity-80">Recently finished</span>
                  </div>
                </TabsTrigger>
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 space-y-4">
          {/* TAB 1: PIC Workload */}
          <TabsContent value="pic-workload" className="mt-0 space-y-4">
          {/* Search, Filter, and View Controls */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search PICs by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Workload Filter */}
                <Select value={workloadFilter} onValueChange={(v) => setWorkloadFilter(v as WorkloadFilter)}>
                  <SelectTrigger className="w-full md:w-[180px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Workload" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Workloads</SelectItem>
                    <SelectItem value="light">Light (≤5)</SelectItem>
                    <SelectItem value="medium">Medium (6-10)</SelectItem>
                    <SelectItem value="heavy">Heavy (11+)</SelectItem>
                  </SelectContent>
                </Select>

                {/* Sort By */}
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="w-full md:w-[180px]">
                    <ArrowUpDown className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="workload">Workload (High to Low)</SelectItem>
                    <SelectItem value="name">Name (A-Z)</SelectItem>
                    <SelectItem value="completion">Completion Rate</SelectItem>
                    <SelectItem value="overdue">Overdue Stages</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Mode Toggle */}
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === "grid" ? "default" : "outline"}
                    size="icon"
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "table" ? "default" : "outline"}
                    size="icon"
                    onClick={() => setViewMode("table")}
                  >
                    <LayoutList className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Results count */}
              <div className="mt-4 text-sm text-muted-foreground">
                Showing {paginatedPics.length} of {filteredAndSortedPics.length} PICs
                {searchQuery && ` matching "${searchQuery}"`}
              </div>
            </CardContent>
          </Card>

      {/* PIC Progress - Grid View */}
      {viewMode === "grid" && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {paginatedPics.map((pic) => {
          const completionRate =
            pic.totalFiles > 0 ? (pic.completedFiles / pic.totalFiles) * 100 : 0

          return (
            <Card key={pic.id} className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {/* PIC Progress - Table View */}
      {viewMode === "table" && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PIC Name</TableHead>
                  <TableHead className="text-center">Total Files</TableHead>
                  <TableHead className="text-center">Active</TableHead>
                  <TableHead className="text-center">Completed</TableHead>
                  <TableHead className="text-center">In Progress</TableHead>
                  <TableHead className="text-center">Pending</TableHead>
                  <TableHead className="text-center">Overdue</TableHead>
                  <TableHead className="text-center">Completion %</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedPics.map((pic) => {
                  const completionRate =
                    pic.totalFiles > 0 ? (pic.completedFiles / pic.totalFiles) * 100 : 0
                  return (
                    <TableRow key={pic.id} className="hover:bg-muted/50 transition-colors cursor-pointer">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          {pic.picName}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`font-semibold ${getWorkloadColor(pic.activeFiles)}`}>
                          {pic.totalFiles}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default" className="bg-blue-600">
                          {pic.activeFiles}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">{pic.completedFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{pic.inProgressFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{pic.pendingFiles}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {pic.overdueStages > 0 ? (
                          <Badge variant="destructive">{pic.overdueStages}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Progress value={completionRate} className="h-2 w-16" />
                          <span className="font-medium text-sm">{completionRate.toFixed(0)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/dashboard/files?pic=${encodeURIComponent(pic.picName)}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            View Files
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>

            {/* Pagination for table */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

          {/* Empty state for PICs */}
          {filteredAndSortedPics.length === 0 && (
            <Card>
              <CardContent className="flex items-center justify-center h-32 text-muted-foreground">
                <div className="text-center space-y-2">
                  <Users2 className="h-8 w-8 mx-auto" />
                  <p>
                    {searchQuery
                      ? `No PICs found matching "${searchQuery}"`
                      : "No PICs with assigned files found"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

          {/* TAB 2: File Type Breakdown */}
          <TabsContent value="file-types" className="mt-0 space-y-4">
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
              <div key={type.fileType} className="flex items-center justify-between pb-3 border-b last:border-0 hover:bg-muted/30 transition-colors duration-200 px-2 -mx-2 rounded-md cursor-pointer">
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
        </TabsContent>

          {/* TAB 3: Overdue Files */}
          <TabsContent value="overdue" className="mt-0 space-y-4">
          {data.overdueFiles.length > 0 ? (
            <>
              {/* Overdue Files Alert */}
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Overdue Files Requiring Attention</AlertTitle>
                <AlertDescription>
                  {data.overdueFiles.length} file{data.overdueFiles.length > 1 ? "s have" : " has"} overdue stages
                </AlertDescription>
              </Alert>

              {/* Overdue Files Table */}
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
                  <TableRow key={file.id} className="hover:bg-muted/50 transition-colors cursor-pointer">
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
            </>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-32 text-muted-foreground">
                <div className="text-center space-y-2">
                  <CheckCircle2 className="h-8 w-8 mx-auto text-green-600" />
                  <p>No overdue files - Great job!</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

          {/* TAB 4: Recently Completed Files */}
          <TabsContent value="completed" className="mt-0 space-y-4">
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
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 hover:shadow-md transition-all duration-200 cursor-pointer"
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
          </TabsContent>
        </div>
      </Tabs>
      )}
    </div>
  )
}
