"use client"

/**
 * PIC Management Page for Litigation Managers
 * View PICs with workload statistics and assign files to PICs
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Users2,
  FolderOpen,
  TrendingUp,
  Search,
  UserPlus,
  Eye,
  AlertTriangle,
  Shield,
} from "lucide-react"
import { toast } from "sonner"
import { PICAssignmentModal } from "@/components/litigation/PICAssignmentModal"

interface PIC {
  id: number
  name: string
  email: string
  role: string
  totalFiles: number
  activeFiles: number
  completedFiles: number
  inProgressFiles: number
  pendingFiles: number
  onHoldFiles: number
  cancelledFiles: number
  overdueStages: number
}

interface FileData {
  id: number
  refNumber: string
  fileType: string
  pic: string | null
  client?: { name: string }
}

export default function LitigationPICManagementPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [pics, setPics] = useState<PIC[]>([])
  const [loading, setLoading] = useState(true)
  const [searchRefNumber, setSearchRefNumber] = useState("")
  const [searchingFile, setSearchingFile] = useState(false)
  const [selectedFile, setSelectedFile] = useState<FileData | null>(null)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [sortColumn, setSortColumn] = useState<keyof PIC>("activeFiles")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")

  // Access control check
  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push("/login")
      return
    }

    const userRole = session.user.role
    const userDepartment = session.user.department

    const isAuthorized =
      userRole === 'SuperAdmin' ||
      userRole === 'Admin' ||
      (userRole === 'Manager' && userDepartment === 'Litigation')

    if (!isAuthorized) {
      toast.error("Access denied. Litigation managers only.")
      router.push("/dashboard")
      return
    }
  }, [session, status, router])

  // Fetch PICs data
  useEffect(() => {
    async function fetchPICsData() {
      try {
        setLoading(true)
        const res = await fetch('/api/litigation/pics')
        const json = await res.json()

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch PICs')
        }

        if (json.success) {
          setPics(json.data)
        }
      } catch (error: any) {
        console.error('Error fetching PICs:', error)
        toast.error(error.message || 'Failed to load PICs data')
      } finally {
        setLoading(false)
      }
    }

    if (session?.user) {
      fetchPICsData()
    }
  }, [session])

  // Search file by ref number
  const handleSearchFile = async () => {
    if (!searchRefNumber.trim()) {
      toast.error("Please enter a file reference number")
      return
    }

    try {
      setSearchingFile(true)
      const res = await fetch(`/api/files?search=${encodeURIComponent(searchRefNumber.trim())}&department=Litigation`)
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || 'Failed to search file')
      }

      if (json.success && json.data && json.data.length > 0) {
        // Find exact match first, or use first result
        const file = json.data.find((f: FileData) =>
          f.refNumber.toLowerCase() === searchRefNumber.trim().toLowerCase()
        ) || json.data[0]

        setSelectedFile(file)
        toast.success(`File found: ${file.refNumber}`)
      } else {
        setSelectedFile(null)
        toast.error("File not found")
      }
    } catch (error: any) {
      console.error('Error searching file:', error)
      toast.error(error.message || 'Failed to search file')
      setSelectedFile(null)
    } finally {
      setSearchingFile(false)
    }
  }

  // Handle key press for search
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearchFile()
    }
  }

  // Open assign modal
  const handleOpenAssignModal = () => {
    if (!selectedFile) {
      toast.error("Please search for a file first")
      return
    }
    setShowAssignModal(true)
  }

  // Handle successful assignment
  const handleAssignmentSuccess = () => {
    setShowAssignModal(false)
    setSelectedFile(null)
    setSearchRefNumber("")
    // Refresh PICs data
    fetchPICs()
    toast.success("PIC assigned successfully")
  }

  // Get workload color based on active files
  const getWorkloadColor = (activeFiles: number) => {
    if (activeFiles <= 5) return "bg-green-600"
    if (activeFiles <= 10) return "bg-yellow-600"
    return "bg-red-600"
  }

  // Calculate stats
  const totalPICs = pics.length
  const totalFiles = pics.reduce((sum, pic) => sum + pic.totalFiles, 0)
  const avgWorkload = totalPICs > 0 ? (totalFiles / totalPICs).toFixed(1) : "0"

  // Sort PICs
  const sortedPICs = [...pics].sort((a, b) => {
    const aVal = a[sortColumn]
    const bVal = b[sortColumn]

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal)
    }

    return sortDirection === 'asc'
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number)
  })

  const handleSort = (column: keyof PIC) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('desc')
    }
  }

  // Function to refresh PICs (used after assignment)
  const fetchPICs = async () => {
    try {
      const res = await fetch('/api/litigation/pics')
      const json = await res.json()
      if (json.success) {
        setPics(json.data)
      }
    } catch (error) {
      console.error('Error refreshing PICs:', error)
    }
  }

  // Loading skeleton
  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Litigation PIC Management</h2>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-lg" />
            ))}
          </div>
          <div className="h-96 bg-muted rounded-lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-8 w-8 text-red-600" />
            Litigation PIC Management
          </h2>
          <p className="text-muted-foreground">
            View team workload and assign litigation cases to PICs
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total PICs</CardTitle>
            <Users2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPICs}</div>
            <p className="text-xs text-muted-foreground">
              Active team members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cases</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFiles}</div>
            <p className="text-xs text-muted-foreground">
              Assigned across team
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Workload</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgWorkload}</div>
            <p className="text-xs text-muted-foreground">
              Cases per PIC
            </p>
          </CardContent>
        </Card>
      </div>

      {/* File Search & Assignment Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Assign Case to PIC
          </CardTitle>
          <CardDescription>
            Search for a case by reference number and assign it to a PIC
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter case reference number (e.g., LIT-2024-001)"
                value={searchRefNumber}
                onChange={(e) => setSearchRefNumber(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-8"
              />
            </div>
            <Button
              onClick={handleSearchFile}
              disabled={searchingFile || !searchRefNumber.trim()}
            >
              {searchingFile ? "Searching..." : "Search"}
            </Button>
          </div>

          {/* Selected File Display */}
          {selectedFile && (
            <div className="p-4 border rounded-lg bg-muted/50 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-lg">{selectedFile.refNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedFile.client?.name || "No client"} • {selectedFile.fileType}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Current PIC: <span className="font-medium">{selectedFile.pic || "Unassigned"}</span>
                  </p>
                </div>
                <Button onClick={handleOpenAssignModal}>
                  Assign / Reassign PIC
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* PIC Workload Table */}
      <Card>
        <CardHeader>
          <CardTitle>Team Workload Overview</CardTitle>
          <CardDescription>
            Click column headers to sort. Green: Light workload (≤5), Yellow: Moderate (6-10), Red: Heavy (&gt;10)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('name')}
                >
                  Name {sortColumn === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead
                  className="text-center cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('activeFiles')}
                >
                  Active {sortColumn === 'activeFiles' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead
                  className="text-center cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('completedFiles')}
                >
                  Completed {sortColumn === 'completedFiles' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead className="text-center">Progress</TableHead>
                <TableHead className="text-center">Overdue</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedPICs.map((pic) => {
                const completionRate = pic.totalFiles > 0
                  ? (pic.completedFiles / pic.totalFiles) * 100
                  : 0

                return (
                  <TableRow key={pic.id}>
                    <TableCell className="font-medium">{pic.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {pic.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{pic.role}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className={getWorkloadColor(pic.activeFiles)}>
                        {pic.activeFiles}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary">{pic.completedFiles}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="w-24 space-y-1">
                        <Progress
                          value={completionRate}
                          className="h-2"
                        />
                        <p className="text-xs text-center text-muted-foreground">
                          {completionRate.toFixed(0)}%
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {pic.overdueStages > 0 ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          {pic.overdueStages}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/dashboard/files?pic=${encodeURIComponent(pic.name)}&department=Litigation`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View Cases
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          {sortedPICs.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              No PICs found in Litigation department
            </div>
          )}
        </CardContent>
      </Card>

      {/* PIC Assignment Modal */}
      {selectedFile && (
        <PICAssignmentModal
          isOpen={showAssignModal}
          onClose={() => setShowAssignModal(false)}
          onSuccess={handleAssignmentSuccess}
          fileIds={[selectedFile.id]}
          currentPIC={selectedFile.pic || undefined}
          refNumbers={[selectedFile.refNumber]}
        />
      )}
    </div>
  )
}
