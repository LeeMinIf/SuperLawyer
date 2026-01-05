"use client"

/**
 * History Page
 * Shows deleted files with restore and permanent delete options
 * Files auto-delete after 90 days
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Trash2, RotateCcw, AlertCircle, Calendar, Clock, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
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
import { format } from "date-fns"
import { toast } from "sonner"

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

export default function HistoryPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [files, setFiles] = useState<DeletedFile[]>([])
  const [loading, setLoading] = useState(true)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showFinalWarning, setShowFinalWarning] = useState(false)
  const [showRestoreDialog, setShowRestoreDialog] = useState(false)
  const [fileToDelete, setFileToDelete] = useState<{ id: number; refNumber: string } | null>(null)
  const [fileToRestore, setFileToRestore] = useState<{ id: number; refNumber: string } | null>(null)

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
      const response = await fetch("/api/history")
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

  function handleRestoreClick(fileId: number, refNumber: string) {
    setFileToRestore({ id: fileId, refNumber })
    setShowRestoreDialog(true)
  }

  async function confirmRestore() {
    if (!fileToRestore) return

    try {
      const response = await fetch(`/api/history/${fileToRestore.id}/restore`, {
        method: "PUT",
      })

      const data = await response.json()

      console.log('[History] Restore response:', data)

      if (data.success) {
        console.log('[History] Showing restore success toast')
        toast.success('File restored successfully!', {
          description: `File "${fileToRestore.refNumber}" has been restored`,
          duration: 3000,
        })

        // Trigger sidebar stats refresh event
        window.dispatchEvent(new CustomEvent('refresh-sidebar-stats'))

        // Close dialog and reset
        setShowRestoreDialog(false)
        setFileToRestore(null)

        fetchDeletedFiles() // Refresh list
      } else {
        console.log('[History] Showing restore error toast:', data.error)
        toast.error("Failed to restore file", {
          description: data.error || "An error occurred",
          duration: 3000,
        })
      }
    } catch (error) {
      console.error("Error restoring file:", error)
      toast.error("An error occurred", {
        description: "Failed to restore the file",
        duration: 3000,
      })
    }
  }

  function handlePermanentDeleteClick(fileId: number, refNumber: string) {
    setFileToDelete({ id: fileId, refNumber })
    setShowDeleteDialog(true)
  }

  function handleFirstConfirm() {
    setShowDeleteDialog(false)
    setShowFinalWarning(true)
  }

  async function handleFinalConfirm() {
    if (!fileToDelete) return

    try {
      const response = await fetch(`/api/history/${fileToDelete.id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      console.log('[History] Delete response:', data)

      if (data.success) {
        console.log('[History] Showing success toast')
        toast.success('File permanently deleted', {
          description: `File "${fileToDelete.refNumber}" has been permanently removed from the database`,
          duration: 3000,
        })

        // Trigger sidebar stats refresh event
        window.dispatchEvent(new CustomEvent('refresh-sidebar-stats'))

        // Close dialogs and reset
        setShowFinalWarning(false)
        setFileToDelete(null)

        fetchDeletedFiles() // Refresh list
      } else {
        console.log('[History] Showing error toast:', data.error)
        toast.error("Failed to delete file", {
          description: data.error || "An error occurred",
          duration: 3000,
        })
      }
    } catch (error) {
      console.error("Error deleting file:", error)
      toast.error("An error occurred", {
        description: "Failed to permanently delete the file",
        duration: 3000,
      })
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
          <p className="text-muted-foreground">Loading History...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const userRole = session.user.role
  const userDepartment = session.user.department
  const isFrontDesk = userRole === "User" && userDepartment === "Front Desk"
  const canPermanentDelete = userRole === "Admin" || userRole === "SuperAdmin" || isFrontDesk

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <Trash2 className="h-8 w-8" />
          History
        </h1>
        <p className="text-muted-foreground mt-2">
          Deleted files are kept for 90 days before automatic permanent deletion
        </p>
      </div>

      {/* Info Alert */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Auto-Delete Policy:</strong> Files in the History will be automatically and permanently deleted after 90 days.
          You can restore them anytime before then.
          {canPermanentDelete && (isFrontDesk
            ? " You can also permanently delete files immediately."
            : " As an Admin, you can also permanently delete files immediately.")}
        </AlertDescription>
      </Alert>

      {/* Deleted Files List */}
      <Card>
        <CardHeader>
          <CardTitle>Deleted Files</CardTitle>
          <CardDescription>
            {files.length === 0
              ? "History is empty"
              : `${files.length} file${files.length > 1 ? 's' : ''} awaiting action`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <div className="text-center py-12">
              <Trash2 className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
              <p className="text-lg font-medium text-muted-foreground">History is empty</p>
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
                          <span>In history for: {file.daysInBin} day{file.daysInBin > 1 ? 's' : ''}</span>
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
                        onClick={() => handlePermanentDeleteClick(file.id, file.refNumber)}
                        className="flex items-center gap-1 cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestoreClick(file.id, file.refNumber)}
                        className="flex items-center gap-1 cursor-pointer hover:bg-green-100 dark:hover:bg-green-900 hover:text-green-600 dark:hover:text-green-300"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Restore
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Restore Confirmation Dialog */}
      <AlertDialog open={showRestoreDialog} onOpenChange={setShowRestoreDialog}>
        <AlertDialogContent className="text-center">
          <AlertDialogHeader className="items-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
              <RotateCcw className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <AlertDialogTitle>Restore File?</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Are you sure you want to restore file "{fileToRestore?.refNumber}"?
              <br /><br />
              This will move the file back to the active files list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRestore}
              className="cursor-pointer hover:bg-green-100 dark:hover:bg-green-900 hover:text-green-600 dark:hover:text-green-300"
            >
              Yes, Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* First Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="text-center">
          <AlertDialogHeader className="items-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <AlertDialogTitle>⚠️ PERMANENT DELETE</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Are you sure you want to permanently delete file "{fileToDelete?.refNumber}"?
              <br /><br />
              <strong>This action CANNOT be undone!</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleFirstConfirm}
              className="cursor-pointer hover:bg-green-100 dark:hover:bg-green-900 hover:text-green-600 dark:hover:text-green-300"
            >
              Yes, Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Final Warning Dialog */}
      <AlertDialog open={showFinalWarning} onOpenChange={setShowFinalWarning}>
        <AlertDialogContent className="text-center">
          <AlertDialogHeader className="items-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <AlertDialogTitle>FINAL WARNING</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              This will permanently delete "{fileToDelete?.refNumber}" from the database.
              <br /><br />
              <strong>Continue?</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel
              className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
              onClick={() => {
                setShowFinalWarning(false)
                setFileToDelete(null)
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleFinalConfirm}
              className="cursor-pointer hover:bg-green-100 dark:hover:bg-green-900 hover:text-green-600 dark:hover:text-green-300"
            >
              Yes, Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
