import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  FileText,
  Home,
  Briefcase,
  Scale,
  Building2,
  Gavel,
  FolderOpen,
  Hammer,
  Plus
} from "lucide-react"
import { query } from "@/lib/db"

export default async function FrontDeskDashboardPage() {
  const session = await auth()

  // Check if user is logged in
  if (!session?.user) {
    redirect("/login")
  }

  // Only Front Desk department can access this page
  if (session.user.department !== "Front Desk") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-red-600">Access Denied</h1>
          <p className="text-muted-foreground">
            This page is only accessible to Front Desk staff.
          </p>
          <Link
            href="/dashboard"
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const companyId = Number(session.user.companyId)

  // Get file counts by type for this company (using native MySQL)
  const filesByType = await query(`
    SELECT
      f.fileType,
      COUNT(f.id) as count
    FROM files f
    INNER JOIN clients c ON f.clientId = c.id
    WHERE c.companyId = ?
    GROUP BY f.fileType
  `, [companyId])

  // Convert to a map for easy lookup
  const fileCountMap = filesByType.reduce((acc: Record<string, number>, item: any) => {
    acc[item.fileType] = item.count
    return acc
  }, {} as Record<string, number>)

  // Define file types with their metadata
  const fileTypes = [
    {
      type: "LOAN",
      label: "Loan",
      icon: Building2,
      color: "bg-blue-500",
      hoverColor: "hover:bg-blue-600",
      description: "Loan application files"
    },
    {
      type: "SPA",
      label: "SPA",
      icon: FileText,
      color: "bg-green-500",
      hoverColor: "hover:bg-green-600",
      description: "Sale & Purchase Agreement"
    },
    {
      type: "POT&POC",
      label: "POT & POC",
      icon: Home,
      color: "bg-purple-500",
      hoverColor: "hover:bg-purple-600",
      description: "Perfection of Transfer & Charge"
    },
    {
      type: "POT",
      label: "POT",
      icon: Home,
      color: "bg-indigo-500",
      hoverColor: "hover:bg-indigo-600",
      description: "Perfection of Transfer"
    },
    {
      type: "POC",
      label: "POC",
      icon: Briefcase,
      color: "bg-cyan-500",
      hoverColor: "hover:bg-cyan-600",
      description: "Perfection of Charge"
    },
    {
      type: "LITIGATION",
      label: "Litigation",
      icon: Scale,
      color: "bg-red-500",
      hoverColor: "hover:bg-red-600",
      description: "Legal case files"
    },
    {
      type: "DEVELOPER",
      label: "Developer",
      icon: Building2,
      color: "bg-orange-500",
      hoverColor: "hover:bg-orange-600",
      description: "Developer sale files"
    },
    {
      type: "DOC/DRR",
      label: "DOC/DRR",
      icon: FolderOpen,
      color: "bg-teal-500",
      hoverColor: "hover:bg-teal-600",
      description: "Documentation & Registration"
    },
    {
      type: "AUCTION",
      label: "Auction",
      icon: Hammer,
      color: "bg-amber-500",
      hoverColor: "hover:bg-amber-600",
      description: "Auction sale files"
    },
    {
      type: "SANCO",
      label: "SANCO",
      icon: Gavel,
      color: "bg-pink-500",
      hoverColor: "hover:bg-pink-600",
      description: "SANCO files"
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Front Desk Dashboard</h1>
        <p className="text-muted-foreground">
          Data entry for all file types
        </p>
      </div>

      {/* Quick Actions */}
      <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
        <CardHeader>
          <CardTitle className="text-blue-900 dark:text-blue-100">Quick Actions</CardTitle>
          <CardDescription className="text-blue-700 dark:text-blue-300">
            Common tasks for Front Desk staff
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/dashboard/front-desk-intake">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              New File Entry
            </Button>
          </Link>
          <Link href="/dashboard/front-desk/import">
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              Import CSV
            </Button>
          </Link>
          <Link href="/dashboard/front-desk/export">
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </Link>
          <Link href="/dashboard/files">
            <Button variant="outline">
              <FolderOpen className="mr-2 h-4 w-4" />
              View All Files
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* File Type Cards */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">File Types</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {fileTypes.map((fileType) => {
            const Icon = fileType.icon
            const count = fileCountMap[fileType.type] || 0

            return (
              <Link
                key={fileType.type}
                href={`/dashboard/front-desk-intake?type=${fileType.type}`}
                className="group"
              >
                <Card className={`transition-all duration-200 hover:shadow-lg hover:scale-105 border-2 ${fileType.color} border-opacity-20`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className={`p-3 rounded-lg ${fileType.color} text-white`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-2xl font-bold text-foreground">{count}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h3 className="font-semibold text-lg text-foreground mb-1">{fileType.label}</h3>
                    <p className="text-sm text-muted-foreground">{fileType.description}</p>
                    <div className="mt-4">
                      <Button
                        className={`w-full ${fileType.color} ${fileType.hoverColor} text-white`}
                        size="sm"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Create New
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Stats Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>Total files by type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {fileTypes.map((fileType) => {
              const count = fileCountMap[fileType.type] || 0
              const total = Object.values(fileCountMap).reduce((sum: number, val: number) => sum + val, 0)
              const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0'

              return (
                <div key={fileType.type} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${fileType.color}`}></div>
                    <span className="font-medium text-foreground">{fileType.label}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">{percentage}%</span>
                    <span className="font-semibold text-foreground min-w-[3rem] text-right">{count}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
