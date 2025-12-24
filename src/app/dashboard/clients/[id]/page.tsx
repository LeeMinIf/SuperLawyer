"use client"

/**
 * Client Details Page
 * Displays complete client information including associated files
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Edit,
  Trash2,
  User,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  FileText,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DeleteClientDialog } from "@/components/clients/DeleteClientDialog"

interface ClientData {
  id: number
  name: string
  nric?: string
  phone?: string
  email?: string
  address?: string
  files: Array<{
    id: number
    refNumber: string
    fileType: string
    fileStatus?: string
    dof?: string
  }>
}

export default function ClientDetailsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const clientId = params.id as string

  const [client, setClient] = useState<ClientData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch client details
  useEffect(() => {
    if (status === "authenticated" && clientId) {
      fetchClientDetails()
    }
  }, [status, clientId])

  async function fetchClientDetails() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/clients/${clientId}`)
      const data = await response.json()

      if (data.success) {
        setClient(data.data)
      } else {
        setError(data.error || "Failed to fetch client details")
      }
    } catch (error) {
      console.error("Error fetching client:", error)
      setError("An error occurred while fetching client details")
    } finally {
      setLoading(false)
    }
  }

  async function handleDeleteConfirm() {
    try {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        router.push("/dashboard/clients")
      } else {
        alert("Failed to delete client: " + data.error)
      }
    } catch (error) {
      console.error("Error deleting client:", error)
      alert("An error occurred while deleting the client")
    } finally {
      setDeleteDialogOpen(false)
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

  function getStatusBadgeColor(status?: string) {
    if (!status) return "bg-gray-100 text-gray-800 border-gray-200"
    const colors: Record<string, string> = {
      Active: "bg-green-100 text-green-800 border-green-200",
      "In Progress": "bg-blue-100 text-blue-800 border-blue-200",
      Completed: "bg-gray-100 text-gray-800 border-gray-200",
      Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      "On Hold": "bg-orange-100 text-orange-800 border-orange-200",
      Cancelled: "bg-red-100 text-red-800 border-red-200",
    }
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200"
  }

  function formatDate(date?: string) {
    if (!date) return "N/A"
    try {
      return new Date(date).toLocaleDateString("en-MY", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    } catch {
      return "Invalid date"
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading client details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button asChild>
            <Link href="/dashboard/clients">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Clients
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  if (!session || !client) {
    return null
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{client.name}</h1>
            <p className="text-muted-foreground">
              {session.user.role === 'User' ? 'Client Information' : 'Client Details'}
            </p>
          </div>
        </div>
        {session.user.role !== 'User' && (
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={`/dashboard/clients/${clientId}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
            <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Client Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" />
            Client Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Client Name</label>
              <p className="mt-1 text-lg font-medium">{client.name}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground flex items-center">
                <CreditCard className="mr-2 h-4 w-4" />
                NRIC / Registration No
              </label>
              <p className="mt-1">{client.nric || "N/A"}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground flex items-center">
                <Phone className="mr-2 h-4 w-4" />
                Phone Number
              </label>
              <p className="mt-1">{client.phone || "N/A"}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground flex items-center">
                <Mail className="mr-2 h-4 w-4" />
                Email Address
              </label>
              <p className="mt-1">{client.email || "N/A"}</p>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center">
                <MapPin className="mr-2 h-4 w-4" />
                Address
              </label>
              <p className="mt-1">{client.address || "N/A"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Associated Files */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Associated Files ({client.files.length})
            </span>
            {session.user.role !== 'User' && session.user.role !== 'SuperAdmin' && session.user.department !== 'Conveyancing' && (
              <Button asChild size="sm">
                <Link href="/dashboard/files/new">
                  Add New File
                </Link>
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {client.files.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No files associated with this client yet
            </div>
          ) : (
            <div className="space-y-3">
              {client.files.map((file) => (
                <Link
                  key={file.id}
                  href={`/dashboard/files/${file.id}`}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{file.refNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(file.dof)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getFileTypeBadgeColor(file.fileType)}>
                      {file.fileType}
                    </Badge>
                    {file.fileStatus && (
                      <Badge className={getStatusBadgeColor(file.fileStatus)}>
                        {file.fileStatus}
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <DeleteClientDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        clientName={client.name}
      />
    </div>
  )
}
