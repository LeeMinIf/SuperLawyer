/**
 * SuperAdmin Layout
 * Protects all superadmin routes - only accessible by SuperAdmin role (RUBIX staff)
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { isSuperAdmin } from "@/lib/rbac"

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  // Redirect if not SuperAdmin
  if (!isSuperAdmin(session)) {
    redirect("/dashboard")
  }

  return (
    <div className="space-y-6">
      {/* SuperAdmin Badge/Indicator */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">🔐 SuperAdmin Mode</p>
            <p className="text-xs opacity-90">
              RUBIX Staff - Full System Access
            </p>
          </div>
          <div className="text-xs opacity-75">
            Logged in as: {session?.user?.email}
          </div>
        </div>
      </div>

      {children}
    </div>
  )
}
