"use client"

/**
 * PIC Assignment Modal Component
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

      if (data.success) {
        toast.success(data.message || "PIC assigned successfully")

        // Reset state and close modal
        setLoading(false)
        setSelectedPIC(currentPIC || "")
        setReason("")

        // Close modal first
        onClose()

        // Trigger refresh after modal closes
        setTimeout(() => {
          onSuccess()
        }, 100)
      } else {
        setLoading(false)
        toast.error(data.error || "Failed to assign PIC")
      }
    } catch (error) {
      console.error("Error assigning PIC:", error)
      setLoading(false)
      toast.error("An error occurred while assigning PIC")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <UserPlus className="mr-2 h-5 w-5 text-blue-500" />
            {currentPIC ? "Reassign PIC" : "Assign PIC"}
          </DialogTitle>
          <DialogDescription>
            {isBulkAssignment
              ? `Assign or reassign PIC to ${fileIds.length} selected files`
              : currentPIC
              ? `Reassign file ${refNumbers[0] || ""} to a different PIC`
              : `Assign PIC to file ${refNumbers[0] || ""}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Show current PIC if reassigning */}
          {currentPIC && !isBulkAssignment && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3">
              <div className="text-sm">
                <span className="font-medium">Current PIC:</span>{" "}
                <span className="text-yellow-900">{currentPIC}</span>
              </div>
            </div>
          )}

          {/* Show file list if bulk assignment */}
          {isBulkAssignment && refNumbers.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 max-h-32 overflow-y-auto">
              <div className="text-sm font-medium mb-2">Selected Files:</div>
              <div className="text-xs text-muted-foreground space-y-1">
                {refNumbers.slice(0, 10).map((ref, idx) => (
                  <div key={idx}>• {ref}</div>
                ))}
                {refNumbers.length > 10 && (
                  <div className="text-blue-600 font-medium">
                    ... and {refNumbers.length - 10} more files
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PIC Selector */}
          <div className="space-y-2">
            <Label htmlFor="pic">Select PIC</Label>
            <PICSelector
              value={selectedPIC}
              onValueChange={setSelectedPIC}
              placeholder="Choose a PIC"
              disabled={loading}
            />
          </div>

          {/* Reason Selector */}
          {currentPIC && (
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Reassignment</Label>
              <Select value={reason} onValueChange={setReason} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PIC no longer available">
                    PIC no longer available
                  </SelectItem>
                  <SelectItem value="Workload balancing">
                    Workload balancing
                  </SelectItem>
                  <SelectItem value="Client request">Client request</SelectItem>
                  <SelectItem value="Department restructuring">
                    Department restructuring
                  </SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={loading || !selectedPIC}>
            {loading
              ? "Processing..."
              : selectedPIC === "UNASSIGN"
              ? "Remove PIC"
              : currentPIC
              ? "Reassign PIC"
              : "Assign PIC"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
