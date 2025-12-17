"use client"

/**
 * SuperAdmin Branch Table Component
 * Displays branches with block/unblock toggle only (no edit/delete)
 */

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Ban, CheckCircle, MapPin } from "lucide-react"
import { toast } from "sonner"

interface Branch {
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

interface SuperAdminBranchTableProps {
  branches: Branch[]
  onRefresh: () => void
}

export function SuperAdminBranchTable({ branches, onRefresh }: SuperAdminBranchTableProps) {
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const handleToggleStatus = async (branch: Branch) => {
    setTogglingId(branch.id)
    try {
      const res = await fetch(`/api/admin/branches/${branch.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isActive: !branch.isActive,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update branch status')
      }

      toast.success(`Branch ${!branch.isActive ? 'activated' : 'deactivated'} successfully`)
      onRefresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update branch status')
    } finally {
      setTogglingId(null)
    }
  }

  if (branches.length === 0) {
    return (
      <div className="text-center py-12">
        <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No branches found</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-4 font-semibold">Branch Name</th>
            <th className="text-left p-4 font-semibold">Code</th>
            <th className="text-left p-4 font-semibold">Law Firm</th>
            <th className="text-left p-4 font-semibold">Status</th>
            <th className="text-right p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {branches.map((branch) => (
            <tr key={branch.id} className="border-b hover:bg-muted/50">
              <td className="p-4">
                <div className="font-medium">{branch.name}</div>
              </td>
              <td className="p-4">
                <Badge variant="outline">{branch.code}</Badge>
              </td>
              <td className="p-4">
                <div className="text-sm">
                  <div className="font-medium">{branch.lawFirm.name}</div>
                  <div className="text-muted-foreground">
                    ({branch.lawFirm.shortName})
                  </div>
                </div>
              </td>
              <td className="p-4">
                {branch.isActive ? (
                  <Badge variant="default" className="bg-green-500">Active</Badge>
                ) : (
                  <Badge variant="destructive">Inactive</Badge>
                )}
              </td>
              <td className="p-4 text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-orange-500 hover:text-orange-600"
                  onClick={() => handleToggleStatus(branch)}
                  disabled={togglingId === branch.id}
                  title={branch.isActive ? "Deactivate branch" : "Activate branch"}
                >
                  {branch.isActive ? (
                    <Ban className="h-4 w-4" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
