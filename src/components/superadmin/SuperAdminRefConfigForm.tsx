"use client"

/**
 * SuperAdmin Reference Number Config Form Component
 * Edit ref number configuration for any company (SuperAdmin only)
 */

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Building2 } from "lucide-react"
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

interface SuperAdminRefConfigFormProps {
  config: RefConfig
  onSuccess: () => void
  onCancel: () => void
}

export function SuperAdminRefConfigForm({ config, onSuccess, onCancel }: SuperAdminRefConfigFormProps) {
  const [formData, setFormData] = useState({
    prefix: config.prefix,
    currentYear: config.currentYear,
    currentSequence: config.currentSequence,
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.prefix.trim()) {
      toast.error("Prefix is required")
      return
    }

    if (formData.currentYear < 2000 || formData.currentYear > 2100) {
      toast.error("Please enter a valid year")
      return
    }

    if (formData.currentSequence < 1) {
      toast.error("Sequence must be at least 1")
      return
    }

    setLoading(true)

    try {
      const res = await fetch(`/api/superadmin/ref-config/${config.id}`, {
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

  const getFormatPreview = () => {
    return `${formData.prefix}-${formData.currentYear}-${String(formData.currentSequence).padStart(3, '0')}`
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="bg-muted/50 p-3 rounded-lg space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Company:</span>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{config.companyName}</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">File Type:</span>
          <Badge variant="default">{config.fileType}</Badge>
        </div>
      </div>

      <div>
        <Label htmlFor="prefix" className="text-sm">Prefix *</Label>
        <Input
          id="prefix"
          value={formData.prefix}
          onChange={(e) => setFormData({ ...formData, prefix: e.target.value.toUpperCase() })}
          placeholder="SPA"
          required
          disabled={loading}
          className="font-mono text-sm h-9"
        />
      </div>

      <div>
        <Label htmlFor="currentYear" className="text-sm">Current Year *</Label>
        <Input
          id="currentYear"
          type="number"
          value={formData.currentYear}
          onChange={(e) => setFormData({ ...formData, currentYear: parseInt(e.target.value) || 2024 })}
          placeholder="2024"
          required
          disabled={loading}
          min={2000}
          max={2100}
          className="h-9"
        />
      </div>

      <div>
        <Label htmlFor="currentSequence" className="text-sm">Next Sequence *</Label>
        <Input
          id="currentSequence"
          type="number"
          value={formData.currentSequence}
          onChange={(e) => setFormData({ ...formData, currentSequence: parseInt(e.target.value) || 1 })}
          placeholder="1"
          required
          disabled={loading}
          min={1}
          className="h-9"
        />
      </div>

      <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
        <div className="text-xs font-semibold mb-1">Preview:</div>
        <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded text-sm block">
          {getFormatPreview()}
        </code>
      </div>

      <div className="flex justify-end space-x-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          size="sm"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading} size="sm">
          {loading ? "Saving..." : "Update"}
        </Button>
      </div>
    </form>
  )
}
