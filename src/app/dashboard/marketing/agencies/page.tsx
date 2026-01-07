"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Plus, Search, Building2, Mail, Phone, MapPin, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AgencyForm } from "@/components/forms/AgencyForm"
import type { Agency } from "@/types/agency"

export default function AgenciesPage() {
  const { data: session } = useSession()
  const [agencies, setAgencies] = useState<Agency[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null)
  const [formMode, setFormMode] = useState<"create" | "edit">("create")

  useEffect(() => {
    fetchAgencies()
  }, [])

  const fetchAgencies = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) params.append("search", search)

      const res = await fetch(`/api/agencies?${params}`)
      const data = await res.json()

      if (data.success) {
        setAgencies(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch agencies:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchAgencies()
  }

  const handleAddAgency = () => {
    setFormMode("create")
    setSelectedAgency(null)
    setShowModal(true)
  }

  const handleEditAgency = (agency: Agency) => {
    setFormMode("edit")
    setSelectedAgency(agency)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedAgency(null)
  }

  const handleFormSuccess = () => {
    fetchAgencies()
  }

  const isAdmin = ["Admin", "SuperAdmin", "Manager"].includes(session?.user?.role as string)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agencies</h1>
          <p className="text-muted-foreground">
            Manage external law firm agencies and track their performance
          </p>
        </div>
        {isAdmin && (
          <Button onClick={handleAddAgency}>
            <Plus className="mr-2 h-4 w-4" />
            Add Agency
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agencies</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agencies.length}</div>
            <p className="text-xs text-muted-foreground">
              {agencies.filter(a => a.isActive).length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agencies.reduce((sum, a) => sum + a.totalFilesReceived, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              All time from agencies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agencies.length > 0 ? agencies[0]?.agencyName?.substring(0, 12) : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">
              {agencies.length > 0 ? `${agencies[0]?.totalFilesReceived} files` : "No data"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Files</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agencies.length > 0
                ? Math.round(agencies.reduce((sum, a) => sum + a.totalFilesReceived, 0) / agencies.length)
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Per agency
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search agencies..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch}>Search</Button>
      </div>

      {/* Agencies Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading agencies...</p>
        </div>
      ) : agencies.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Building2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No agencies found</h3>
            <p className="text-muted-foreground">
              {search ? "Try a different search term" : "Get started by adding your first agency"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agencies.map((agency) => (
            <Card key={agency.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{agency.agencyName}</CardTitle>
                    <CardDescription className="font-mono text-xs mt-1">
                      {agency.agencyCode}
                    </CardDescription>
                  </div>
                  <Badge variant={agency.isActive ? "default" : "secondary"}>
                    {agency.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Contact Info */}
                <div className="space-y-2 text-sm">
                  {agency.contact && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{agency.contact}</span>
                    </div>
                  )}
                  {agency.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{agency.email}</span>
                    </div>
                  )}
                  {agency.address && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{agency.address}</span>
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="pt-3 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Files</span>
                    <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {agency.totalFilesReceived}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                {isAdmin && (
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEditAgency(agency)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1">
                      View Details
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Agency Form Modal */}
      <AgencyForm
        open={showModal}
        onClose={handleCloseModal}
        onSuccess={handleFormSuccess}
        agency={selectedAgency}
        mode={formMode}
      />
    </div>
  )
}
