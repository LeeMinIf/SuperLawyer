"use client"

/**
 * SuperAdmin Law Firm Table Component
 * Displays ALL law firms across ALL companies with parent-child hierarchy
 */

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, Ban, CheckCircle } from "lucide-react"
import { toast } from "sonner"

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

interface SuperAdminLawFirmTableProps {
  lawFirms: SuperAdminLawFirm[]
  onRefresh: () => void
}

export function SuperAdminLawFirmTable({ lawFirms, onRefresh }: SuperAdminLawFirmTableProps) {
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const handleToggleStatus = async (lawFirm: SuperAdminLawFirm) => {
    setTogglingId(lawFirm.id)
    try {
      const res = await fetch(`/api/superadmin/law-firms/${lawFirm.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isActive: !lawFirm.isActive,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update law firm status')
      }

      toast.success(`Law firm ${!lawFirm.isActive ? 'activated' : 'deactivated'} successfully`)
      onRefresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update law firm status')
    } finally {
      setTogglingId(null)
    }
  }
  if (lawFirms.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No law firms found</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-4 font-semibold">Company</th>
            <th className="text-left p-4 font-semibold">Law Firm Name</th>
            <th className="text-left p-4 font-semibold">Short Name</th>
            <th className="text-left p-4 font-semibold">Parent Firm</th>
            <th className="text-center p-4 font-semibold">Subsidiaries</th>
            <th className="text-center p-4 font-semibold">Branches</th>
            <th className="text-left p-4 font-semibold">Status</th>
            <th className="text-right p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {lawFirms.map((firm) => (
            <tr key={firm.id} className="border-b hover:bg-muted/50">
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{firm.companyName}</span>
                </div>
              </td>
              <td className="p-4">
                <div className="font-medium">{firm.name}</div>
                {firm.parentFirm && (
                  <div className="text-xs text-muted-foreground ml-4 mt-1">
                    ↳ Sub-company of {firm.parentFirm.name}
                  </div>
                )}
              </td>
              <td className="p-4">
                <Badge variant="outline">{firm.shortName}</Badge>
              </td>
              <td className="p-4 text-sm">
                {firm.parentFirm ? (
                  <Badge variant="secondary">{firm.parentFirm.shortName}</Badge>
                ) : (
                  <span className="text-muted-foreground">Main Company</span>
                )}
              </td>
              <td className="p-4 text-center">
                {firm.hasSubsidiaries ? (
                  <Badge variant="default" className="bg-purple-500">
                    {firm.subsidiaryCount}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground text-sm">—</span>
                )}
              </td>
              <td className="p-4 text-center">
                {firm.branchCount > 0 ? (
                  <Badge variant="secondary">{firm.branchCount}</Badge>
                ) : (
                  <span className="text-muted-foreground text-sm">—</span>
                )}
              </td>
              <td className="p-4">
                {firm.isActive ? (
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
                  onClick={() => handleToggleStatus(firm)}
                  disabled={togglingId === firm.id}
                  title={firm.isActive ? "Deactivate law firm" : "Activate law firm"}
                >
                  {firm.isActive ? (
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

      <div className="p-4 bg-muted/30 text-sm text-muted-foreground">
        <div className="font-semibold mb-2">Legend:</div>
        <ul className="space-y-1 ml-4">
          <li><strong>Parent Firm:</strong> The main company this firm belongs to (if any)</li>
          <li><strong>Subsidiaries:</strong> Number of sub-companies under this firm</li>
          <li><strong>Branches:</strong> Number of physical branches for this firm</li>
        </ul>
      </div>
    </div>
  )
}
