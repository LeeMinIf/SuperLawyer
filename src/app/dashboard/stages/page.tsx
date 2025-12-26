"use client"

/**
 * Stage Management Page
 * Admin/Manager interface to create and customize workflow stages
 * Each company can define their own stages for different file types
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Plus, Filter } from "lucide-react"
import { StageTable } from "@/components/stages/StageTable"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"

interface Stage {
  id: number
  stageCode: string
  stageName: string
  stageDescription?: string | null
  category: string
  sequenceOrder: number
}

export default function StagesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [stages, setStages] = useState<Stage[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [allStages, setAllStages] = useState<Stage[]>([]) // Store all fetched stages

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingStage, setEditingStage] = useState<Stage | null>(null)
  const [formData, setFormData] = useState({
    stageCode: "",
    stageName: "",
    stageDescription: "",
    category: "",
    sequenceOrder: 1,
  })
  const [saving, setSaving] = useState(false)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch stages
  useEffect(() => {
    if (status === "authenticated") {
      fetchStages()
    }
  }, [status])

  // Filter stages based on department and category filter
  useEffect(() => {
    if (allStages.length === 0) return

    const userDepartment = session?.user?.department || ""
    const userRole = session?.user?.role || ""

    let filtered = [...allStages]

    // For PICs: Filter by department first
    if (userRole === "PIC") {
      if (userDepartment === "Conveyancing") {
        // Conveyancing PICs only see CONVEYANCING and POT_POC stages
        filtered = filtered.filter(stage =>
          ["CONVEYANCING", "POT_POC"].includes(stage.category)
        )
      } else if (userDepartment === "Litigation") {
        // Litigation PICs only see litigation-related stages
        filtered = filtered.filter(stage =>
          ["CIVIL_SYARIAH", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND"].includes(stage.category)
        )
      }
    }

    // Then apply category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(stage => stage.category === categoryFilter)
    }

    setStages(filtered)
  }, [allStages, categoryFilter, session])

  async function fetchStages() {
    try {
      setLoading(true)

      // Fetch all stages (no category filter in API call)
      const response = await fetch('/api/stages')
      const data = await response.json()

      if (data.success) {
        setAllStages(data.data)
        // Stages will be filtered by the useEffect hook
      } else {
        console.error("Failed to fetch stages:", data.error)
      }
    } catch (error) {
      console.error("Error fetching stages:", error)
    } finally {
      setLoading(false)
    }
  }

  function handleCreate() {
    setEditingStage(null)
    setFormData({
      stageCode: "",
      stageName: "",
      stageDescription: "",
      category: "",
      sequenceOrder: stages.length + 1,
    })
    setDialogOpen(true)
  }

  function handleEdit(stage: Stage) {
    setEditingStage(stage)
    setFormData({
      stageCode: stage.stageCode,
      stageName: stage.stageName,
      stageDescription: stage.stageDescription || "",
      category: stage.category,
      sequenceOrder: stage.sequenceOrder,
    })
    setDialogOpen(true)
  }

  async function handleSave() {
    try {
      setSaving(true)

      const url = editingStage ? `/api/stages/${editingStage.id}` : "/api/stages"
      const method = editingStage ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          stageDescription: formData.stageDescription || null,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setDialogOpen(false)
        fetchStages()
      } else {
        alert(data.error || "Failed to save stage")
      }
    } catch (error) {
      console.error("Error saving stage:", error)
      alert("An error occurred while saving the stage")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this stage? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch(`/api/stages/${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        fetchStages()
      } else {
        alert(data.error || "Failed to delete stage")
      }
    } catch (error) {
      console.error("Error deleting stage:", error)
      alert("An error occurred while deleting the stage")
    }
  }

  // Check permissions
  const canManageStages = session?.user?.role && ["Admin", "Manager"].includes(session.user.role)
  const canViewStages = session?.user?.role && ["Admin", "Manager", "PIC"].includes(session.user.role)
  const isAdmin = session?.user?.role === "Admin"
  const isPIC = session?.user?.role === "PIC"

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-5 w-96" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-24" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-48" />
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

  if (!canViewStages) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              You don't have permission to view stages. Only admins, managers, and PICs can access this page.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isPIC ? "Stage List (View Only)" : "Stage Management"}
          </h1>
          <p className="text-muted-foreground">
            {isPIC
              ? "View available workflow stages for your file types"
              : "Customize workflow stages for your file types"
            }
          </p>
          {isPIC && (
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-md text-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span>You have view-only access. Use "Update Stages" to add stages to your files.</span>
            </div>
          )}
        </div>
        {canManageStages && (
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            New Stage
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filter by Category
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {(isAdmin || session?.user?.department === "Conveyancing") && (
                <>
                  <SelectItem value="CONVEYANCING">Conveyancing</SelectItem>
                  <SelectItem value="POT_POC">POT/POC</SelectItem>
                </>
              )}
              {(isAdmin || session?.user?.department === "Litigation") && (
                <>
                  <SelectItem value="CIVIL_SYARIAH">Civil/Syariah</SelectItem>
                  <SelectItem value="SMALL_ESTATE">Small Estate</SelectItem>
                  <SelectItem value="ORDER_FOR_SALE">Order for Sale</SelectItem>
                  <SelectItem value="LETTER_OF_DEMAND">Letter of Demand</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Stages Table */}
      <Card>
        <CardContent className="pt-6">
          <StageTable
            stages={stages}
            onEdit={canManageStages ? handleEdit : undefined}
            onDelete={canManageStages ? handleDelete : undefined}
            isAdmin={isAdmin}
            readOnly={isPIC}
          />
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingStage ? "Edit Stage" : "Create New Stage"}</DialogTitle>
            <DialogDescription>
              {editingStage
                ? "Update the stage details below."
                : "Define a new workflow stage for your files."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Stage Code */}
            <div className="grid gap-2">
              <Label htmlFor="stageCode">
                Stage Code <span className="text-destructive">*</span>
              </Label>
              <Input
                id="stageCode"
                placeholder="e.g., SPA01, LOAN02"
                value={formData.stageCode}
                onChange={(e) => setFormData({ ...formData, stageCode: e.target.value.toUpperCase() })}
                disabled={!!editingStage}
              />
              <p className="text-xs text-muted-foreground">
                Unique identifier (cannot be changed after creation)
              </p>
            </div>

            {/* Stage Name */}
            <div className="grid gap-2">
              <Label htmlFor="stageName">
                Stage Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="stageName"
                placeholder="e.g., Initial File Opening & Setup"
                value={formData.stageName}
                onChange={(e) => setFormData({ ...formData, stageName: e.target.value })}
              />
            </div>

            {/* Category */}
            <div className="grid gap-2">
              <Label htmlFor="category">
                Category <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {(isAdmin || session?.user?.department === "Conveyancing") && (
                    <>
                      <SelectItem value="CONVEYANCING">Conveyancing</SelectItem>
                      <SelectItem value="POT_POC">POT/POC</SelectItem>
                    </>
                  )}
                  {(isAdmin || session?.user?.department === "Litigation") && (
                    <>
                      <SelectItem value="CIVIL_SYARIAH">Civil/Syariah</SelectItem>
                      <SelectItem value="SMALL_ESTATE">Small Estate</SelectItem>
                      <SelectItem value="ORDER_FOR_SALE">Order for Sale</SelectItem>
                      <SelectItem value="LETTER_OF_DEMAND">Letter of Demand</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Workflow category that this stage belongs to
              </p>
            </div>

            {/* Sequence Order */}
            <div className="grid gap-2">
              <Label htmlFor="sequenceOrder">
                Sequence Order <span className="text-destructive">*</span>
              </Label>
              <Input
                id="sequenceOrder"
                type="number"
                min="1"
                value={formData.sequenceOrder}
                onChange={(e) =>
                  setFormData({ ...formData, sequenceOrder: parseInt(e.target.value) || 1 })
                }
              />
              <p className="text-xs text-muted-foreground">Order in which stages appear</p>
            </div>

            {/* Description */}
            <div className="grid gap-2">
              <Label htmlFor="stageDescription">Description</Label>
              <Textarea
                id="stageDescription"
                placeholder="Optional description of this stage"
                value={formData.stageDescription}
                onChange={(e) => setFormData({ ...formData, stageDescription: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : editingStage ? "Update Stage" : "Create Stage"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
