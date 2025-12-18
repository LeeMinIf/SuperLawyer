"use client"

/**
 * Reusable Client Table Component
 * Displays clients with actions (View, Edit, Delete)
 * Follows DRY principles from FileTable component
 */

import { useState } from "react"
import Link from "next/link"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react"
import { DeleteClientDialog } from "./DeleteClientDialog"

interface ClientData {
  id: number
  name: string
  nric?: string
  phone?: string
  address?: string
  email?: string
  _count?: {
    files: number
  }
}

interface ClientTableProps {
  clients: ClientData[]
  onDelete?: (id: number) => void
  userRole?: string
}

export function ClientTable({ clients, onDelete, userRole }: ClientTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [clientToDelete, setClientToDelete] = useState<{ id: number; name: string } | null>(null)

  const handleDeleteClick = (client: ClientData) => {
    setClientToDelete({ id: client.id, name: client.name })
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (clientToDelete && onDelete) {
      onDelete(clientToDelete.id)
    }
    setDeleteDialogOpen(false)
    setClientToDelete(null)
  }

  if (clients.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No clients found</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-4 font-semibold">Client Name</th>
            <th className="text-left p-4 font-semibold">NRIC</th>
            <th className="text-left p-4 font-semibold">Phone</th>
            <th className="text-left p-4 font-semibold">Email</th>
            <th className="text-right p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id} className="border-b hover:bg-muted/50">
              <td className="p-4">
                <Link
                  href={`/dashboard/clients/${client.id}`}
                  className="font-medium hover:underline"
                >
                  {client.name}
                </Link>
              </td>
              <td className="p-4 text-sm text-muted-foreground">
                {client.nric || "N/A"}
              </td>
              <td className="p-4 text-sm text-muted-foreground">
                {client.phone || "N/A"}
              </td>
              <td className="p-4 text-sm text-muted-foreground">
                {client.email || "N/A"}
              </td>
              <td className="p-4 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link
                        href={`/dashboard/clients/${client.id}`}
                        className="flex items-center cursor-pointer"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </DropdownMenuItem>
                    {userRole !== 'User' && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/dashboard/clients/${client.id}/edit`}
                            className="flex items-center cursor-pointer"
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        {onDelete && (
                          <DropdownMenuItem
                            onClick={() => handleDeleteClick(client)}
                            className="text-red-600 cursor-pointer"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Delete Confirmation Dialog */}
      <DeleteClientDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        clientName={clientToDelete?.name}
      />
    </div>
  )
}
