"use client"

/**
 * Reference Number Configuration Page
 * Admin-only page to manage reference number generation settings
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
import { PageHeader } from "@/components/common/PageHeader"
import { RefConfigTable } from "@/components/admin/RefConfigTable"
import { RefConfigForm } from "@/components/admin/RefConfigForm"
import { isAdmin, isSuperAdmin } from "@/lib/rbac"
import { Settings } from "lucide-react"
import { toast } from "sonner"

interface RefConfig {
  id: number
  fileType: string
  formatTemplate: string
  autoGenerate: boolean
  nextNumber: number
  resetPeriod: 'YEARLY' | 'MONTHLY' | 'NEVER'
  lastResetDate: string | null
}

export default function RefConfigPage() {
  const { data: session, status } = useSession()
  const [configs, setConfigs] = useState<RefConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingConfig, setEditingConfig] = useState<RefConfig | null>(null)

  // RBAC: Only Admin and SuperAdmin can access this page
  useEffect(() => {
    if (status === "loading") return

    if (!session || (!isAdmin(session) && !isSuperAdmin(session))) {
      redirect("/dashboard")
    }
  }, [session, status])

  const fetchConfigs = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/ref-config')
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
      fetchConfigs()
    }
  }, [session])

  const handleEdit = (config: RefConfig) => {
    setEditingConfig(config)
    setDialogOpen(true)
  }

  const handleSuccess = () => {
    setDialogOpen(false)
    setEditingConfig(null)
    fetchConfigs()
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
        description="Manage reference number generation settings for each file type"
      />

      <div className="flex items-center gap-2 mt-6 mb-4">
        <Settings className="h-5 w-5 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          {configs.length} file {configs.length === 1 ? 'type' : 'types'} configured
        </span>
      </div>

      <Card>
        <RefConfigTable
          configs={configs}
          onEdit={handleEdit}
          onRefresh={fetchConfigs}
        />
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Edit Reference Number Configuration
            </DialogTitle>
          </DialogHeader>
          {editingConfig && (
            <RefConfigForm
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
