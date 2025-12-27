"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Trash2, RefreshCw, Archive, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import { formatDate } from "@/lib/utils"

interface DeletedItem {
  id: number
  itemType: 'client' | 'file'
  itemName: string
  deletedAt: string
  deletedBy?: string
  relatedInfo?: string
  filesCount?: number
}

export default function TrashPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [deletedItems, setDeletedItems] = useState<DeletedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false)
  const [itemToRestore, setItemToRestore] = useState<DeletedItem | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch deleted items from API
  useEffect(() => {
    if (status === "authenticated") {
      fetchDeletedItems()
    }
  }, [status, searchQuery])

  async function fetchDeletedItems() {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      if (searchQuery) params.append("search", searchQuery)

      const response = await fetch(`/api/trash?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setDeletedItems(data.data)
      } else {
        console.error("Failed to fetch deleted items:", data.error)
      }
    } catch (error) {
      console.error("Error fetching deleted items:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const handleSearch = () => {
    setSearchQuery(search)
  }

  const handleRestoreClick = (item: DeletedItem) => {
    setItemToRestore(item)
    setRestoreDialogOpen(true)
  }

  const handleRestoreConfirm = async () => {
    if (!itemToRestore) return

    try {
      const response = await fetch(`/api/trash/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: itemToRestore.id,
          itemType: itemToRestore.itemType,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Show success message with files count if applicable
        if (data.message) {
          alert(data.message)
        }
        // Refresh the list
        fetchDeletedItems()
        setRestoreDialogOpen(false)
        setItemToRestore(null)
      } else {
        alert("Failed to restore item: " + data.error)
      }
    } catch (error) {
      console.error("Error restoring item:", error)
      alert("An error occurred while restoring the item")
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-5 w-96" />
          </div>
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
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
          <div className="flex items-center gap-3">
            <Trash2 className="h-8 w-8 text-muted-foreground" />
            <h1 className="text-3xl font-bold text-foreground">History Bin</h1>
          </div>
          <p className="text-muted-foreground mt-2">
            View and restore deleted items. Items remain here until permanently removed.
          </p>
        </div>
      </div>

      {/* Search Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search Deleted Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name... (Press Enter)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyPress={handleSearchKeyPress}
                className="pl-9"
              />
            </div>
            <Button onClick={handleSearch} variant="default">
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Deleted Items Table */}
      <Card>
        <CardHeader>
          <CardTitle>Deleted Items</CardTitle>
          <CardDescription>
            {deletedItems.length} item(s) in history bin
          </CardDescription>
        </CardHeader>
        <CardContent>
          {deletedItems.length === 0 ? (
            <div className="text-center py-12">
              <Archive className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No deleted items found</p>
              <p className="text-sm text-muted-foreground mt-2">
                Items you delete will appear here and can be restored.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Deleted Date</TableHead>
                    <TableHead>Deleted By</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deletedItems.map((item) => (
                    <TableRow key={`${item.itemType}-${item.id}`}>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {item.itemType}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.itemName}
                        {item.itemType === 'client' && item.filesCount !== undefined && item.filesCount > 0 && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            ({item.filesCount} file{item.filesCount > 1 ? 's' : ''})
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(item.deletedAt)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {item.deletedBy || "Unknown"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRestoreClick(item)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Restore
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Restore Confirmation Dialog */}
      <AlertDialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <AlertDialogContent className="sm:max-w-[425px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-semibold">
              Restore Item
            </AlertDialogTitle>
            <AlertDialogDescription className="pt-3 text-base">
              Are you sure you want to restore{" "}
              {itemToRestore && (
                <>
                  <span className="font-semibold text-foreground">
                    "{itemToRestore.itemName}"
                  </span>
                  {itemToRestore.itemType === 'client' && itemToRestore.filesCount !== undefined && itemToRestore.filesCount > 0 && (
                    <span className="block mt-2 text-sm text-muted-foreground">
                      This will also restore {itemToRestore.filesCount} associated file{itemToRestore.filesCount > 1 ? 's' : ''}.
                    </span>
                  )}
                </>
              )}
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="bg-secondary hover:bg-secondary/80 text-secondary-foreground border-input">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRestoreConfirm}
              className="bg-green-600 text-white hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700"
            >
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
