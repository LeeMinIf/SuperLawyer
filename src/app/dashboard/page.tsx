import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getDefaultRoute } from "@/lib/rbac"

export default async function DashboardPage() {
  const session = await auth()

  // If not authenticated, redirect to login
  if (!session?.user) {
    redirect("/login")
  }

  // Redirect to role-specific dashboard
  const defaultRoute = getDefaultRoute(session.user.role)
  redirect(defaultRoute)
}
