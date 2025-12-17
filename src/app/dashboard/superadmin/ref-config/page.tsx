"use client"

/**
 * Reference Number Configuration Page
 * SuperAdmin page to manage reference number generation settings across all companies
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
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
import { SuperAdminRefConfigTable } from "@/components/superadmin/SuperAdminRefConfigTable"
import { SuperAdminRefConfigForm } from "@/components/superadmin/SuperAdminRefConfigForm"
import { isSuperAdmin } from "@/lib/rbac"
import { Settings, Filter, Building2 } from "lucide-react"
import { toast } from "sonner"

interface RefConfig {
  id: number
  fileType: string
  prefix: string
  currentYear: number
  currentSequence: number
  companyId: number
  companyName: string
}

interface Company {
  id: number
  name: string
}

export default function RefConfigPage() {
  const { data: session, status } = useSession()
  const [configs, setConfigs] = useState<RefConfig[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [selectedCompany, setSelectedCompany] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingConfig, setEditingConfig] = useState<RefConfig | null>(null)

  // RBAC: Only SuperAdmin can access this page
  useEffect(() => {
    if (status === "loading") return

    if (!session || !isSuperAdmin(session)) {
      redirect("/dashboard")
    }
  }, [session, status])

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/superadmin/companies')
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch companies')
      }

      setCompanies(data.data.map((c: any) => ({
        id: c.id,
        name: c.name,
      })))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch companies')
    }
  }

  const fetchConfigs = async (companyId?: string) => {
    try {
      setLoading(true)
      const url = companyId && companyId !== "all"
        ? `/api/superadmin/ref-config?companyId=${companyId}`
        : '/api/superadmin/ref-config'

      const res = await fetch(url)
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch configurations')
      }

      setConfigs(data.data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch configurations')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session) {
      fetchCompanies()
      fetchConfigs()
    }
  }, [session])

  const handleCompanyFilter = (value: string) => {
    setSelectedCompany(value)
    fetchConfigs(value)
  }

  const handleEdit = (config: RefConfig) => {
    setEditingConfig(config)
    setDialogOpen(true)
  }

  const handleSuccess = () => {
    setDialogOpen(false)
    setEditingConfig(null)
    fetchConfigs(selectedCompany)
  }

  const handleCancel = () => {
    setDialogOpen(false)
    setEditingConfig(null)
  }

  if (status === "loading" || loading) {
    return (
      <div className="p-8">
        <PageHeader
          title="Reference Number Configuration"
          description="Manage reference number generation settings"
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
        title="Reference Number Configuration"
        description="Manage reference number generation settings across all companies"
      />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-6 mb-4">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {configs.length} configuration{configs.length === 1 ? '' : 's'} found
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={selectedCompany} onValueChange={handleCompanyFilter}>
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Filter by company" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  All Companies
                </div>
              </SelectItem>
              {companies.map((company) => (
                <SelectItem key={company.id} value={company.id.toString()}>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    {company.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <SuperAdminRefConfigTable
          configs={configs}
          onEdit={handleEdit}
          onRefresh={() => fetchConfigs(selectedCompany)}
        />
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Edit Reference Number Configuration
            </DialogTitle>
          </DialogHeader>
          {editingConfig && (
            <SuperAdminRefConfigForm
              config={editingConfig}
              onSuccess={handleSuccess}
              onCancel={handleCancel}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
