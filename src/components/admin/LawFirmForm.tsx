"use client"

/**
 * Law Firm Form Component
 * Create/Edit law firm with parent firm selection
 */

import { useState, useEffect } from "react"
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

interface LawFirm {
  id?: number
  name: string
  shortName: string
  parentFirmId?: number | null
  isActive?: boolean
}

interface LawFirmFormProps {
  lawFirm?: LawFirm | null
  lawFirms: { id: number; name: string; shortName: string }[]
  onSuccess: () => void
  onCancel: () => void
}

export function LawFirmForm({ lawFirm, lawFirms, onSuccess, onCancel }: LawFirmFormProps) {
  const [formData, setFormData] = useState<LawFirm>({
    name: lawFirm?.name || "",
    shortName: lawFirm?.shortName || "",
    parentFirmId: lawFirm?.parentFirmId || null,
    isActive: lawFirm?.isActive !== false,
  })
  const [loading, setLoading] = useState(false)

  const isEditing = !!lawFirm?.id

  // Filter out current firm from parent options (can't be your own parent)
  const parentOptions = lawFirms.filter(f => f.id !== lawFirm?.id)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.shortName.trim()) {
      toast.error("Name and short name are required")
      return
    }

    setLoading(true)

    try {
      const url = isEditing
        ? `/api/admin/law-firms/${lawFirm.id}`
        : '/api/admin/law-firms'

      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          shortName: formData.shortName.trim(),
          parentFirmId: formData.parentFirmId || null,
          isActive: formData.isActive,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || `Failed to ${isEditing ? 'update' : 'create'} law firm`)
      }

      toast.success(data.message || `Law firm ${isEditing ? 'updated' : 'created'} successfully`)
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
        <Label htmlFor="name">Law Firm Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Asiah & Hisam"
          required
          disabled={loading}
        />
      </div>

      <div>
        <Label htmlFor="shortName">Short Name *</Label>
        <Input
          id="shortName"
          value={formData.shortName}
          onChange={(e) => setFormData({ ...formData, shortName: e.target.value.toUpperCase() })}
          placeholder="e.g., AHS"
          maxLength={10}
          required
          disabled={loading}
        />
        <p className="text-xs text-muted-foreground mt-1">
          Used for reference number generation (max 10 characters)
        </p>
      </div>

      <div>
        <Label htmlFor="parentFirm">Parent Firm (Optional)</Label>
        <Select
          value={formData.parentFirmId?.toString() || "none"}
          onValueChange={(value) =>
            setFormData({
              ...formData,
              parentFirmId: value === "none" ? null : parseInt(value),
            })
          }
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select parent firm" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None (Main Company)</SelectItem>
            {parentOptions.map((firm) => (
              <SelectItem key={firm.id} value={firm.id.toString()}>
                {firm.name} ({firm.shortName})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground mt-1">
          If this is a sub-company, select the parent firm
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
