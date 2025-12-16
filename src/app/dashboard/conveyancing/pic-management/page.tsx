"use client"

/**
 * PIC Management Page
 * Conveyancing Manager can view all PICs and their workload
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Users2, RefreshCw, Search } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface PIC {
  id: number
  name: string
  email: string
  role: string
  lastActivity: string | null
  isActive: boolean
  totalFiles: number
  activeFiles: number
  completedFiles: number
  inProgressFiles: number
  pendingFiles: number
  onHoldFiles: number
  cancelledFiles: number
}

export default function PICManagementPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [pics, setPics] = useState<PIC[]>([])
  const [filteredPics, setFilteredPics] = useState<PIC[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Check if user is Manager from Conveyancing
  useEffect(() => {
    if (session?.user) {
      const userDepartment = session.user.department as string
      const userRole = session.user.role as string

      if (userDepartment !== 'Conveyancing' && userRole !== 'Admin' && userRole !== 'SuperAdmin') {
        router.push("/dashboard")
      }
    }
  }, [session, router])

  // Fetch PICs from API
  useEffect(() => {
    if (status === "authenticated") {
      fetchPICs()
    }
  }, [status])

  // Filter PICs based on search query
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredPics(pics)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = pics.filter(
        (pic) =>
          pic.name.toLowerCase().includes(query) ||
          pic.email.toLowerCase().includes(query) ||
          pic.role.toLowerCase().includes(query)
      )
      setFilteredPics(filtered)
    }
  }, [searchQuery, pics])

  async function fetchPICs() {
    try {
      setLoading(true)
      const response = await fetch("/api/conveyancing/pics")
      const data = await response.json()

      if (data.success) {
        setPics(data.data)
        setFilteredPics(data.data)
      } else {
        console.error("Failed to fetch PICs:", data.error)
      }
    } catch (error) {
      console.error("Error fetching PICs:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never"
    return new Date(dateString).toLocaleDateString("en-MY", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-5 w-96" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>

        {/* Search Skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>

        {/* Table Skeleton */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center">
            <Users2 className="mr-3 h-8 w-8 text-blue-500" />
            PIC Management
          </h1>
          <p className="text-muted-foreground">
            View all PICs (Person In Charge) under Conveyancing department and their workload
          </p>
        </div>
        <Button onClick={fetchPICs} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Search className="mr-2 h-5 w-5" />
            Search PICs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by name, email, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total PICs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pics.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Files Assigned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {pics.reduce((sum, pic) => sum + pic.totalFiles, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {pics.reduce((sum, pic) => sum + pic.activeFiles, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {pics.reduce((sum, pic) => sum + pic.completedFiles, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* PICs Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            PICs List ({filteredPics.length} {filteredPics.length === 1 ? "PIC" : "PICs"})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredPics.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {searchQuery ? "No PICs found matching your search." : "No PICs found in Conveyancing department."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-center">Total Files</TableHead>
                    <TableHead className="text-center">Active</TableHead>
                    <TableHead className="text-center">In Progress</TableHead>
                    <TableHead className="text-center">Completed</TableHead>
                    <TableHead className="text-center">Pending</TableHead>
                    <TableHead>Last Activity</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPics.map((pic) => (
                    <TableRow key={pic.id}>
                      <TableCell className="font-medium">{pic.name}</TableCell>
                      <TableCell>{pic.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant={pic.role === "Manager" ? "default" : "secondary"}
                        >
                          {pic.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        {pic.totalFiles}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default" className="bg-green-600">
                          {pic.activeFiles}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default" className="bg-blue-600">
                          {pic.inProgressFiles}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default" className="bg-gray-600">
                          {pic.completedFiles}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default" className="bg-yellow-600">
                          {pic.pendingFiles}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(pic.lastActivity)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={pic.isActive ? "default" : "destructive"}
                        >
                          {pic.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
