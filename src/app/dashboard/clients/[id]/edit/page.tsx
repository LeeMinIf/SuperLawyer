"use client"

/**
 * Edit Client Page
 * Edits an existing client using the reusable ClientForm component
 */

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ClientForm } from "@/components/forms/ClientForm"

interface ClientData {
  id: number
  name: string
  nric?: string
  phone?: string
  email?: string
  address?: string
}

export default function EditClientPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const clientId = params.id as string

  const [client, setClient] = useState<ClientData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch client data
  useEffect(() => {
    if (status === "authenticated" && clientId) {
      fetchClient()
    }
  }, [status, clientId])

  async function fetchClient() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/clients/${clientId}`)
      const data = await response.json()

      if (data.success) {
        setClient(data.data)
      } else {
        setError(data.error || "Failed to fetch client")
      }
    } catch (error) {
      console.error("Error fetching client:", error)
      setError("An error occurred while fetching client")
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading client...</p>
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

  // Prepare initial data for the form
  const initialData = {
    name: client.name,
    nric: client.nric || "",
    phone: client.phone || "",
    email: client.email || "",
    address: client.address || "",
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black">
          <Link href={`/dashboard/clients/${clientId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit Client</h1>
          <p className="text-muted-foreground">{client.name}</p>
        </div>
      </div>

      {/* Client Form */}
      <ClientForm mode="edit" clientId={client.id} initialData={initialData} />
    </div>
  )
}
