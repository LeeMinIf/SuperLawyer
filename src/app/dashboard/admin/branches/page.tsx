"use client"

/**
 * Branches Management Page
 * Admin-only page to manage branches for law firms
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PageHeader } from "@/components/common/PageHeader"
import { BranchTable } from "@/components/admin/BranchTable"
import { BranchForm } from "@/components/admin/BranchForm"
import { isAdmin, isSuperAdmin } from "@/lib/rbac"
import { Plus, MapPin, Filter } from "lucide-react"
import { toast } from "sonner"

interface BranchResponse {
  id: number
  name: string
  code: string
  lawFirm: {
    id: number
    name: string
    shortName: string
  }
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface BranchFormData {
  id?: number
  name: string
  code: string
  lawFirmId: number
  isActive?: boolean
}

interface LawFirm {
  id: number
  name: string
  shortName: string
}

export default function BranchesPage() {
  const { data: session, status } = useSession()
  const [branches, setBranches] = useState<BranchResponse[]>([])
  const [lawFirms, setLawFirms] = useState<LawFirm[]>([])
  const [selectedLawFirm, setSelectedLawFirm] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBranch, setEditingBranch] = useState<BranchFormData | null>(null)

  // RBAC: Only Admin and SuperAdmin can access this page
  useEffect(() => {
    if (status === "loading") return

    if (!session || (!isAdmin(session) && !isSuperAdmin(session))) {
      redirect("/dashboard")
    }
  }, [session, status])

  const fetchLawFirms = async () => {
    try {
      const res = await fetch('/api/admin/law-firms')
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch law firms')
      }

      setLawFirms(data.data.map((f: any) => ({
        id: f.id,
        name: f.name,
        shortName: f.shortName,
      })))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch law firms')
    }
  }

  const fetchBranches = async (lawFirmId?: string) => {
    try {
      setLoading(true)
      const url = lawFirmId && lawFirmId !== "all"
        ? `/api/admin/branches?lawFirmId=${lawFirmId}`
        : '/api/admin/branches'

      const res = await fetch(url)
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch branches')
      }

      setBranches(data.data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch branches')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session) {
      fetchLawFirms()
      fetchBranches()
    }
  }, [session])

  const handleLawFirmFilter = (value: string) => {
    setSelectedLawFirm(value)
    fetchBranches(value)
  }

  const handleCreate = () => {
    setEditingBranch(null)
    setDialogOpen(true)
  }

  const handleEdit = (branch: BranchResponse) => {
    setEditingBranch({
      id: branch.id,
      name: branch.name,
      code: branch.code,
      lawFirmId: branch.lawFirm.id,
      isActive: branch.isActive,
    })
    setDialogOpen(true)
  }

  const handleSuccess = () => {
    setDialogOpen(false)
    setEditingBranch(null)
    fetchBranches(selectedLawFirm)
  }

  const handleCancel = () => {
    setDialogOpen(false)
    setEditingBranch(null)
  }

  if (status === "loading" || loading) {
    return (
      <div className="p-8">
        <PageHeader
          title="Branches Management"
          description="Manage law firm branches"
        />
        <Card className="mt-6 p-8">
          <div className="text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Branches Management"
        description="Manage law firm branches and locations"
      />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-6 mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {branches.length} {branches.length === 1 ? 'branch' : 'branches'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={selectedLawFirm} onValueChange={handleLawFirmFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by law firm" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Law Firms</SelectItem>
                {lawFirms.map((firm) => (
                  <SelectItem key={firm.id} value={firm.id.toString()}>
                    {firm.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Branch
        </Button>
      </div>

      <Card>
        <BranchTable
          branches={branches}
          onEdit={handleEdit}
          onRefresh={() => fetchBranches(selectedLawFirm)}
        />
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingBranch ? 'Edit Branch' : 'Create New Branch'}
            </DialogTitle>
          </DialogHeader>
          <BranchForm
            branch={editingBranch}
            lawFirms={lawFirms}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
