"use client"

/**
 * Reference Number Config Table Component
 * Displays ref number configs with toggle and edit actions
 */

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Edit, RotateCcw } from "lucide-react"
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

interface RefConfigTableProps {
  configs: RefConfig[]
  onEdit: (config: RefConfig) => void
  onRefresh: () => void
}

export function RefConfigTable({ configs, onEdit, onRefresh }: RefConfigTableProps) {
  const handleToggleAutoGenerate = async (id: number, currentValue: boolean) => {
    try {
      const res = await fetch(`/api/admin/ref-config/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoGenerate: !currentValue }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update config')
      }

      toast.success(`Auto-generation ${!currentValue ? 'enabled' : 'disabled'}`)
      onRefresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update config')
    }
  }

  const handleResetCounter = async (id: number, fileType: string) => {
    if (!confirm(`Are you sure you want to reset the counter for ${fileType}? This will set the next number to 1.`)) {
      return
    }

    try {
      const res = await fetch(`/api/admin/ref-config/${id}`, {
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

  const getResetPeriodBadge = (period: string) => {
    const colors = {
      YEARLY: 'bg-blue-500',
      MONTHLY: 'bg-purple-500',
      NEVER: 'bg-gray-500',
    }
    return <Badge className={colors[period as keyof typeof colors] || 'bg-gray-500'}>{period}</Badge>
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
            <th className="text-left p-4 font-semibold">File Type</th>
            <th className="text-left p-4 font-semibold">Format Template</th>
            <th className="text-center p-4 font-semibold">Auto Generate</th>
            <th className="text-center p-4 font-semibold">Next Number</th>
            <th className="text-center p-4 font-semibold">Reset Period</th>
            <th className="text-right p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {configs.map((config) => (
            <tr key={config.id} className="border-b hover:bg-muted/50">
              <td className="p-4">
                <Badge variant="default">{config.fileType}</Badge>
              </td>
              <td className="p-4">
                <code className="text-xs bg-muted px-2 py-1 rounded">
                  {config.formatTemplate}
                </code>
              </td>
              <td className="p-4 text-center">
                <Switch
                  checked={config.autoGenerate}
                  onCheckedChange={() => handleToggleAutoGenerate(config.id, config.autoGenerate)}
                />
              </td>
              <td className="p-4 text-center">
                <Badge variant="outline">{config.nextNumber}</Badge>
              </td>
              <td className="p-4 text-center">
                {getResetPeriodBadge(config.resetPeriod)}
              </td>
              <td className="p-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleResetCounter(config.id, config.fileType)}
                    title="Reset counter to 1"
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
        <div className="font-semibold mb-2">Format Template Placeholders:</div>
        <ul className="space-y-1 ml-4">
          <li><code>{"{PREFIX}"}</code> - Law firm short name (AHS, SANCO)</li>
          <li><code>{"{TYPE}"}</code> - File type (SPA, LOAN, etc.)</li>
          <li><code>{"{NUM:03}"}</code> - Sequential number with padding (001, 002)</li>
          <li><code>{"{MONTH}"}</code> - Current month (01-12)</li>
          <li><code>{"{YEAR:2}"}</code> - Year (last 2 digits: 24, 25)</li>
          <li><code>{"{AUTO}"}</code> - Literal "AUTO"</li>
        </ul>
      </div>
    </div>
  )
}
