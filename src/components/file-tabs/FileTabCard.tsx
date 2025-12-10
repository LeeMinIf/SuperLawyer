"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  Edit,
  Trash2,
  Download,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  File,
} from "lucide-react"

interface FileTab {
  id: number
  fileId: number
  tabName: string
  tabType: string | null
  description: string | null
  fileName: string | null
  fileUrl: string | null
  fileSize: number | null
  mimeType: string | null
  status: string | null
  isRequired: boolean
  receivedDate: string | null
  verifiedDate: string | null
  verifiedBy: number | null
  pageCount: number | null
  notes: string | null
  tags: string | null
  displayOrder: number
  createdAt: string
  updatedAt: string
}

interface FileTabCardProps {
  tab: FileTab
  onEdit: (tab: FileTab) => void
  onDelete: (tabId: number) => void
  canDelete: boolean
}

export default function FileTabCard({ tab, onEdit, onDelete, canDelete }: FileTabCardProps) {
  // Get status color and icon
  const getStatusInfo = (status: string | null) => {
    switch (status) {
      case "Pending":
        return {
          color: "bg-yellow-100 text-yellow-800 border-yellow-200",
          icon: <Clock className="h-4 w-4" />,
        }
      case "Received":
        return {
          color: "bg-blue-100 text-blue-800 border-blue-200",
          icon: <FileText className="h-4 w-4" />,
        }
      case "Verified":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          icon: <CheckCircle className="h-4 w-4" />,
        }
      case "Missing":
        return {
          color: "bg-red-100 text-red-800 border-red-200",
          icon: <AlertCircle className="h-4 w-4" />,
        }
      case "N/A":
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: <XCircle className="h-4 w-4" />,
        }
      default:
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: <File className="h-4 w-4" />,
        }
    }
  }

  const statusInfo = getStatusInfo(tab.status)

  // Format file size
  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "N/A"
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  // Parse tags
  const tags = tab.tags ? JSON.parse(tab.tags) : []

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{tab.tabName}</h3>
          {tab.tabType && (
            <p className="text-sm text-muted-foreground">{tab.tabType}</p>
          )}
        </div>
        <Badge className={`${statusInfo.color} flex items-center gap-1`}>
          {statusInfo.icon}
          {tab.status || "N/A"}
        </Badge>
      </div>

      {/* Description */}
      {tab.description && (
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {tab.description}
        </p>
      )}

      {/* File Info */}
      {tab.fileName && (
        <div className="space-y-1 mb-3">
          <div className="flex items-center text-sm">
            <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
            <span className="truncate">{tab.fileName}</span>
          </div>
          {tab.fileSize && (
            <div className="text-xs text-muted-foreground ml-6">
              {formatFileSize(tab.fileSize)}
              {tab.pageCount && ` • ${tab.pageCount} pages`}
            </div>
          )}
        </div>
      )}

      {/* Required Badge */}
      {tab.isRequired && (
        <Badge variant="outline" className="mb-3">
          Required
        </Badge>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {tags.slice(0, 3).map((tag: string, index: number) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{tags.length - 3} more
            </Badge>
          )}
        </div>
      )}

      {/* Notes */}
      {tab.notes && (
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
          Note: {tab.notes}
        </p>
      )}

      {/* Dates */}
      <div className="text-xs text-muted-foreground mb-3 space-y-1">
        {tab.receivedDate && (
          <div>
            Received: {new Date(tab.receivedDate).toLocaleDateString()}
          </div>
        )}
        {tab.verifiedDate && (
          <div>
            Verified: {new Date(tab.verifiedDate).toLocaleDateString()}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-3 border-t">
        {tab.fileUrl && (
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => window.open(tab.fileUrl!, "_blank")}
          >
            <Download className="h-4 w-4 mr-1" />
            Download
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={() => onEdit(tab)}
        >
          <Edit className="h-4 w-4 mr-1" />
          Edit
        </Button>
        {canDelete && (
          <Button
            size="sm"
            variant="outline"
            className="text-red-600 hover:bg-red-50"
            onClick={() => onDelete(tab.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </Card>
  )
}
