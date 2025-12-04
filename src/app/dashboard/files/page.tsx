"use client"

/**
 * Files List Page
 * Displays all files with filters, search, and pagination
 * Uses reusable FileTable component
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Plus, Search, Filter } from "lucide-react"
import { FileTable } from "@/components/files/FileTable"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface File {
  id: number
  refNumber: string
  fileType: string
  pic?: string
  dof?: string
  fileStatus?: string
  client: {
    name: string
  }
}

export default function FilesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [fileType, setFileType] = useState<string>("all")
  const [fileStatus, setFileStatus] = useState<string>("all")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch files from API
  useEffect(() => {
    if (status === "authenticated") {
      fetchFiles()
    }
  }, [status, search, fileType, fileStatus, page])

  async function fetchFiles() {
    try {
      setLoading(true)

      // Build query params
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      })

      if (search) params.append("search", search)
      if (fileType !== "all") params.append("fileType", fileType)
      if (fileStatus !== "all") params.append("fileStatus", fileStatus)

      const response = await fetch(`/api/files?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setFiles(data.data)
        setTotalPages(data.pagination.totalPages)
      } else {
        console.error("Failed to fetch files:", data.error)
      }
    } catch (error) {
      console.error("Error fetching files:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this file?")) return

    try {
      const response = await fetch(`/api/files/${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        // Refresh files list
        fetchFiles()
      } else {
        alert("Failed to delete file: " + data.error)
      }
    } catch (error) {
      console.error("Error deleting file:", error)
      alert("An error occurred while deleting the file")
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading files...</p>
        </div>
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
          <h1 className="text-3xl font-bold">Files</h1>
          <p className="text-muted-foreground">
            Manage and track all your case files
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/files/new">
            <Plus className="mr-2 h-4 w-4" />
            New File
          </Link>
        </Button>
      </div>

      {/* Filters Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, PIC..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* File Type Filter */}
            <Select value={fileType} onValueChange={setFileType}>
              <SelectTrigger>
                <SelectValue placeholder="File Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="SPA">SPA</SelectItem>
                <SelectItem value="LOAN">LOAN</SelectItem>
                <SelectItem value="POT">POT</SelectItem>
                <SelectItem value="POC">POC</SelectItem>
                <SelectItem value="Litigation">Litigation</SelectItem>
                <SelectItem value="Developer">Developer</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={fileStatus} onValueChange={setFileStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="On Hold">On Hold</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Files Table */}
      <Card>
        <CardContent className="pt-6">
          <FileTable files={files} onDelete={handleDelete} />
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
