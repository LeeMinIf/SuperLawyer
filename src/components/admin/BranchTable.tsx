"use client"

/**
 * Branch Table Component
 * Displays branches with law firm info and actions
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
import { MoreHorizontal, Edit, Trash2, MapPin } from "lucide-react"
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

interface BranchTableProps {
  branches: Branch[]
  onEdit: (branch: Branch) => void
  onRefresh: () => void
}

export function BranchTable({ branches, onEdit, onRefresh }: BranchTableProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return
    }

    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/branches/${id}`, {
        method: 'DELETE',
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete branch')
      }

      toast.success('Branch deleted successfully')
      onRefresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete branch')
    } finally {
      setDeletingId(null)
    }
  }

  if (branches.length === 0) {
    return (
      <div className="text-center py-12">
        <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No branches found</p>
        <p className="text-sm text-muted-foreground mt-2">
          Create your first branch to get started
        </p>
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
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" disabled={deletingId === branch.id}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => onEdit(branch)}
                      className="cursor-pointer"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(branch.id, branch.name)}
                      className="cursor-pointer text-red-600"
                      disabled={deletingId === branch.id}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {deletingId === branch.id ? 'Deleting...' : 'Delete'}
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
