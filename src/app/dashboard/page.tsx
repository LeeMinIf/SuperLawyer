import { auth } from "@/lib/auth"
<<<<<<< HEAD
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { prisma } from "@/lib/prisma"
import {
  FolderOpen,
  Users,
  DollarSign,
  TrendingUp,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"
import { isFrontDesk } from "@/lib/rbac"
=======
import { redirect } from "next/navigation"
import { getDefaultRoute } from "@/lib/rbac"
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998

export default async function DashboardPage() {
  const session = await auth()

<<<<<<< HEAD
  // Redirect SuperAdmin to their dedicated dashboard
  if (session?.user?.role === 'SuperAdmin') {
    redirect('/dashboard/superadmin')
  }

  // Ensure companyId is a valid number
  if (!session?.user?.companyId) {
    return <div>Error: No company associated with user</div>
  }

  // Redirect Front Desk users to intake form
  if (isFrontDesk(session)) {
    redirect("/dashboard/front-desk-intake")
  }

  const companyId = Number(session.user.companyId)

  const userRole = session.user.role
  const userDepartment = session.user.department

  // Build WHERE clause based on role
  const getFileWhereClause = () => {
    const baseWhere: any = {
      client: {
        companyId: companyId
      }
    }

    // Manager: Filter by department
    if (userRole === 'Manager' && userDepartment) {
      baseWhere.department = userDepartment
    }

    // Agent: Filter by files assigned to them (PIC)
    if (userRole === 'Agent' && session.user.name) {
      baseWhere.pic = session.user.name
    }

    // User (Front Desk): Should be redirected to intake form
    // No need to query files for User role

    return baseWhere
  }

  const fileWhereClause = getFileWhereClause()

  // Fetch real data from database
  const [
    totalFiles,
    totalClients,
    activeFiles,
    completedFiles,
    totalRevenue,
    outstandingPayments,
    recentFiles,
    filesByType
  ] = await Promise.all([
    // Total files count
    prisma.file.count({
      where: fileWhereClause
    }),

    // Total clients count
    prisma.client.count({
      where: { companyId: companyId }
    }),

    // Active files (not completed or cancelled)
    prisma.file.count({
      where: {
        ...fileWhereClause,
        fileStatus: { notIn: ['Completed', 'Cancelled'] }
      }
    }),

    // Completed files
    prisma.file.count({
      where: {
        ...fileWhereClause,
        fileStatus: 'Completed'
      }
    }),

    // Total revenue (sum of paid amounts)
    prisma.financial.aggregate({
      _sum: { paidToDate: true },
      where: {
        file: fileWhereClause
      }
    }),

    // Outstanding payments (sum of balance unpaid)
    prisma.financial.aggregate({
      _sum: { balanceUnpaid: true },
      where: {
        file: fileWhereClause
      }
    }),

    // Recent files (last 5)
    prisma.file.findMany({
      where: fileWhereClause,
      include: { client: true },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),

    // Files grouped by type
    prisma.file.groupBy({
      by: ['fileType'],
      where: fileWhereClause,
      _count: { id: true }
    })
  ])

  const revenue = totalRevenue._sum.paidToDate || 0
  const outstanding = outstandingPayments._sum.balanceUnpaid || 0

  // Get dashboard title based on role
  const getDashboardTitle = () => {
    if (userRole === 'Admin') return 'Admin Dashboard - Company Overview'
    if (userRole === 'Manager') return `Manager Dashboard - ${userDepartment}`
    if (userRole === 'Agent') return 'My Dashboard - Assigned Files'
    if (userRole === 'User') return 'My Dashboard'
    return 'Dashboard'
  }

  const getDashboardSubtitle = () => {
    if (userRole === 'Admin') return 'Manage all departments and view company-wide metrics'
    if (userRole === 'Manager') return `Department-specific metrics and file management`
    if (userRole === 'Agent') return 'View and manage your assigned files and tasks'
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
                        {((type._count.id / totalFiles) * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm font-bold text-foreground">{type._count.id}</div>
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
                        <p className="text-xs text-muted-foreground truncate">{file.client.name}</p>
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
=======
  // If not authenticated, redirect to login
  if (!session?.user) {
    redirect("/login")
  }

  // Redirect to role-specific dashboard
  const defaultRoute = getDefaultRoute(session.user.role)
  redirect(defaultRoute)
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
}
