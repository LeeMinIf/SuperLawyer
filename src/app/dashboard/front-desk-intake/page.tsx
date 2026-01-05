import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { FileIntakeForm } from "@/components/forms/FileIntakeForm"
import { ClearAllFormButton } from "@/components/forms/ClearAllFormButton"

export default async function FrontDeskIntakePage() {
  const session = await auth()

  // Check if user is logged in
  if (!session?.user) {
    redirect("/login")
  }

  // ✅ ONLY Front Desk department can access this page
  if (session.user.department !== "Front Desk") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-red-600">Access Denied</h1>
          <p className="text-muted-foreground">
            This page is only accessible to Front Desk staff.
          </p>
          <p className="text-sm text-muted-foreground">
            Your department: <strong>{session.user.department}</strong>
          </p>
          <a
            href="/dashboard"
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Dashboard
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Front Desk File Intake Form</h1>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-muted-foreground">
            Create a new file entry - For Front Desk use only
          </p>
          <ClearAllFormButton />
        </div>
      </div>

      <FileIntakeForm showClearAll={false} />
    </div>
  )
}
