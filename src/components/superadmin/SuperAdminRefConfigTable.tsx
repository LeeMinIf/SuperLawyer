"use client"

/**
 * SuperAdmin Reference Number Config Table Component
 * Displays ref number configs across all companies with company column
 */

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, RotateCcw, Building2 } from "lucide-react"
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

interface SuperAdminRefConfigTableProps {
  configs: RefConfig[]
  onEdit: (config: RefConfig) => void
  onRefresh: () => void
}

export function SuperAdminRefConfigTable({ configs, onEdit, onRefresh }: SuperAdminRefConfigTableProps) {
  const handleResetCounter = async (id: number, fileType: string, companyName: string) => {
    if (!confirm(`Are you sure you want to reset the counter for ${fileType} (${companyName})? This will reset the sequence to 1.`)) {
      return
    }

    try {
      const res = await fetch(`/api/superadmin/ref-config/${id}`, {
        method: 'POST',
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset counter')
      }

      toast.success('Counter reset successfully')
      onRefresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to reset counter')
    }
  }

  const getFormatTemplate = (config: RefConfig) => {
    return `${config.prefix}-${config.currentYear}-{SEQ}`
  }

  if (configs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No configurations found</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-4 font-semibold">Company</th>
            <th className="text-left p-4 font-semibold">File Type</th>
            <th className="text-left p-4 font-semibold">Prefix</th>
            <th className="text-center p-4 font-semibold">Current Year</th>
            <th className="text-center p-4 font-semibold">Next Sequence</th>
            <th className="text-left p-4 font-semibold">Format Preview</th>
            <th className="text-right p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {configs.map((config) => (
            <tr key={config.id} className="border-b hover:bg-muted/50">
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{config.companyName}</span>
                </div>
              </td>
              <td className="p-4">
                <Badge variant="default">{config.fileType}</Badge>
              </td>
              <td className="p-4">
                <code className="text-xs bg-muted px-2 py-1 rounded">
                  {config.prefix}
                </code>
              </td>
              <td className="p-4 text-center">
                <Badge variant="outline">{config.currentYear}</Badge>
              </td>
              <td className="p-4 text-center">
                <Badge variant="secondary">{config.currentSequence}</Badge>
              </td>
              <td className="p-4">
                <code className="text-xs text-muted-foreground">
                  {getFormatTemplate(config)}
                </code>
              </td>
              <td className="p-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleResetCounter(config.id, config.fileType, config.companyName)}
                    title="Reset sequence to 1"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(config)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="p-4 bg-muted/30 text-sm text-muted-foreground">
        <div className="font-semibold mb-2">Reference Number Format:</div>
        <p className="mb-2">Files are automatically numbered as: <code className="bg-muted px-2 py-1 rounded">{"{PREFIX}"}-{"{YEAR}"}-{"{SEQUENCE}"}</code></p>
        <ul className="space-y-1 ml-4">
          <li><strong>Prefix:</strong> File type identifier (SPA, LOAN, POT, etc.)</li>
          <li><strong>Year:</strong> Current year (2024, 2025, etc.)</li>
          <li><strong>Sequence:</strong> Auto-incrementing number (1, 2, 3, ...)</li>
        </ul>
        <p className="mt-2 text-xs">Example: <code className="bg-muted px-2 py-1 rounded">SPA-2024-001</code>, <code className="bg-muted px-2 py-1 rounded">LOAN-2024-002</code></p>
      </div>
    </div>
  )
}
