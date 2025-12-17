"use client"

/**
 * SuperAdmin Settings Page
 * Coming Soon - System-wide settings and configurations
 */

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { isSuperAdmin } from "@/lib/rbac"
import { Settings, Wrench } from "lucide-react"

export default function SuperAdminSettingsPage() {
  const { data: session, status } = useSession()

  // RBAC: Only SuperAdmin can access this page
  useEffect(() => {
    if (status === "loading") return

    if (!session || !isSuperAdmin(session)) {
      redirect("/dashboard")
    }
  }, [session, status])

  if (status === "loading") {
    return (
      <div className="p-8">
        <PageHeader
          title="System Settings"
          description="Configure system-wide settings"
        />
        <Card className="mt-6 p-8">
          <div className="text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8">
      <PageHeader
        title="System Settings"
        description="Configure system-wide settings and preferences"
      />

      <div className="mt-6 max-w-2xl mx-auto">
        <Card className="border-2 border-dashed">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center">
                <Wrench className="h-10 w-10 text-muted-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl">Coming Soon</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              System settings and configurations are currently under development.
            </p>

            <div className="bg-muted/50 rounded-lg p-4 text-left">
              <div className="flex items-center gap-2 mb-3">
                <Settings className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">Planned Features:</span>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground ml-7">
                <li>• Email configuration (SMTP settings)</li>
                <li>• System notifications</li>
                <li>• Database backup settings</li>
                <li>• Security policies</li>
                <li>• System maintenance mode</li>
                <li>• Audit log configuration</li>
                <li>• Performance optimization</li>
              </ul>
            </div>

            <p className="text-xs text-muted-foreground pt-4">
              This feature will be available in a future update.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
