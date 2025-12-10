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
import { prisma } from "@/lib/prisma"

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

  // Get file counts by type for this company
  const filesByType = await prisma.files.groupBy({
    by: ['fileType'],
    where: {
      clients: {
        companyId: companyId
      }
    },
    _count: { id: true }
  })

  // Convert to a map for easy lookup
  const fileCountMap = filesByType.reduce((acc, item) => {
    acc[item.fileType] = item._count.id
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
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Front Desk Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back, {session.user.name} - Manage file entries by type
          </p>
        </div>
        <Link href="/dashboard/front-desk-intake">
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg">
            <Plus className="w-4 h-4 mr-2" />
            New File Entry
          </Button>
        </Link>
      </div>

      {/* File Type Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {fileTypes.map((fileType) => {
          const Icon = fileType.icon
          const count = fileCountMap[fileType.type] || 0

          return (
            <Link
              key={fileType.type}
              href={`/dashboard/front-desk/files/${fileType.type}`}
            >
              <Card className={`cursor-pointer transition-all hover:shadow-xl hover:scale-105 border-2 ${fileType.hoverColor} hover:border-transparent group`}>
                <CardHeader className="pb-3">
                  <div className={`w-12 h-12 rounded-lg ${fileType.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl font-bold text-foreground">
                    {fileType.label}
                  </CardTitle>
                  <CardDescription className="text-sm">
                    {fileType.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-bold text-foreground">{count}</p>
                      <p className="text-xs text-muted-foreground">Total files</p>
                    </div>
                    <div className={`w-10 h-10 rounded-full ${fileType.color} bg-opacity-10 flex items-center justify-center`}>
                      <span className={`text-sm font-bold ${fileType.color.replace('bg-', 'text-')}`}>
                        →
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Summary</CardTitle>
          <CardDescription>Your file entry statistics</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-medium text-foreground">Total Files Entered:</span>
            <span className="text-2xl font-bold text-foreground">
              {Object.values(fileCountMap).reduce((sum, count) => sum + count, 0)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium text-foreground">Most Common Type:</span>
            <span className="text-lg font-semibold text-foreground">
              {filesByType.length > 0
                ? filesByType.sort((a, b) => b._count.id - a._count.id)[0].fileType
                : "N/A"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
