"use client"

/**
 * Law Firms Management Page
 * Admin-only page to manage law firms and sub-companies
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
import { PageHeader } from "@/components/common/PageHeader"
import { LawFirmTable } from "@/components/admin/LawFirmTable"
import { SuperAdminLawFirmTable } from "@/components/superadmin/SuperAdminLawFirmTable"
import { LawFirmForm } from "@/components/admin/LawFirmForm"
import { isAdmin, isSuperAdmin } from "@/lib/rbac"
import { Plus, Building2 } from "lucide-react"
import { toast } from "sonner"

interface LawFirm {
  id: number
  name: string
  shortName: string
  parentFirm: {
    id: number
    name: string
    shortName: string
  } | null
  branches: {
    id: number
    name: string
    code: string
  }[]
  branchCount: number
  isActive: boolean
}

interface SuperAdminLawFirm {
  id: number
  name: string
  shortName: string
  companyId: number
  companyName: string
  parentFirm: {
    id: number
    name: string
    shortName: string
  } | null
  branchCount: number
  subsidiaryCount: number
  hasSubsidiaries: boolean
  isActive: boolean
}

export default function LawFirmsPage() {
  const { data: session, status } = useSession()
  const [lawFirms, setLawFirms] = useState<LawFirm[]>([])
  const [superAdminLawFirms, setSuperAdminLawFirms] = useState<SuperAdminLawFirm[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingLawFirm, setEditingLawFirm] = useState<LawFirm | null>(null)

  const userIsSuperAdmin = isSuperAdmin(session)

  // RBAC: Only Admin and SuperAdmin can access this page
  useEffect(() => {
    if (status === "loading") return

    if (!session || (!isAdmin(session) && !userIsSuperAdmin)) {
      redirect("/dashboard")
    }
  }, [session, status, userIsSuperAdmin])

  const fetchLawFirms = async () => {
    try {
      setLoading(true)
      // Use different API based on role
      const apiUrl = userIsSuperAdmin ? '/api/superadmin/law-firms' : '/api/admin/law-firms'
      const res = await fetch(apiUrl)
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch law firms')
      }

      if (userIsSuperAdmin) {
        setSuperAdminLawFirms(data.data)
      } else {
        setLawFirms(data.data)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch law firms')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session) {
      fetchLawFirms()
    }
  }, [session])

  const handleCreate = () => {
    setEditingLawFirm(null)
    setDialogOpen(true)
  }

  const handleEdit = (lawFirm: LawFirm) => {
    setEditingLawFirm(lawFirm)
    setDialogOpen(true)
  }

  const handleSuccess = () => {
    setDialogOpen(false)
    setEditingLawFirm(null)
    fetchLawFirms()
  }

  const handleCancel = () => {
    setDialogOpen(false)
    setEditingLawFirm(null)
  }

  if (status === "loading" || loading) {
    return (
      <div className="p-8">
        <PageHeader
          title="Law Firms Management"
          description="Manage law firms and sub-companies"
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
        title="Law Firms Management"
        description={userIsSuperAdmin
          ? "View all law firms across all companies"
          : "Manage law firms and sub-companies"
        }
      />

      <div className="flex justify-between items-center mt-6 mb-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {userIsSuperAdmin
              ? `${superAdminLawFirms.length} ${superAdminLawFirms.length === 1 ? 'law firm' : 'law firms'}`
              : `${lawFirms.length} ${lawFirms.length === 1 ? 'law firm' : 'law firms'}`
            }
          </span>
        </div>
        {/* Hide Create button for SuperAdmin */}
        {!userIsSuperAdmin && (
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Create Law Firm
          </Button>
        )}
      </div>

      <Card>
        {userIsSuperAdmin ? (
          <SuperAdminLawFirmTable lawFirms={superAdminLawFirms} onRefresh={fetchLawFirms} />
        ) : (
          <LawFirmTable
            lawFirms={lawFirms}
            onEdit={handleEdit}
            onDelete={(id) => {
              // Delete is handled in the table component
            }}
            onRefresh={fetchLawFirms}
          />
        )}
      </Card>

      {/* Hide dialog for SuperAdmin */}
      {!userIsSuperAdmin && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingLawFirm ? 'Edit Law Firm' : 'Create New Law Firm'}
              </DialogTitle>
            </DialogHeader>
            <LawFirmForm
              lawFirm={editingLawFirm}
              lawFirms={lawFirms.map(f => ({
                id: f.id,
                name: f.name,
                shortName: f.shortName,
              }))}
              onSuccess={handleSuccess}
              onCancel={handleCancel}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
