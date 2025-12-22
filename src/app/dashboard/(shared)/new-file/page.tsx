import { FileIntakeForm } from "@/components/forms/FileIntakeForm"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { isSuperAdmin, isUser, isAdmin, isManager } from "@/lib/rbac"

export default async function NewFilePage() {
  const session = await auth()

  // Check if user is logged in
  if (!session) {
    redirect("/login")
  }

  // Block SuperAdmin from accessing data entry
  // Allow Admin, Manager, and User roles only
  if (isSuperAdmin(session)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 py-8 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-700 mb-6">SuperAdmin cannot access the data entry form.</p>
          <p className="text-sm text-gray-500">
            This page is only for Admin, Manager, and User roles.
          </p>
        </div>
      </div>
    )
  }

  // Allow Admin, Manager, and User roles to access data entry
  const canAccessDataEntry = isAdmin(session) || isManager(session) || isUser(session)

  if (!canAccessDataEntry) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50 to-orange-50 py-8 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-700 mb-6">You do not have permission to access the data entry form.</p>
          <p className="text-sm text-gray-500">
            Only Admin, Manager, and User roles can access this page.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 py-8">
      <FileIntakeForm />
    </div>
  )
}
