import { auth } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { query, queryOne } from "@/lib/db"
import { formatNumber } from "@/lib/utils"
import {
  FolderOpen,
  Users,
  DollarSign,
  TrendingUp,
  FileText,
  Clock,
  CheckCircle2,
  Plus
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"
import { formatCurrency } from "@/lib/utils"
import { AnimatedNumber, AnimatedCurrency, AnimatedPercentage } from "@/components/ui/animated-number"
import MarketingDashboardContent from "./marketing-dashboard-content"

export default async function DashboardPage() {
  const session = await auth()

  // Redirect SuperAdmin to their dedicated dashboard
  if (session?.user?.role === 'SuperAdmin') {
    redirect('/dashboard/superadmin')
  }

  // Note: Partners can access this page as "Company Overview"
  // Their default landing page is /dashboard/partner, but they can view this for detailed company stats

  // Ensure companyId is a valid number
  if (!session?.user?.companyId && session?.user?.role !== 'SuperAdmin') {
    return <div>Error: No company associated with user</div>
  }

  const companyId = Number(session.user.companyId)
  const userRole = session.user.role
  const userDepartment = session.user.department
  const userName = session.user.name

  // Show Marketing Dashboard for Marketing Managers
  if (userRole === 'Manager' && userDepartment === 'Marketing') {
    return <MarketingDashboardContent year={new Date().getFullYear()} />
  }

  // Redirect HR users to HR Dashboard (HR staff don't handle files)
  if (userDepartment === 'HR' && (userRole === 'PIC' || userRole === 'Manager')) {
    redirect('/dashboard/hr/overview')
  }

  // Redirect PIC Marketing to Marketing Dashboard (Marketing staff have their own dashboard)
  if (userRole === 'PIC' && userDepartment === 'Marketing') {
    redirect('/dashboard/marketing/performance')
  }

  // Redirect Accounts users to Accounts Dashboard (Accounts staff have their own dashboard)
  if (userDepartment === 'Accounts' && (userRole === 'PIC' || userRole === 'Manager')) {
    redirect('/dashboard/accounts/overview')
  }

  // Build WHERE clause for SQL based on role
  const buildFileWhereSQL = () => {
    const conditions = [
      'clients.companyId = ?',
      'files.deletedAt IS NULL',
      'clients.deletedAt IS NULL'
    ]
    const params: (number | string)[] = [companyId]

    // Manager: Filter by department
    if (userRole === 'Manager' && userDepartment) {
      conditions.push('files.department = ?')
      params.push(userDepartment)
    }

    // PIC: Filter by files assigned to them
    if (userRole === 'PIC' && session.user.id) {
      conditions.push('files.picId = ?')
      params.push(session.user.id)
    }

    return {
      where: conditions.join(' AND '),
      params
    }
  }

  const { where: fileWhereClause, params: fileParams } = buildFileWhereSQL()

  // Fetch dashboard statistics from database
  const [
    totalFilesResult,
    totalClientsResult,
    activeFilesResult,
    completedFilesResult,
    revenueResult,
    outstandingResult,
    recentFiles,
    filesByType
  ] = await Promise.all([
    // Total files count
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE ${fileWhereClause}
    `, fileParams),

    // Total clients count (excluding soft-deleted)
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM clients
      WHERE clients.companyId = ?
        AND clients.deletedAt IS NULL
    `, [companyId]),

    // Active files count
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE ${fileWhereClause}
        AND files.fileStatus IN ('Active', 'In Progress', 'Pending')
    `, fileParams),

    // Completed files count
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE ${fileWhereClause}
        AND files.fileStatus = 'Completed'
    `, fileParams),

    // Total revenue (sum of paidToDate)
    queryOne<{ total: number | null }>(`
      SELECT SUM(financials.paidToDate) as total
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE ${fileWhereClause}
    `, fileParams),

    // Outstanding payments (sum of balanceUnpaid)
    queryOne<{ total: number | null }>(`
      SELECT SUM(financials.balanceUnpaid) as total
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE ${fileWhereClause}
    `, fileParams),

    // Recent files (latest 5)
    query<any>(`
      SELECT
        files.id,
        files.refNumber,
        files.fileType,
        files.fileStatus,
        files.createdAt,
        clients.id as clientId,
        clients.name as clientName
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE ${fileWhereClause}
      ORDER BY files.createdAt DESC
      LIMIT 5
    `, fileParams),

    // Files grouped by type
    query<any>(`
      SELECT
        files.fileType,
        COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE ${fileWhereClause}
      GROUP BY files.fileType
      ORDER BY count DESC
    `, fileParams)
  ])

  // Extract values with defaults (convert strings to numbers)
  const totalFiles = Number(totalFilesResult?.count) || 0
  const totalClients = Number(totalClientsResult?.count) || 0
  const activeFiles = Number(activeFilesResult?.count) || 0
  const completedFiles = Number(completedFilesResult?.count) || 0
  const revenue = Number(revenueResult?.total) || 0
  const outstanding = Number(outstandingResult?.total) || 0

  // Get dashboard title based on role
  const getDashboardTitle = () => {
    if (userRole === 'Admin') return 'Admin Dashboard - Company Overview'
    if (userRole === 'Manager') return `Manager Dashboard - ${userDepartment}`
    if (userRole === 'PIC') return 'My Dashboard - Assigned Files'
    if (userRole === 'User') return 'My Dashboard'
    return 'Dashboard'
  }

  const getDashboardSubtitle = () => {
    if (userRole === 'Admin') return 'Manage all departments and view company-wide metrics'
    if (userRole === 'Manager') return `Department-specific metrics and file management`
    if (userRole === 'PIC') return 'View and manage your assigned files and tasks'
    if (userRole === 'User') return 'View your assigned files and tasks'
    return `Welcome back, ${session?.user?.name}`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{getDashboardTitle()}</h1>
          <p className="text-muted-foreground">{getDashboardSubtitle()}</p>
        </div>
        {/* Only show New File button for Admin and Manager (hide for SuperAdmin) */}
        {(userRole === 'Admin' || userRole === 'Manager') && (
          <Link href="/dashboard/new-file">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg">
              <Plus className="w-4 h-4 mr-2" />
              New File
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedNumber value={totalFiles} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">
              <AnimatedNumber value={activeFiles} duration={1800} className="inline" /> active cases
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedNumber value={totalClients} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">Registered clients</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue (RM)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={revenue} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">Total collected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding (RM)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={outstanding} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">Pending payment</p>
          </CardContent>
        </Card>
      </div>

      {/* File Status Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Files</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedNumber value={activeFiles} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Files</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedNumber value={completedFiles} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">Successfully closed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedPercentage
                value={totalFiles > 0 ? (completedFiles / totalFiles) * 100 : 0}
                duration={2000}
                decimals={1}
              />
            </div>
            <p className="text-xs text-muted-foreground">Overall performance</p>
          </CardContent>
        </Card>
      </div>

      {/* Files by Type & Recent Files */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Files by Type */}
        <Card>
          <CardHeader>
            <CardTitle>Files by Type</CardTitle>
            <CardDescription>Distribution of file categories</CardDescription>
          </CardHeader>
          <CardContent>
            {filesByType.length > 0 ? (
              <div className="space-y-3">
                {filesByType.map((type) => (
                  <div key={type.fileType} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground">{type.fileType}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-sm text-muted-foreground">
                        <AnimatedPercentage
                          value={(type.count / totalFiles) * 100}
                          duration={1500}
                          decimals={1}
                          className="text-sm text-muted-foreground"
                        />
                      </div>
                      <div className="text-sm font-bold text-foreground">
                        <AnimatedNumber value={type.count} duration={1500} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No files available</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Files */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Files</CardTitle>
            <CardDescription>Latest 5 files created</CardDescription>
          </CardHeader>
          <CardContent>
            {recentFiles.length > 0 ? (
              <div className="space-y-3">
                {recentFiles.map((file) => (
                  <Link
                    key={file.id}
                    href={`/dashboard/files/${file.id}`}
                    className="block p-2 rounded-lg hover:bg-muted hover:shadow-md hover:scale-[1.02] transition-all duration-200 ease-in-out cursor-pointer group"
                    suppressHydrationWarning
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground group-hover:text-primary truncate transition-colors duration-200">{file.refNumber}</p>
                        <p className="text-xs text-muted-foreground truncate">{file.clientName}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs bg-muted group-hover:bg-primary/10 px-2 py-1 rounded text-foreground transition-colors duration-200">
                          {file.fileType}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No recent files</p>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  )
}
