"use client"

/**
 * Files List Page
 * Displays all files with filters, search, and pagination
 * Uses reusable FileTable component
 */

import { useState, useEffect, Suspense } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Plus, Search, Filter, X, ArrowLeft, RotateCcw, Trash2 } from "lucide-react"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"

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

function FilesPageContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [fileType, setFileType] = useState<string>("all")
  const [fileStatus, setFileStatus] = useState<string>("all")
  const [picFilter, setPicFilter] = useState<string>("")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [fileToDelete, setFileToDelete] = useState<number | null>(null)

  // Get user role and department for filtering
  const userRole = session?.user?.role as string
  const userDepartment = session?.user?.department as string

  // Define allowed file types based on department
  const getAllowedFileTypes = () => {
    if (userDepartment === 'Conveyancing') {
      return ['SPA', 'LOAN', 'POT', 'POC', 'Developer']
    }
    if (userDepartment === 'Litigation') {
      return ['Litigation']
    }
    // Default: All file types for Admin/SuperAdmin and other departments
    return ['SPA', 'LOAN', 'POT', 'POC', 'Litigation', 'Developer']
  }

  const allowedFileTypes = getAllowedFileTypes()

  // Read PIC filter from URL on mount (before fetching)
  useEffect(() => {
    const picParam = searchParams.get('pic')
    if (picParam) {
      setPicFilter(picParam)
    } else {
      setPicFilter("")
    }
  }, [searchParams])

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
  }, [status, searchQuery, fileType, fileStatus, picFilter, page])

  // Handle search when user presses Enter
  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  // Handle search button click
  const handleSearch = () => {
    setSearchQuery(search)
    setPage(1)
  }

  // Handle reset button click
  const handleReset = () => {
    setSearch("")
    setSearchQuery("")
    setFileType("all")
    setFileStatus("all")
    setPage(1)
  }

  async function fetchFiles() {
    try {
      setLoading(true)

      // Build query params
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      })

      // Read pic from URL directly (in case state hasn't updated yet)
      const urlPicParam = searchParams.get('pic')
      const activePicFilter = urlPicParam || picFilter

      if (searchQuery) params.append("search", searchQuery)
      if (fileType !== "all") params.append("fileType", fileType)
      if (fileStatus !== "all") params.append("fileStatus", fileStatus)
      if (activePicFilter) params.append("pic", activePicFilter)

      console.log('[FilesPage] Fetching with params:', Object.fromEntries(params.entries()))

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

  function handleDeleteClick(id: number) {
    setFileToDelete(id)
    setShowDeleteDialog(true)
  }

  async function confirmDelete() {
    if (!fileToDelete) return

    try {
      const response = await fetch(`/api/files/${fileToDelete}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        // Show success notification
        toast.success('File deleted successfully!', {
          description: `File has been moved to history`,
          duration: 3000,
        })

        // Trigger sidebar stats refresh event
        window.dispatchEvent(new CustomEvent('refresh-sidebar-stats'))

        // Close dialog
        setShowDeleteDialog(false)
        setFileToDelete(null)

        // Refresh files list
        fetchFiles()
      } else {
        toast.error("Failed to delete file", {
          description: data.error || "An error occurred",
          duration: 3000,
        })
      }
    } catch (error) {
      console.error("Error deleting file:", error)
      toast.error("An error occurred", {
        description: "Failed to delete the file",
        duration: 3000,
      })
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-5 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>

        {/* Filters Skeleton */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-9 w-24" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-2">
                <Skeleton className="h-10 w-full" />
              </div>
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>

        {/* Table Skeleton */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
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
        <div className="flex items-center gap-4">
          {/* Back button when PIC filter is active */}
          {picFilter && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/dashboard/conveyancing/pic-management')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-bold text-foreground">Files</h1>
            <p className="text-muted-foreground">
              Manage and track all your case files
            </p>
            {/* PIC Filter Badge */}
            {picFilter && (
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="secondary" className="text-sm">
                  Showing files for PIC: {picFilter}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPicFilter("")
                    router.push('/dashboard/files')
                  }}
                  className="h-6 px-2"
                >
                  <X className="h-3 w-3" />
                  Clear Filter
                </Button>
              </div>
            )}
          </div>
        </div>
        {/* Only show New File button for Admin (hide for SuperAdmin and Manager) */}
        {userRole === 'Admin' && (
          <Button asChild>
            <Link href="/dashboard/files/new">
              <Plus className="mr-2 h-4 w-4" />
              New File
            </Link>
          </Button>
        )}
      </div>

      {/* Filters Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Filters
            </CardTitle>
            {/* Reset Button */}
            <Button
              onClick={handleReset}
              variant="outline"
              size="sm"
              className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, PIC... (Press Enter)"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleSearchKeyPress}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Search Button */}
            <Button
              onClick={handleSearch}
              variant="outline"
              className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
            >
              Search
            </Button>

            {/* File Type Filter - Filtered by department */}
            <Select value={fileType} onValueChange={setFileType}>
              <SelectTrigger className="cursor-pointer">
                <SelectValue placeholder="File Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {allowedFileTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={fileStatus} onValueChange={setFileStatus}>
              <SelectTrigger className="cursor-pointer">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Files Table */}
      <Card>
        <CardContent className="pt-6">
          <FileTable files={files} onDelete={handleDeleteClick} />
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="text-center">
          <AlertDialogHeader className="items-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <Trash2 className="h-6 w-6 text-destructive" />
            </div>
            <AlertDialogTitle>Delete File?</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Are you sure you want to delete this file? This action will move the file to history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="cursor-pointer hover:bg-green-100 dark:hover:bg-green-900 hover:text-green-600 dark:hover:text-green-300">
              Yes, Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default function FilesPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <FilesPageContent />
    </Suspense>
  )
}
