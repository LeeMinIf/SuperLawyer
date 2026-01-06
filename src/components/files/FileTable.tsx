"use client"

/**
 * FileTable Component
 * Reusable table for displaying files with sorting, filtering
 * Uses shadcn/ui Table component
 */

import Link from "next/link"
import { File, Eye, Edit, Trash2, MoreHorizontal } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"

interface FileData {
  id: number
  refNumber: string
  fileType: string
  pic?: string
  dof?: Date | string
  fileStatus?: string
  client: {
    name: string
  }
  fileStages?: Array<{
    stage: {
      stageName: string
      stageCode: string
    }
    status?: string
    date?: Date | string
  }>
}

interface FileTableProps {
  files: FileData[]
  onDelete?: (id: number) => void
}

// Helper function to get file type badge color
function getFileTypeBadgeColor(fileType: string) {
  const colors: Record<string, string> = {
    SPA: "bg-blue-500",
    LOAN: "bg-green-500",
    POT: "bg-purple-500",
    POC: "bg-pink-500",
    Litigation: "bg-red-500",
    Developer: "bg-orange-500",
  }
  return colors[fileType] || "bg-gray-500"
}

// Helper function to get status badge color
function getStatusBadgeColor(status?: string) {
  const colors: Record<string, string> = {
    Active: "bg-green-500",
    "In Progress": "bg-yellow-500",
    Completed: "bg-green-500",
    Pending: "bg-yellow-500",
    Cancelled: "bg-red-500",
    "On Hold": "bg-orange-500",
  }
  return colors[status || ""] || "bg-gray-500"
}

// Helper function to format date
function formatDate(date?: Date | string) {
  if (!date) return "-"
  const d = new Date(date)
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

// Helper function to get current stage from file
function getCurrentStage(file: FileData): string {
  // If file has stages, get the most recent one
  if (file.fileStages && file.fileStages.length > 0) {
    const latestStage = file.fileStages[0] // Already ordered by createdAt DESC
    return latestStage.stage.stageName
  }

  // Fallback to fileStatus if no stages
  return file.fileStatus || "Active"
}

// Helper function to get stage status color
function getStageStatusColor(file: FileData): string {
  if (file.fileStages && file.fileStages.length > 0) {
    const latestStage = file.fileStages[0]
    const status = latestStage.status

    if (status === "Completed") return "bg-green-500"
    if (status === "Cancelled") return "bg-red-500"
    if (status === "In Progress") return "bg-yellow-500"
    if (status === "Overdue") return "bg-red-500"
    if (status === "Pending") return "bg-yellow-500"
    return "bg-yellow-500" // Default for "In Progress"
  }

  // Fallback to fileStatus color
  return getStatusBadgeColor(file.fileStatus)
}

export function FileTable({ files, onDelete }: FileTableProps) {
  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <File className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">No files found</h3>
        <p className="text-sm text-muted-foreground">
          Create your first file to get started
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ref Number</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>PIC</TableHead>
            <TableHead>Date Opened</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {files.map((file) => (
            <TableRow key={file.id}>
              <TableCell className="font-medium">
                <Link
                  href={`/dashboard/files/${file.id}`}
                  className="hover:underline"
                >
                  {file.refNumber}
                </Link>
              </TableCell>
              <TableCell>{file.client.name}</TableCell>
              <TableCell>
                <Badge
                  className={`${getFileTypeBadgeColor(file.fileType)} text-white`}
                >
                  {file.fileType}
                </Badge>
              </TableCell>
              <TableCell>{file.pic || "-"}</TableCell>
              <TableCell>{formatDate(file.dof)}</TableCell>
              <TableCell>
                <Badge
                  className={`${getStageStatusColor(file)} text-white text-xs`}
                >
                  {getCurrentStage(file)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="cursor-pointer">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link
                        href={`/dashboard/files/${file.id}`}
                        className="flex items-center cursor-pointer"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href={`/dashboard/files/${file.id}/edit`}
                        className="flex items-center cursor-pointer"
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                    {onDelete && (
                      <DropdownMenuItem
                        onClick={() => onDelete(file.id)}
                        className="text-red-600 cursor-pointer"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
