/**
 * User Profile Page
 * Shows User Information for all roles
 * Shows System Information for SuperAdmin only
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { isSuperAdmin } from "@/lib/rbac"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Briefcase, Building2, Shield, Calendar, Info } from "lucide-react"

export default async function ProfilePage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const isSuper = isSuperAdmin(session)

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!session?.user?.name) return 'U'
    return session.user.name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground">View your account information and settings</p>
      </div>

      {/* User Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl">{session.user.name}</CardTitle>
              <CardDescription className="text-base">{session.user.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* User Information Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Name */}
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                <p className="text-base font-semibold text-foreground">{session.user.name}</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Mail className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email Address</p>
                <p className="text-base font-semibold text-foreground">{session.user.email}</p>
              </div>
            </div>

            {/* Role */}
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Shield className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Role</p>
                <Badge variant="outline" className="mt-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700">
                  {session.user.role}
                </Badge>
              </div>
            </div>

            {/* Department (only for non-SuperAdmin) */}
            {!isSuper && (
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                  <Briefcase className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Department</p>
                  <p className="text-base font-semibold text-foreground">{session.user.department || 'N/A'}</p>
                </div>
              </div>
            )}

            {/* Company (only for non-SuperAdmin) */}
            {!isSuper && (
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                  <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Company</p>
                  <p className="text-base font-semibold text-foreground">{session.user.companyName || 'N/A'}</p>
                </div>
              </div>
            )}

            {/* Last Activity (placeholder) */}
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <Calendar className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Last Activity</p>
                <p className="text-base font-semibold text-foreground">
                  {new Date().toLocaleDateString('en-MY', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Information Card (SuperAdmin Only) */}
      {isSuper && (
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Info className="h-5 w-5 text-muted-foreground" />
              <CardTitle>System Information</CardTitle>
            </div>
            <CardDescription>
              Multi-tenant SaaS application for law firms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Version</p>
                <p className="text-lg font-semibold text-foreground">1.0.0</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Environment</p>
                <p className="text-lg font-semibold text-foreground">Development</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Database</p>
                <p className="text-lg font-semibold text-foreground">MySQL 8.0</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Framework</p>
                <p className="text-lg font-semibold text-foreground">Next.js 14</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
