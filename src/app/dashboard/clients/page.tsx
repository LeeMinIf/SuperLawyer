"use client"

/**
 * Clients List Page
 * Displays all clients with search and pagination
 * Uses reusable ClientTable component
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Plus, Search, RotateCcw } from "lucide-react"
import { ClientTable } from "@/components/clients/ClientTable"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface Client {
  id: number
  name: string
  nric?: string
  phone?: string
  address?: string
  email?: string
  _count?: {
    files: number
  }
}

export default function ClientsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch clients from API
  useEffect(() => {
    if (status === "authenticated") {
      fetchClients()
    }
  }, [status, searchQuery, page])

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
    setPage(1)
  }

  async function fetchClients() {
    try {
      setLoading(true)

      // Build query params
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      })

      if (searchQuery) params.append("search", searchQuery)

      const response = await fetch(`/api/clients?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setClients(data.data)
        setTotalPages(data.pagination.totalPages)
      } else {
        console.error("Failed to fetch clients:", data.error)
      }
    } catch (error) {
      console.error("Error fetching clients:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: number) {
    // Note: Confirmation dialog is handled by ClientTable component
    try {
      const response = await fetch(`/api/clients/${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        // Refresh clients list
        fetchClients()
      } else {
        alert("Failed to delete client: " + data.error)
      }
    } catch (error) {
      console.error("Error deleting client:", error)
      alert("An error occurred while deleting the client")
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

        {/* Search Skeleton */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-9 w-24" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 w-24" />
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
        <div>
          <h1 className="text-3xl font-bold text-foreground">Clients</h1>
          <p className="text-muted-foreground">
            {session.user.role === 'User' ? 'View client information' : 'Manage your client database'}
          </p>
        </div>
        {session.user.role !== 'User' && session.user.department !== 'Conveyancing' && (
          <Button asChild>
            <Link href="/dashboard/clients/new">
              <Plus className="mr-2 h-4 w-4" />
              New Client
            </Link>
          </Button>
        )}
      </div>

      {/* Search Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search Clients</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, NRIC, phone, or email... (Press Enter)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearchKeyPress}
                className="pl-9"
              />
            </div>
            <Button
              onClick={handleSearch}
              variant="outline"
              className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
            >
              Search
            </Button>
            {/* Reset Button */}
            <Button
              onClick={handleReset}
              variant="outline"
              className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Clients Table */}
      <Card>
        <CardContent className="pt-6">
          <ClientTable
            clients={clients}
            onDelete={handleDelete}
            userRole={session.user.role as string}
          />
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
