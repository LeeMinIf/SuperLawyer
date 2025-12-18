"use client"

/**
 * Branch Form Component
 * Create/Edit branch with law firm selection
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
import { toast } from "sonner"

interface Branch {
  id?: number
  name: string
  code: string
  lawFirmId: number
  isActive?: boolean
}

interface BranchFormProps {
  branch?: Branch | null
  lawFirms: { id: number; name: string; shortName: string }[]
  onSuccess: () => void
  onCancel: () => void
}

export function BranchForm({ branch, lawFirms, onSuccess, onCancel }: BranchFormProps) {
  const [formData, setFormData] = useState<Branch>({
    name: branch?.name || "",
    code: branch?.code || "",
    lawFirmId: branch?.lawFirmId || 0,
    isActive: branch?.isActive !== false,
  })
  const [loading, setLoading] = useState(false)

  const isEditing = !!branch?.id

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.code.trim() || !formData.lawFirmId) {
      toast.error("All fields are required")
      return
    }

    setLoading(true)

    try {
      const url = isEditing
        ? `/api/admin/branches/${branch.id}`
        : '/api/admin/branches'

      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          code: formData.code.trim(),
          lawFirmId: formData.lawFirmId,
          isActive: formData.isActive,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || `Failed to ${isEditing ? 'update' : 'create'} branch`)
      }

      toast.success(data.message || `Branch ${isEditing ? 'updated' : 'created'} successfully`)
      onSuccess()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="lawFirm">Law Firm *</Label>
        <Select
          value={formData.lawFirmId?.toString() || ""}
          onValueChange={(value) =>
            setFormData({
              ...formData,
              lawFirmId: parseInt(value),
            })
          }
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select law firm" />
          </SelectTrigger>
          <SelectContent>
            {lawFirms.map((firm) => (
              <SelectItem key={firm.id} value={firm.id.toString()}>
                {firm.name} ({firm.shortName})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="name">Branch Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Kuala Lumpur - Head Office"
          required
          disabled={loading}
        />
      </div>

      <div>
        <Label htmlFor="code">Branch Code *</Label>
        <Input
          id="code"
          value={formData.code}
          onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
          placeholder="e.g., KL-HQ"
          maxLength={10}
          required
          disabled={loading}
        />
        <p className="text-xs text-muted-foreground mt-1">
          Unique code for this branch (max 10 characters)
        </p>
      </div>

      {isEditing && (
        <div className="flex items-center space-x-2">
          <Switch
            id="isActive"
            checked={formData.isActive}
            onCheckedChange={(checked) =>
              setFormData({ ...formData, isActive: checked })
            }
            disabled={loading}
          />
          <Label htmlFor="isActive">Active</Label>
        </div>
      )}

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
          {loading ? "Saving..." : isEditing ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  )
}
