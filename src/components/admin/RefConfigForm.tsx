"use client"

/**
 * Reference Number Config Form Component
 * Edit ref number configuration (format template, reset period)
 */

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface RefConfig {
  id: number
  fileType: string
  formatTemplate: string
  autoGenerate: boolean
  nextNumber: number
  resetPeriod: 'YEARLY' | 'MONTHLY' | 'NEVER'
}

interface RefConfigFormProps {
  config: RefConfig
  onSuccess: () => void
  onCancel: () => void
}

export function RefConfigForm({ config, onSuccess, onCancel }: RefConfigFormProps) {
  const [formData, setFormData] = useState({
    formatTemplate: config.formatTemplate,
    autoGenerate: config.autoGenerate,
    resetPeriod: config.resetPeriod,
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.formatTemplate.trim()) {
      toast.error("Format template is required")
      return
    }

    if (!formData.formatTemplate.includes('{NUM')) {
      toast.error("Format template must include {NUM} placeholder")
      return
    }

    setLoading(true)

    try {
      const res = await fetch(`/api/admin/ref-config/${config.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update configuration')
      }

      toast.success('Configuration updated successfully')
      onSuccess()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-muted/50 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">File Type:</span>
          <Badge variant="default">{config.fileType}</Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Current Next Number:</span>
          <Badge variant="outline">{config.nextNumber}</Badge>
        </div>
      </div>

      <div>
        <Label htmlFor="formatTemplate">Format Template *</Label>
        <Input
          id="formatTemplate"
          value={formData.formatTemplate}
          onChange={(e) => setFormData({ ...formData, formatTemplate: e.target.value })}
          placeholder="{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/{AUTO}"
          required
          disabled={loading}
          className="font-mono text-sm"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Must include {"{"}{"}"}NUM{"{"}{"}"} placeholder
        </p>
      </div>

      <div>
        <Label htmlFor="resetPeriod">Reset Period</Label>
        <Select
          value={formData.resetPeriod}
          onValueChange={(value) =>
            setFormData({
              ...formData,
              resetPeriod: value as 'YEARLY' | 'MONTHLY' | 'NEVER',
            })
          }
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="YEARLY">Yearly (Reset every new year)</SelectItem>
            <SelectItem value="MONTHLY">Monthly (Reset every month)</SelectItem>
            <SelectItem value="NEVER">Never (Continuous increment)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground mt-1">
          When to reset the counter back to 1
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="autoGenerate"
          checked={formData.autoGenerate}
          onCheckedChange={(checked) =>
            setFormData({ ...formData, autoGenerate: checked })
          }
          disabled={loading}
        />
        <Label htmlFor="autoGenerate">Enable Auto-Generation</Label>
      </div>

      <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg text-sm">
        <div className="font-semibold mb-2">Available Placeholders:</div>
        <ul className="space-y-1 text-muted-foreground">
          <li><code className="bg-white dark:bg-gray-800 px-1 rounded">{"{PREFIX}"}</code> - Law firm short name</li>
          <li><code className="bg-white dark:bg-gray-800 px-1 rounded">{"{TYPE}"}</code> - File type (SPA, LOAN, etc.)</li>
          <li><code className="bg-white dark:bg-gray-800 px-1 rounded">{"{NUM:03}"}</code> - Padded number (001, 002)</li>
          <li><code className="bg-white dark:bg-gray-800 px-1 rounded">{"{MONTH}"}</code> - Month (01-12)</li>
          <li><code className="bg-white dark:bg-gray-800 px-1 rounded">{"{YEAR:2}"}</code> - 2-digit year (24, 25)</li>
          <li><code className="bg-white dark:bg-gray-800 px-1 rounded">{"{AUTO}"}</code> - Literal "AUTO"</li>
        </ul>
        <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
          <div className="font-semibold mb-1">Example:</div>
          <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded block">
            {"{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/{AUTO}"}
          </code>
          <div className="mt-1 text-xs">Result: AHS/SPA/001/12-24/AUTO</div>
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Update Configuration"}
        </Button>
      </div>
    </form>
  )
}
