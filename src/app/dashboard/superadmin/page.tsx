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
import { Building2, Users, Settings, BarChart3, FileText, Shield, TrendingUp } from "lucide-react"
import Link from "next/link"
import { AnimatedNumber } from "@/components/ui/animated-number"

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
    totalUsersResult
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
    `)
  ])

  const totalCompanies = totalCompaniesResult?.count || 0
  const activeCompanies = activeCompaniesResult?.count || 0
  const totalUsers = totalUsersResult?.count || 0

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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={totalCompanies} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">
              <AnimatedNumber value={activeCompanies} duration={1800} /> active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={totalUsers} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground">
              Across all companies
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

          {/* Subscription Management */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-indigo-600" />
                <CardTitle>Subscription</CardTitle>
              </div>
              <CardDescription>
                Manage subscription plans and module access control.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/admin/subscription">
                <Button className="w-full" variant="outline">
                  View Subscriptions
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Law Firms */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-teal-600" />
                <CardTitle>Law Firms</CardTitle>
              </div>
              <CardDescription>
                Manage law firms and their organizational structure.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/admin/law-firms">
                <Button className="w-full" variant="outline">
                  Manage Law Firms
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Branches */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-cyan-600" />
                <CardTitle>Branches</CardTitle>
              </div>
              <CardDescription>
                Manage law firm branches and locations across companies.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/superadmin/branches">
                <Button className="w-full" variant="outline">
                  Manage Branches
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Ref Config */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-600" />
                <CardTitle>Reference Config</CardTitle>
              </div>
              <CardDescription>
                Configure reference number generation for all companies.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/superadmin/ref-config">
                <Button className="w-full" variant="outline">
                  Configure Ref Numbers
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Activity Logs */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-slate-600" />
                <CardTitle>Activity Logs</CardTitle>
              </div>
              <CardDescription>
                View system-wide activity logs and audit trails.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/admin/logs">
                <Button className="w-full" variant="outline">
                  View Logs
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Analytics */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <CardTitle>Analytics & Reports</CardTitle>
              </div>
              <CardDescription>
                View system-wide analytics and generate reports.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/admin/analytics">
                <Button className="w-full" variant="outline">
                  View Analytics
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
              <Link href="/dashboard/superadmin/settings">
                <Button className="w-full" variant="outline">
                  View Settings
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

    </div>
  )
}
