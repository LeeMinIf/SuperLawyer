"use client"

/**
 * PIC Assignment Modal Component for Litigation
 * Modal for assigning PIC to file(s) with reason tracking
 */

import { useState, useEffect } from "react"
import { UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PICSelector } from "./PICSelector"
import { toast } from "sonner"

interface PICAssignmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  fileIds: number[]
  currentPIC?: string
  refNumbers?: string[]
}

export function PICAssignmentModal({
  isOpen,
  onClose,
  onSuccess,
  fileIds,
  currentPIC,
  refNumbers = [],
}: PICAssignmentModalProps) {
  const [selectedPIC, setSelectedPIC] = useState<string>(currentPIC || "")
  const [reason, setReason] = useState<string>("")
  const [loading, setLoading] = useState(false)

  const isBulkAssignment = fileIds.length > 1

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setLoading(false)
      setSelectedPIC(currentPIC || "")
      setReason("")
    }
  }, [isOpen, currentPIC])

  const handleAssign = async () => {
    // Allow empty selectedPIC for unassignment
    if (!selectedPIC && selectedPIC !== "UNASSIGN") {
      toast.error("Please select a PIC or choose to unassign")
      return
    }

    setLoading(true)

    try {
      // If unassigning, set pic to null
      const picValue = selectedPIC === "UNASSIGN" ? null : selectedPIC

      let response
      if (isBulkAssignment) {
        // Bulk assignment
        response = await fetch("/api/files/bulk-assign-pic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileIds,
            pic: picValue,
            reason,
          }),
        })
      } else {
        // Single assignment
        response = await fetch("/api/files/assign-pic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileId: fileIds[0],
            pic: picValue,
            reason,
          }),
        })
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to assign PIC")
      }

      if (data.success) {
        onSuccess()
      } else {
        throw new Error(data.error || "Assignment failed")
      }
    } catch (error: any) {
      console.error("Error assigning PIC:", error)
      toast.error(error.message || "Failed to assign PIC")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            {isBulkAssignment
              ? `Assign PIC to ${fileIds.length} Files`
              : "Assign PIC"}
          </DialogTitle>
          <DialogDescription>
            {isBulkAssignment
              ? `Assign a PIC to handle ${fileIds.length} litigation files.`
              : refNumbers[0]
              ? `Assign a PIC to handle file ${refNumbers[0]}.`
              : "Assign a PIC to handle this litigation file."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current PIC display */}
          {currentPIC && !isBulkAssignment && (
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-sm text-muted-foreground">Current PIC</p>
              <p className="font-medium">{currentPIC}</p>
            </div>
          )}

          {/* PIC Selector */}
          <div className="space-y-2">
            <Label>Select New PIC</Label>
            <PICSelector
              value={selectedPIC}
              onValueChange={setSelectedPIC}
              placeholder="Select PIC to assign"
            />
          </div>

          {/* Reason selector */}
          <div className="space-y-2">
            <Label>Reason for Assignment</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new_file">New File Assignment</SelectItem>
                <SelectItem value="workload_balance">Workload Balancing</SelectItem>
                <SelectItem value="expertise">Expertise Match</SelectItem>
                <SelectItem value="case_transfer">Case Transfer</SelectItem>
                <SelectItem value="staff_leave">Staff on Leave</SelectItem>
                <SelectItem value="court_availability">Court Availability</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={loading || !selectedPIC}>
            {loading ? "Assigning..." : "Assign PIC"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
