"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PICAssignmentModal } from "@/components/conveyancing/PICAssignmentModal"
import { ArrowLeft, Search, UserCog, Users, FileText } from "lucide-react"
import type { FileType, FileStatus } from "@/types/file"

interface File {
  id: number
  refNumber: string
  fileType: FileType
  fileStatus: FileStatus
  pic: string | null
  client: {
    id: number
    name: string
  } | null
  property: {
    id: number
    propertyAddress: string
  } | null
  createdAt: string
}

interface PIC {
  id: number
  name: string
  email: string
  role: string
  activeFiles: number
}

export default function EditPICPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [files, setFiles] = useState<File[]>([])
  const [pics, setPics] = useState<PIC[]>([])
  const [selectedFiles, setSelectedFiles] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [showReassignModal, setShowReassignModal] = useState(false)
  const [hasFetched, setHasFetched] = useState(false)

  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterPIC, setFilterPIC] = useState<string>("all")

  // Check authorization
  useEffect(() => {
    if (status === "loading") return

    if (!session) {
      router.push("/login")
      return
    }

    const userRole = session.user?.role as string
    const userDept = session.user?.department as string

    // Only allow Manager, Admin, or SuperAdmin from Conveyancing department
    if (
      !["Manager", "Admin", "SuperAdmin"].includes(userRole) ||
      (userRole === "Manager" && userDept !== "Conveyancing")
    ) {
      router.push("/dashboard/unauthorized")
      return
    }

    // Only fetch data once on initial mount
    if (!hasFetched) {
      fetchData()
      setHasFetched(true)
    }
  }, [status, session, router, hasFetched])

  const fetchData = async () => {
    try {
      setLoading(true)

      // Fetch files (all files, will filter on client side)
      const filesRes = await fetch("/api/files")
      const filesData = await filesRes.json()

      if (filesData.success) {
        // Show only files with assigned PIC (exclude unassigned files)
        const assignedFiles = filesData.data.filter((f: File) => f.pic && f.pic.trim() !== "")
        setFiles(assignedFiles)
      }

      // Fetch PICs
      const picsRes = await fetch("/api/conveyancing/pics")
      const picsData = await picsRes.json()

      if (picsData.success) {
        setPics(picsData.data)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  // Filter files
  const filteredFiles = files.filter((file) => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchesRef = file.refNumber.toLowerCase().includes(query)
      const matchesClient = file.client?.name.toLowerCase().includes(query)
      const matchesPIC = file.pic?.toLowerCase().includes(query)
      if (!matchesRef && !matchesClient && !matchesPIC) return false
    }

    // Type filter
    if (filterType !== "all" && file.fileType !== filterType) return false

    // Status filter
    if (filterStatus !== "all" && file.fileStatus !== filterStatus) return false

    // PIC filter
    if (filterPIC !== "all") {
      // Show only files with specific PIC
      if (!file.pic || file.pic !== filterPIC) return false
    }

    return true
  })

  // Get unique PICs from files for filter dropdown
  const uniquePICs = Array.from(new Set(files.map((f) => f.pic).filter(Boolean)))

  // Select/deselect handlers
  const toggleFileSelection = (fileId: number) => {
    setSelectedFiles((prev) =>
      prev.includes(fileId)
        ? prev.filter((id) => id !== fileId)
        : [...prev, fileId]
    )
  }

  const toggleSelectAll = () => {
    if (selectedFiles.length === filteredFiles.length) {
      setSelectedFiles([])
    } else {
      setSelectedFiles(filteredFiles.map((f) => f.id))
    }
  }

  const handleReassignmentSuccess = () => {
    setSelectedFiles([])
    fetchData()
  }

  // Get current PIC from selected files (for modal)
  const getCurrentPIC = () => {
    if (selectedFiles.length === 1) {
      const file = files.find((f) => f.id === selectedFiles[0])
      return file?.pic || undefined
    }
    return undefined
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push("/dashboard/files")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Edit/Reassign PIC</h1>
            <p className="text-muted-foreground">
              Reassign or remove PIC from files that already have a PIC assigned
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Assigned Files</CardDescription>
            <CardTitle className="text-3xl">{files.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active PICs</CardDescription>
            <CardTitle className="text-3xl">{uniquePICs.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Available PICs</CardDescription>
            <CardTitle className="text-3xl">{pics.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Files Selected</CardDescription>
            <CardTitle className="text-3xl text-blue-600">
              {selectedFiles.length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, or PIC..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="File Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="SPA">SPA</SelectItem>
                  <SelectItem value="LOAN">LOAN</SelectItem>
                  <SelectItem value="POT">POT</SelectItem>
                  <SelectItem value="POC">POC</SelectItem>
                  <SelectItem value="Developer">Developer</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterPIC} onValueChange={setFilterPIC}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by PIC" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All PICs</SelectItem>
                  {uniquePICs.map((pic) => (
                    <SelectItem key={pic} value={pic!}>
                      {pic}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                onClick={() => setShowReassignModal(true)}
                disabled={selectedFiles.length === 0}
                className="gap-2"
              >
                <UserCog className="h-4 w-4" />
                Reassign PIC ({selectedFiles.length})
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Select All */}
          <div className="flex items-center gap-2 mb-4 p-3 bg-muted rounded-md">
            <Checkbox
              checked={
                filteredFiles.length > 0 &&
                selectedFiles.length === filteredFiles.length
              }
              onCheckedChange={toggleSelectAll}
            />
            <span className="text-sm font-medium">
              Select All ({filteredFiles.length} files)
            </span>
          </div>

          {/* File List */}
          <div className="space-y-2">
            {filteredFiles.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>No files found matching your filters</p>
              </div>
            ) : (
              filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className={`flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors ${
                    selectedFiles.includes(file.id) ? "bg-accent border-primary" : ""
                  }`}
                >
                  <Checkbox
                    checked={selectedFiles.includes(file.id)}
                    onCheckedChange={() => toggleFileSelection(file.id)}
                  />

                  <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Ref Number</p>
                      <p className="font-medium">{file.refNumber}</p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Client</p>
                      <p className="font-medium truncate">
                        {file.client?.name || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <Badge variant="outline">{file.fileType}</Badge>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge
                        variant={
                          file.fileStatus === "Active"
                            ? "default"
                            : file.fileStatus === "Completed"
                            ? "secondary"
                            : "outline"
                        }
                      >
                        {file.fileStatus}
                      </Badge>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Current PIC</p>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        <p className="font-medium text-sm">{file.pic}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* PIC Reassignment Modal */}
      <PICAssignmentModal
        isOpen={showReassignModal}
        fileIds={selectedFiles}
        currentPIC={getCurrentPIC()}
        refNumbers={files.filter((f) => selectedFiles.includes(f.id)).map((f) => f.refNumber)}
        onClose={() => setShowReassignModal(false)}
        onSuccess={handleReassignmentSuccess}
      />
    </div>
  )
}
