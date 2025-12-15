/**
 * SuperAdmin Dashboard - Main Page
 * Landing page for SuperAdmin with navigation to management features
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { isSuperAdmin } from "@/lib/rbac"
import { queryOne } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, Users, Settings, BarChart3, FileText } from "lucide-react"
import Link from "next/link"

export default async function SuperAdminDashboardPage() {
  const session = await auth()

  // Check if user is SuperAdmin
  if (!isSuperAdmin(session)) {
    redirect("/dashboard")
  }

  // Fetch system-wide statistics
  const [
    totalCompaniesResult,
    activeCompaniesResult,
    totalUsersResult,
    totalClientsResult,
    totalFilesResult
  ] = await Promise.all([
    // Total companies
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM companies
    `),

    // Active companies (with active subscriptions)
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM companies c
      INNER JOIN subscriptions s ON c.subscriptionId = s.id
      WHERE s.isActive = TRUE
    `),

    // Total users (excluding SuperAdmin)
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM users
      WHERE role != 'SuperAdmin'
    `),

    // Total clients across all companies
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM clients
    `),

    // Total files across all companies
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM files
    `)
  ])

  const totalCompanies = totalCompaniesResult?.count || 0
  const activeCompanies = activeCompaniesResult?.count || 0
  const totalUsers = totalUsersResult?.count || 0
  const totalClients = totalClientsResult?.count || 0
  const totalFiles = totalFilesResult?.count || 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">SuperAdmin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {session?.user?.name}! Manage the entire system from here.
        </p>
      </div>

      {/* System Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompanies}</div>
            <p className="text-xs text-muted-foreground">
              {activeCompanies} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Across all companies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClients}</div>
            <p className="text-xs text-muted-foreground">
              System-wide
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFiles}</div>
            <p className="text-xs text-muted-foreground">
              All case files
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Online</div>
            <p className="text-xs text-muted-foreground">
              All systems operational
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* User Management */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                <CardTitle>User Management</CardTitle>
              </div>
              <CardDescription>
                Manage all users across all companies. Create, edit, and assign roles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/superadmin/users">
                <Button className="w-full">
                  Manage Users
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Company Management */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-purple-600" />
                <CardTitle>Company Management</CardTitle>
              </div>
              <CardDescription>
                Manage companies and their subscription settings and modules.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/superadmin/companies">
                <Button className="w-full">
                  Manage Companies
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* System Settings */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-gray-600" />
                <CardTitle>System Settings</CardTitle>
              </div>
              <CardDescription>
                Configure system-wide settings and preferences.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" variant="outline" disabled>
                Coming Soon
              </Button>
            </CardContent>
          </Card>

          {/* Client Management */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-orange-600" />
                <CardTitle>Client Management</CardTitle>
              </div>
              <CardDescription>
                View and manage all clients across all companies.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/clients">
                <Button className="w-full" variant="outline">
                  View Clients
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* File Management */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-600" />
                <CardTitle>File Management</CardTitle>
              </div>
              <CardDescription>
                View and manage all files across all companies.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/files">
                <Button className="w-full" variant="outline">
                  View Files
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Analytics */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-green-600" />
                <CardTitle>Analytics & Reports</CardTitle>
              </div>
              <CardDescription>
                View system-wide analytics and generate reports.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" variant="outline" disabled>
                Coming Soon
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-2xl font-bold mb-4">System Information</h2>
        <Card>
          <CardHeader>
            <CardTitle>RUBIX Super Lawyer System</CardTitle>
            <CardDescription>
              Multi-tenant SaaS application for law firms
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Version</p>
                <p className="text-lg font-semibold">1.0.0</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Environment</p>
                <p className="text-lg font-semibold">Development</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Database</p>
                <p className="text-lg font-semibold">MySQL 8.0</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Framework</p>
                <p className="text-lg font-semibold">Next.js 14</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
