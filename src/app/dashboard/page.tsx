import { auth } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { query, queryOne } from "@/lib/db"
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

export default async function DashboardPage() {
  const session = await auth()

  // Redirect SuperAdmin to their dedicated dashboard
  if (session?.user?.role === 'SuperAdmin') {
    redirect('/dashboard/superadmin')
  }

  // Ensure companyId is a valid number
  if (!session?.user?.companyId) {
    return <div>Error: No company associated with user</div>
  }

  const companyId = Number(session.user.companyId)
  const userRole = session.user.role
  const userDepartment = session.user.department
  const userName = session.user.name

  // Build WHERE clause for SQL based on role
  const buildFileWhereSQL = () => {
    const conditions = ['clients.companyId = ?']
    const params = [companyId]

    // Manager: Filter by department
    if (userRole === 'Manager' && userDepartment) {
      conditions.push('files.department = ?')
      params.push(userDepartment)
    }

    // PIC: Filter by files assigned to them
    if (userRole === 'PIC' && userName) {
      conditions.push('files.pic = ?')
      params.push(userName)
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

    // Total clients count
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM clients
      WHERE clients.companyId = ?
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
      LEFT JOIN financials ON files.financialId = financials.id
      WHERE ${fileWhereClause}
    `, fileParams),

    // Outstanding payments (sum of balanceUnpaid)
    queryOne<{ total: number | null }>(`
      SELECT SUM(financials.balanceUnpaid) as total
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON files.financialId = financials.id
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

  // Extract values with defaults
  const totalFiles = totalFilesResult?.count || 0
  const totalClients = totalClientsResult?.count || 0
  const activeFiles = activeFilesResult?.count || 0
  const completedFiles = completedFilesResult?.count || 0
  const revenue = revenueResult?.total || 0
  const outstanding = outstandingResult?.total || 0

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
            <div className="text-2xl font-bold text-foreground">{totalFiles}</div>
            <p className="text-xs text-muted-foreground">{activeFiles} active cases</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalClients}</div>
            <p className="text-xs text-muted-foreground">Registered clients</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue (RM)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{revenue.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">Total collected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding (RM)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{outstanding.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</div>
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
            <div className="text-2xl font-bold text-foreground">{activeFiles}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Files</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{completedFiles}</div>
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
              {totalFiles > 0 ? ((completedFiles / totalFiles) * 100).toFixed(1) : 0}%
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
                        {((type.count / totalFiles) * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm font-bold text-foreground">{type.count}</div>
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
                    className="block p-2 rounded-lg hover:bg-muted transition-colors"
                    suppressHydrationWarning
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{file.refNumber}</p>
                        <p className="text-xs text-muted-foreground truncate">{file.clientName}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs bg-muted px-2 py-1 rounded text-foreground">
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

      {/* User Information */}
      <Card>
        <CardHeader>
          <CardTitle>User Information</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="font-medium text-foreground">Name:</span>
            <span className="text-foreground">{session?.user?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-foreground">Email:</span>
            <span className="text-foreground">{session?.user?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-foreground">Role:</span>
            <span className="rounded-full bg-blue-100 dark:bg-blue-900 px-3 py-1 text-xs font-medium text-blue-800 dark:text-blue-200">
              {session?.user?.role}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-foreground">Department:</span>
            <span className="text-foreground">{session?.user?.department}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-foreground">Company:</span>
            <span className="text-foreground">{session?.user?.companyName}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
