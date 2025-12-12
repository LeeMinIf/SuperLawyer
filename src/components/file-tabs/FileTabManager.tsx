"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react"
import FileTabForm from "./FileTabForm"
import FileTabCard from "./FileTabCard"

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

interface FileTabManagerProps {
  fileId: number
  userRole: string
}

export default function FileTabManager({ fileId, userRole }: FileTabManagerProps) {
  const [tabs, setTabs] = useState<FileTab[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTab, setEditingTab] = useState<FileTab | null>(null)

  // Fetch tabs on component mount
  useEffect(() => {
    fetchTabs()
  }, [fileId])

  const fetchTabs = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/files/${fileId}/tabs`)
      const data = await response.json()

      if (data.success) {
        setTabs(data.data)
      } else {
        console.error("Error fetching tabs:", data.error)
      }
    } catch (error) {
      console.error("Error fetching tabs:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddTab = () => {
    setShowAddForm(true)
    setEditingTab(null)
  }

  const handleEditTab = (tab: FileTab) => {
    setEditingTab(tab)
    setShowAddForm(true)
  }

  const handleDeleteTab = async (tabId: number) => {
    if (!confirm("Are you sure you want to delete this tab?")) {
      return
    }

    try {
      const response = await fetch(`/api/files/${fileId}/tabs/${tabId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        await fetchTabs() // Refresh tabs
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error("Error deleting tab:", error)
      alert("Failed to delete tab")
    }
  }

  const handleFormClose = () => {
    setShowAddForm(false)
    setEditingTab(null)
  }

  const handleFormSuccess = async () => {
    await fetchTabs()
    handleFormClose()
  }

  // Get status summary
  const getStatusSummary = () => {
    const summary = {
      total: tabs.length,
      pending: tabs.filter((t) => t.status === "Pending").length,
      received: tabs.filter((t) => t.status === "Received").length,
      verified: tabs.filter((t) => t.status === "Verified").length,
      missing: tabs.filter((t) => t.status === "Missing").length,
    }
    return summary
  }

  const summary = getStatusSummary()

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <div className="text-muted-foreground">Loading tabs...</div>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Document Tabs</h2>
          <p className="text-sm text-muted-foreground">
            Manage document tabs and attachments for this file
          </p>
        </div>
        <Button onClick={handleAddTab}>
          <Plus className="mr-2 h-4 w-4" />
          Add Tab
        </Button>
      </div>

      {/* Status Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-500" />
            <div>
              <p className="text-sm text-muted-foreground">Total Tabs</p>
              <p className="text-2xl font-bold">{summary.total}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-yellow-500" />
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold">{summary.pending}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-sm text-muted-foreground">Verified</p>
              <p className="text-2xl font-bold">{summary.verified}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <div>
              <p className="text-sm text-muted-foreground">Missing</p>
              <p className="text-2xl font-bold">{summary.missing}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <FileTabForm
          fileId={fileId}
          existingTab={editingTab}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* Tabs List */}
      {tabs.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No tabs yet</h3>
          <p className="text-sm text-muted-foreground">
            Get started by adding your first document tab
          </p>
          <Button onClick={handleAddTab} className="mt-4">
            <Plus className="mr-2 h-4 w-4" />
            Add First Tab
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tabs.map((tab) => (
            <FileTabCard
              key={tab.id}
              tab={tab}
              onEdit={handleEditTab}
              onDelete={handleDeleteTab}
              canDelete={userRole === "Admin" || userRole === "Manager"}
            />
          ))}
        </div>
      )}
    </div>
  )
}
