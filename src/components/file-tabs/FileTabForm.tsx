"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { X, Save } from "lucide-react"
import { Badge } from "@/components/ui/badge"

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

interface FileTabFormProps {
  fileId: number
  existingTab: FileTab | null
  onClose: () => void
  onSuccess: () => void
}

export default function FileTabForm({
  fileId,
  existingTab,
  onClose,
  onSuccess,
}: FileTabFormProps) {
  const [formData, setFormData] = useState({
    tabName: existingTab?.tabName || "",
    tabType: existingTab?.tabType || "",
    description: existingTab?.description || "",
    fileName: existingTab?.fileName || "",
    fileUrl: existingTab?.fileUrl || "",
    fileSize: existingTab?.fileSize || null,
    mimeType: existingTab?.mimeType || "",
    status: existingTab?.status || "Pending",
    isRequired: existingTab?.isRequired || false,
    receivedDate: existingTab?.receivedDate || "",
    verifiedDate: existingTab?.verifiedDate || "",
    verifiedBy: existingTab?.verifiedBy || null,
    pageCount: existingTab?.pageCount || null,
    notes: existingTab?.notes || "",
  })

  const [tags, setTags] = useState<string[]>(
    existingTab?.tags ? JSON.parse(existingTab.tags) : []
  )
  const [tagInput, setTagInput] = useState("")
  const [saving, setSaving] = useState(false)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, isRequired: checked }))
  }

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()])
      setTagInput("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required fields
    if (!formData.tabName.trim()) {
      alert("Tab name is required")
      return
    }

    setSaving(true)

    try {
      const url = existingTab
        ? `/api/files/${fileId}/tabs/${existingTab.id}`
        : `/api/files/${fileId}/tabs`

      const method = existingTab ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          tags,
        }),
      })

      const data = await response.json()

      if (data.success) {
        onSuccess()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error("Error saving tab:", error)
      alert("Failed to save tab")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold">
          {existingTab ? "Edit Tab" : "Add New Tab"}
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tab Name */}
        <div>
          <Label htmlFor="tabName">
            Tab Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="tabName"
            name="tabName"
            value={formData.tabName}
            onChange={handleInputChange}
            placeholder="e.g., SPA Agreement, NRIC Copy, Property Deed"
            required
          />
        </div>

        {/* Tab Type */}
        <div>
          <Label htmlFor="tabType">Tab Type</Label>
          <Select
            value={formData.tabType}
            onValueChange={(value) => handleSelectChange("tabType", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select tab type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Agreement">Agreement</SelectItem>
              <SelectItem value="Identification">Identification</SelectItem>
              <SelectItem value="Property">Property</SelectItem>
              <SelectItem value="Court">Court</SelectItem>
              <SelectItem value="Payment">Payment</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Brief description of this document"
            rows={3}
          />
        </div>

        {/* Status */}
        <div>
          <Label htmlFor="status">Status</Label>
          <Select
            value={formData.status}
            onValueChange={(value) => handleSelectChange("status", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Received">Received</SelectItem>
              <SelectItem value="Verified">Verified</SelectItem>
              <SelectItem value="Missing">Missing</SelectItem>
              <SelectItem value="N/A">N/A</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Is Required */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="isRequired"
            checked={formData.isRequired}
            onCheckedChange={handleCheckboxChange}
          />
          <Label htmlFor="isRequired" className="cursor-pointer">
            This document is required
          </Label>
        </div>

        {/* File Name */}
        <div>
          <Label htmlFor="fileName">File Name</Label>
          <Input
            id="fileName"
            name="fileName"
            value={formData.fileName}
            onChange={handleInputChange}
            placeholder="Original filename"
          />
        </div>

        {/* File URL */}
        <div>
          <Label htmlFor="fileUrl">File URL</Label>
          <Input
            id="fileUrl"
            name="fileUrl"
            value={formData.fileUrl}
            onChange={handleInputChange}
            placeholder="https://..."
          />
        </div>

        {/* Received Date */}
        <div>
          <Label htmlFor="receivedDate">Received Date</Label>
          <Input
            id="receivedDate"
            name="receivedDate"
            type="date"
            value={formData.receivedDate}
            onChange={handleInputChange}
          />
        </div>

        {/* Verified Date */}
        <div>
          <Label htmlFor="verifiedDate">Verified Date</Label>
          <Input
            id="verifiedDate"
            name="verifiedDate"
            type="date"
            value={formData.verifiedDate}
            onChange={handleInputChange}
          />
        </div>

        {/* Notes */}
        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            placeholder="Additional notes or comments"
            rows={3}
          />
        </div>

        {/* Tags */}
        <div>
          <Label htmlFor="tagInput">Tags</Label>
          <div className="flex gap-2 mb-2">
            <Input
              id="tagInput"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleAddTag()
                }
              }}
              placeholder="Add a tag and press Enter"
            />
            <Button type="button" onClick={handleAddTag}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="cursor-pointer"
                onClick={() => handleRemoveTag(tag)}
              >
                {tag} <X className="ml-1 h-3 w-3" />
              </Badge>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={saving} className="flex-1">
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : existingTab ? "Update Tab" : "Create Tab"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
