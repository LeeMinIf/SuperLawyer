"use client"

/**
 * Law Firm Table Component
 * Displays law firms with parent-child hierarchy and actions
 */

import { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Edit, Trash2, Building2 } from "lucide-react"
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

interface LawFirmTableProps {
  lawFirms: LawFirm[]
  onEdit: (lawFirm: LawFirm) => void
  onDelete: (id: number) => void
  onRefresh: () => void
}

export function LawFirmTable({ lawFirms, onEdit, onDelete, onRefresh }: LawFirmTableProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return
    }

    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/law-firms/${id}`, {
        method: 'DELETE',
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete law firm')
      }

      toast.success('Law firm deleted successfully')
      onRefresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete law firm')
    } finally {
      setDeletingId(null)
    }
  }

  if (lawFirms.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No law firms found</p>
        <p className="text-sm text-muted-foreground mt-2">
          Create your first law firm to get started
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-4 font-semibold">Law Firm Name</th>
            <th className="text-left p-4 font-semibold">Short Name</th>
            <th className="text-left p-4 font-semibold">Parent Firm</th>
            <th className="text-left p-4 font-semibold">Branches</th>
            <th className="text-left p-4 font-semibold">Status</th>
            <th className="text-right p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {lawFirms.map((firm) => (
            <tr key={firm.id} className="border-b hover:bg-muted/50">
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
              <td className="p-4 text-sm text-muted-foreground">
                {firm.parentFirm ? (
                  <Badge variant="secondary">{firm.parentFirm.shortName}</Badge>
                ) : (
                  <span className="text-muted-foreground">Main Company</span>
                )}
              </td>
              <td className="p-4 text-sm text-muted-foreground">
                {firm.branchCount} {firm.branchCount === 1 ? 'branch' : 'branches'}
              </td>
              <td className="p-4">
                {firm.isActive ? (
                  <Badge variant="default" className="bg-green-500">Active</Badge>
                ) : (
                  <Badge variant="destructive">Inactive</Badge>
                )}
              </td>
              <td className="p-4 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" disabled={deletingId === firm.id}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => onEdit(firm)}
                      className="cursor-pointer"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(firm.id, firm.name)}
                      className="cursor-pointer text-red-600"
                      disabled={deletingId === firm.id}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {deletingId === firm.id ? 'Deleting...' : 'Delete'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
