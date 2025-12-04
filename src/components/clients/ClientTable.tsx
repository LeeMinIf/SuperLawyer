"use client"

/**
 * Reusable Client Table Component
 * Displays clients with actions (View, Edit, Delete)
 * Follows DRY principles from FileTable component
 */

import Link from "next/link"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react"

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
}

export function ClientTable({ clients, onDelete }: ClientTableProps) {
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
            <th className="text-left p-4 font-semibold">Files</th>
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
              <td className="p-4 text-sm">
                {client._count?.files !== undefined ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {client._count.files} {client._count.files === 1 ? "file" : "files"}
                  </span>
                ) : (
                  "N/A"
                )}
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
                        onClick={() => onDelete(client.id)}
                        className="text-red-600 cursor-pointer"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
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
