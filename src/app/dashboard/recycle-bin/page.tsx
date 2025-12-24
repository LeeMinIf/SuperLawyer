"use client"

/**
 * Recycle Bin Page
 * Shows deleted files with restore and permanent delete options
 * Files auto-delete after 90 days
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Trash2, RotateCcw, AlertCircle, Calendar, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { format } from "date-fns"

interface DeletedFile {
  id: number
  refNumber: string
  fileType: string
  fileStatus?: string
  client: {
    name: string
  }
  deletedAt: string
  daysInBin: number
  daysRemaining: number
  willAutoDeleteOn: string
}

export default function RecycleBinPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [files, setFiles] = useState<DeletedFile[]>([])
  const [loading, setLoading] = useState(true)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch deleted files
  useEffect(() => {
    if (status === "authenticated") {
      fetchDeletedFiles()
    }
  }, [status])

  async function fetchDeletedFiles() {
    try {
      setLoading(true)
      const response = await fetch("/api/recycle-bin")
      const data = await response.json()

      if (data.success) {
        setFiles(data.data.files || [])
      } else {
        console.error("Failed to fetch deleted files:", data.error)
      }
    } catch (error) {
      console.error("Error fetching deleted files:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleRestore(fileId: number, refNumber: string) {
    if (!confirm(`Are you sure you want to restore file "${refNumber}"?`)) return

    try {
      const response = await fetch(`/api/recycle-bin/${fileId}/restore`, {
        method: "PUT",
      })

      const data = await response.json()

      if (data.success) {
        alert(`File "${refNumber}" has been restored successfully!`)
        fetchDeletedFiles() // Refresh list
      } else {
        alert("Failed to restore file: " + data.error)
      }
    } catch (error) {
      console.error("Error restoring file:", error)
      alert("An error occurred while restoring the file")
    }
  }

  async function handlePermanentDelete(fileId: number, refNumber: string) {
    if (!confirm(`⚠️ PERMANENT DELETE\n\nAre you sure you want to permanently delete file "${refNumber}"?\n\nThis action CANNOT be undone!`)) return

    // Double confirm for safety
    if (!confirm(`FINAL WARNING: This will permanently delete "${refNumber}" from the database. Continue?`)) return

    try {
      const response = await fetch(`/api/recycle-bin/${fileId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        alert(`File "${refNumber}" has been permanently deleted.`)
        fetchDeletedFiles() // Refresh list
      } else {
        alert("Failed to delete file: " + data.error)
      }
    } catch (error) {
      console.error("Error deleting file:", error)
      alert("An error occurred while deleting the file")
    }
  }

  function getFileTypeBadgeColor(fileType: string) {
    const colors: Record<string, string> = {
      SPA: "bg-blue-100 text-blue-800 border-blue-200",
      LOAN: "bg-green-100 text-green-800 border-green-200",
      POT: "bg-purple-100 text-purple-800 border-purple-200",
      POC: "bg-pink-100 text-pink-800 border-pink-200",
      Litigation: "bg-red-100 text-red-800 border-red-200",
      Developer: "bg-yellow-100 text-yellow-800 border-yellow-200",
    }
    return colors[fileType] || "bg-gray-100 text-gray-800 border-gray-200"
  }

  function getDaysRemainingColor(daysRemaining: number) {
    if (daysRemaining <= 7) return "text-red-600 font-bold"
    if (daysRemaining <= 30) return "text-orange-600 font-semibold"
    return "text-green-600"
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading Recycle Bin...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const userRole = session.user.role
  const canPermanentDelete = userRole === "Admin" || userRole === "SuperAdmin"

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <Trash2 className="h-8 w-8" />
          Recycle Bin
        </h1>
        <p className="text-muted-foreground mt-2">
          Deleted files are kept for 90 days before automatic permanent deletion
        </p>
      </div>

      {/* Info Alert */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Auto-Delete Policy:</strong> Files in the Recycle Bin will be automatically and permanently deleted after 90 days.
          You can restore them anytime before then.
          {canPermanentDelete && " As an Admin, you can also permanently delete files immediately."}
        </AlertDescription>
      </Alert>

      {/* Stats Card */}
      <Card>
        <CardHeader>
          <CardTitle>Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">{files.length}</p>
              <p className="text-sm text-muted-foreground">Files in Recycle Bin</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-red-600">
                {files.filter(f => f.daysRemaining <= 7).length}
              </p>
              <p className="text-sm text-muted-foreground">Expiring in 7 days</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-orange-600">
                {files.filter(f => f.daysRemaining <= 30 && f.daysRemaining > 7).length}
              </p>
              <p className="text-sm text-muted-foreground">Expiring in 30 days</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Deleted Files List */}
      <Card>
        <CardHeader>
          <CardTitle>Deleted Files</CardTitle>
          <CardDescription>
            {files.length === 0
              ? "Recycle Bin is empty"
              : `${files.length} file${files.length > 1 ? 's' : ''} awaiting action`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <div className="text-center py-12">
              <Trash2 className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
              <p className="text-lg font-medium text-muted-foreground">Recycle Bin is empty</p>
              <p className="text-sm text-muted-foreground mt-2">
                Deleted files will appear here and can be restored within 90 days
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* File Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-foreground">{file.refNumber}</h3>
                        <Badge className={getFileTypeBadgeColor(file.fileType)}>
                          {file.fileType}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{file.client.name}</p>

                      {/* Deletion Info */}
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>Deleted: {format(new Date(file.deletedAt), "dd MMM yyyy, HH:mm")}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>In bin for: {file.daysInBin} day{file.daysInBin > 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          <span className={getDaysRemainingColor(file.daysRemaining)}>
                            Auto-delete in: {file.daysRemaining} day{file.daysRemaining > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestore(file.id, file.refNumber)}
                        className="flex items-center gap-1"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Restore
                      </Button>
                      {canPermanentDelete && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handlePermanentDelete(file.id, file.refNumber)}
                          className="flex items-center gap-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          Permanent Delete
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
