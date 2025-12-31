'use client'

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { FolderOpen, Search, Calendar, ListChecks, ArrowRight, CheckCircle2, AlertCircle, Info, ChevronDown, ChevronUp, Send, Clock, XCircle, Undo2, FileText, User, Eye, Download, ExternalLink } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getFileCategoryByType } from "@/lib/utils"

interface File {
  id: number
  refNumber: string
  fileType: string
  fileStatus: string
  pic: string | null
  submittedToPIC: boolean
  submittedDate: string | null
  client: {
    id: number
    name: string
  }
  dof: string | null
  fileStages: FileStage[]
}

interface FileStage {
  id: number
  startDate: string | null
  completedDate: string | null
  status: string
  remarks: string | null
  requiresApproval: boolean
  stage: {
    id: number
    stageCode: string
    stageName: string
    category: string
    sequenceOrder: number
  }
  submission?: StageSubmission
}

interface StageSubmission {
  id: number
  status: 'pending' | 'approved' | 'rejected'
  submissionRemarks: string | null
  documentPath: string | null
  reviewRemarks: string | null
  reviewedAt: string | null
  submittedAt: string
}

interface StageMaster {
  id: number
  stageCode: string
  stageName: string
  stageDescription: string | null
  category: string
  fileType: string | null
  sequenceOrder: number
}

export default function UpdateStagesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { toast } = useToast()

  const [files, setFiles] = useState<File[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [stageMasters, setStageMasters] = useState<StageMaster[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const [uploadedDocuments, setUploadedDocuments] = useState<globalThis.File[]>([])

  // Undo dialog states
  const [undoSubmissionDialog, setUndoSubmissionDialog] = useState<{ open: boolean; submissionId: number | null }>({ open: false, submissionId: null })
  const [undoStageDialog, setUndoStageDialog] = useState<{ open: boolean; fileStageId: number | null }>({ open: false, fileStageId: null })

  // Stage detail dialog state
  const [stageDetailDialog, setStageDetailDialog] = useState<{ open: boolean; stage: FileStage | null }>({ open: false, stage: null })

  // Form state
  const [formData, setFormData] = useState({
    stageId: "",
    date: new Date().toISOString().split('T')[0],
    status: "Completed", // Auto-set: "In Progress" for new, "Completed" for update
    remarks: ""
  })

  // Redirect if not authenticated or not PIC
  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push('/login')
      return
    }

    if (session.user.role !== 'PIC') {
      router.push('/dashboard')
      return
    }
  }, [session, status, router])

  // Fetch files assigned to PIC
  useEffect(() => {
    if (session?.user?.role === 'PIC') {
      fetchMyFiles()
      fetchStageMasters()
    }
  }, [session])

  async function fetchMyFiles() {
    try {
      setLoading(true)
      const response = await fetch('/api/files?picOnly=true')
      const data = await response.json()

      if (data.success) {
        setFiles(data.data)
        return data.data // Return the files data
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to fetch files",
          variant: "destructive"
        })
        return []
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch files",
        variant: "destructive"
      })
      return []
    } finally {
      setLoading(false)
    }
  }

  async function fetchStageMasters() {
    try {
      const response = await fetch('/api/stages')
      const data = await response.json()

      if (data.success) {
        // Sort stages by sequenceOrder for better display
        const sortedStages = data.data.sort((a: StageMaster, b: StageMaster) => a.sequenceOrder - b.sequenceOrder)
        setStageMasters(sortedStages)
      }
    } catch (error) {
      console.error("Failed to fetch stage masters:", error)
    }
  }

  // Get available stages for selected file (filter by category based on file type)
  const getAvailableStages = () => {
    if (!selectedFile) return stageMasters

    // Get the category for this file type (e.g., SPA/LOAN → CONVEYANCING)
    const fileCategory = getFileCategoryByType(selectedFile.fileType)
    const userDepartment = session?.user?.department || ""
    const fileType = selectedFile.fileType

    // Filter stages based on file type and user's department
    return stageMasters.filter(stage => {
      // For Conveyancing department
      if (userDepartment === "Conveyancing") {
        if (fileType === "SPA" || fileType === "LOAN" || fileType === "Developer") {
          return stage.category === "CONVEYANCING"
        } else if (fileType === "POT" || fileType === "POC" || fileType === "POT&POC") {
          return stage.category === "POT_POC"
        }
        return false
      }

      // For Litigation department
      if (userDepartment === "Litigation") {
        if (fileType === "Litigation") {
          return ["CIVIL_SYARIAH", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND"].includes(stage.category)
        }
        return false
      }

      // For other departments or legacy logic
      // Filter stages by matching category
      return stage.category === fileCategory
    })
  }

  // Group stages by category for better organization in dropdown
  const getGroupedStages = () => {
    const availableStages = getAvailableStages()
    const grouped: { [key: string]: StageMaster[] } = {}

    availableStages.forEach(stage => {
      if (!grouped[stage.category]) {
        grouped[stage.category] = []
      }
      grouped[stage.category].push(stage)
    })

    // Sort each group by sequenceOrder
    Object.keys(grouped).forEach(category => {
      grouped[category].sort((a, b) => a.sequenceOrder - b.sequenceOrder)
    })

    return grouped
  }

  // Get category display name with emoji
  const getCategoryDisplay = (category: string) => {
    const categoryMap: { [key: string]: { name: string; emoji: string } } = {
      'CONVEYANCING': { name: 'Conveyancing', emoji: '🏡' },
      'POT_POC': { name: 'POT/POC', emoji: '📜' },
      'CIVIL_SYARIAH': { name: 'Civil/Syariah', emoji: '⚖️' },
      'SMALL_ESTATE': { name: 'Small Estate', emoji: '🏛️' },
      'ORDER_FOR_SALE': { name: 'Order for Sale', emoji: '🔨' },
      'LETTER_OF_DEMAND': { name: 'Letter of Demand', emoji: '📧' },
      'LITIGATION': { name: 'Litigation', emoji: '⚖️' }, // Legacy
    }
    return categoryMap[category] || { name: category, emoji: '📋' }
  }

  // Get current stage to complete (auto-determine based on file progress)
  const getCurrentStageToComplete = (): StageMaster | null => {
    if (!selectedFile) return null

    const availableStages = getAvailableStages()
    const fileStages = selectedFile.fileStages || []

    // No stages yet - return first stage (will be auto-created as "In Progress")
    if (fileStages.length === 0) {
      return availableStages[0] || null
    }

    // Sort file stages by sequence order
    const sortedFileStages = [...fileStages].sort((a, b) => {
      const stageA = stageMasters.find(sm => sm.stageName === a.stage?.stageName)
      const stageB = stageMasters.find(sm => sm.stageName === b.stage?.stageName)
      return (stageA?.sequenceOrder || 0) - (stageB?.sequenceOrder || 0)
    })

    const latestStage = sortedFileStages[sortedFileStages.length - 1]

    // Safety check: make sure latestStage and its nested stage exist
    if (!latestStage || !latestStage.stage) return null

    // Always return the latest stage that's "In Progress" (for completion)
    // If latest stage is already completed, return next stage in sequence
    if (latestStage.status === 'Completed') {
      // Find next stage in sequence
      const currentStageIndex = availableStages.findIndex(
        stage => stage.stageName === latestStage.stage.stageName
      )

      if (currentStageIndex === -1) return null

      // Return next stage (or null if this is the last stage)
      return availableStages[currentStageIndex + 1] || null
    }

    // Latest stage is still "In Progress" - return it for completion
    const currentStage = stageMasters.find(sm => sm.stageName === latestStage.stage.stageName)
    return currentStage || null
  }

  // Reset form when file selection changes (IMPORTANT: Prevent cross-file data leakage)
  useEffect(() => {
    if (selectedFile) {
      // Reset form to default values when switching files
      setFormData({
        stageId: "",
        date: new Date().toISOString().split('T')[0],
        status: "Completed",
        remarks: "" // Clear remarks to prevent wrong file remarks
      })
    }
  }, [selectedFile?.id]) // Only trigger when file ID changes

  // Auto-create Stage 1 as "In Progress" when file is selected with no stages
  useEffect(() => {
    async function autoCreateFirstStage() {
      if (!selectedFile || stageMasters.length === 0) return

      const fileStages = selectedFile.fileStages || []

      // Only auto-create if file has NO stages yet
      if (fileStages.length === 0) {
        // Get first available stage for this file type (by category)
        const fileCategory = getFileCategoryByType(selectedFile.fileType)
        const availableStages = stageMasters
          .filter(stage => stage.category === fileCategory)
          .sort((a, b) => a.sequenceOrder - b.sequenceOrder)

        const firstStage = availableStages[0]

        if (!firstStage) return

        try {
          // Auto-create Stage 1 as "In Progress"
          const response = await fetch(`/api/files/${selectedFile.id}/stages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              stageId: firstStage.id,
              date: null,
              status: 'In Progress',
              remarks: 'Auto-started'
            })
          })

          const data = await response.json()

          if (data.success) {
            // Refresh file data to show the new stage
            const fileResponse = await fetch(`/api/files/${selectedFile.id}`)
            const fileData = await fileResponse.json()

            if (fileData.success) {
              setSelectedFile(fileData.data)
              setFiles(prevFiles =>
                prevFiles.map(f => f.id === selectedFile.id ? fileData.data : f)
              )
            }
          }
        } catch (error) {
          console.error('Failed to auto-create first stage:', error)
        }
      }
    }

    autoCreateFirstStage()
  }, [selectedFile, stageMasters, setFiles])

  async function handleUpdateStage(e: React.FormEvent) {
    console.log('🚀 [Complete Stage] Button clicked! Starting stage completion...')
    e.preventDefault()

    if (!selectedFile || !formData.stageId) {
      toast({
        title: "Error",
        description: "Please select a file and stage",
        variant: "destructive"
      })
      return
    }

    // Check if file has been submitted
    if (!selectedFile.submittedToPIC) {
      toast({
        title: "File Not Submitted",
        description: "Please submit this file from 'My Files' page before completing stages.",
        variant: "destructive"
      })
      return
    }

    try {
      setSubmitting(true)

      // Check if this stage already exists for the file
      const existingStage = selectedFile.fileStages?.find(
        fs => {
          const stageMaster = stageMasters.find(sm => sm.id.toString() === formData.stageId)
          return stageMaster && fs.stage?.stageName === stageMaster.stageName
        }
      )

      console.log('🔍 [Complete Stage] Debug Info:', {
        selectedFile: selectedFile.id,
        formData,
        existingStage,
        fileStages: selectedFile.fileStages,
        stageMasters: stageMasters.length
      })

      let response
      let requestBody

      if (existingStage) {
        // UPDATE existing stage (mark as completed)
        requestBody = {
          fileStageId: existingStage.id,
          completedDate: formData.date,
          status: formData.status,
          remarks: formData.remarks || null
        }

        console.log('📤 [Complete Stage] Sending PUT request:', {
          url: `/api/files/${selectedFile.id}/stages`,
          body: requestBody
        })

        response = await fetch(`/api/files/${selectedFile.id}/stages`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        })
      } else {
        // CREATE new stage entry
        requestBody = {
          stageId: parseInt(formData.stageId),
          startDate: formData.date,
          completedDate: formData.status === 'Completed' ? formData.date : null,
          status: formData.status,
          remarks: formData.remarks || null
        }

        console.log('📤 [Complete Stage] Sending POST request:', {
          url: `/api/files/${selectedFile.id}/stages`,
          body: requestBody
        })

        response = await fetch(`/api/files/${selectedFile.id}/stages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        })
      }

      console.log('📥 [Complete Stage] Response status:', response.status)

      const data = await response.json()

      console.log('📥 [Complete Stage] Response data:', data)

      if (data.success) {
        toast({
          title: "Success",
          description: "Stage completed successfully",
        })

        // Reset form
        setFormData({
          stageId: "",
          date: new Date().toISOString().split('T')[0],
          status: "Completed",
          remarks: ""
        })

        // Fetch updated file data with latest stages
        const fileResponse = await fetch(`/api/files/${selectedFile.id}`)
        const fileData = await fileResponse.json()

        if (fileData.success) {
          // Update selected file with latest data including new stage
          setSelectedFile(fileData.data)

          // Also update the file in the files list
          setFiles(prevFiles =>
            prevFiles.map(f => f.id === selectedFile.id ? fileData.data : f)
          )
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to update stage",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update stage",
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle stage submission for approval
  async function handleSubmitForApproval(e: React.FormEvent) {
    console.log('🚀 [Submit for Approval] Button clicked!')
    e.preventDefault()

    if (!selectedFile || !formData.stageId) {
      toast({
        title: "Error",
        description: "Please select a file and stage",
        variant: "destructive"
      })
      return
    }

    // Check if file has been submitted
    if (!selectedFile.submittedToPIC) {
      toast({
        title: "File Not Submitted",
        description: "Please submit this file from 'My Files' page before submitting stages.",
        variant: "destructive"
      })
      return
    }

    try {
      setSubmitting(true)

      // Find the current stage
      const currentStageMaster = stageMasters.find(sm => sm.id.toString() === formData.stageId)
      if (!currentStageMaster) {
        toast({
          title: "Error",
          description: "Stage not found",
          variant: "destructive"
        })
        return
      }

      // Find existing file stage
      const existingStage = selectedFile.fileStages?.find(
        fs => fs.stage?.stageName === currentStageMaster.stageName
      )

      if (!existingStage) {
        toast({
          title: "Error",
          description: "Stage not started yet. Please start the stage first.",
          variant: "destructive"
        })
        return
      }

      // Prepare FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('fileStageId', existingStage.id.toString())
      formDataToSend.append('fileId', selectedFile.id.toString())
      formDataToSend.append('submissionRemarks', formData.remarks || '')

      // Append multiple documents
      if (uploadedDocuments.length > 0) {
        uploadedDocuments.forEach((doc, index) => {
          formDataToSend.append(`documents`, doc)
        })
      }

      console.log('📤 [Submit for Approval] Sending POST request to /api/stages/submit')

      const response = await fetch('/api/stages/submit', {
        method: 'POST',
        body: formDataToSend
      })

      const data = await response.json()

      console.log('📥 [Submit for Approval] Response:', data)

      if (data.success) {
        toast({
          title: "Success",
          description: "Stage submitted for approval. Manager Convey will review your submission.",
        })

        // Reset form and files
        setFormData({
          stageId: "",
          date: new Date().toISOString().split('T')[0],
          status: "Completed",
          remarks: ""
        })
        setUploadedDocuments([])

        // Refresh file data
        const fileResponse = await fetch(`/api/files/${selectedFile.id}`)
        const fileData = await fileResponse.json()

        if (fileData.success) {
          setSelectedFile(fileData.data)
          setFiles(prevFiles =>
            prevFiles.map(f => f.id === selectedFile.id ? fileData.data : f)
          )
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to submit stage for approval",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('❌ [Submit for Approval] Error:', error)
      toast({
        title: "Error",
        description: "Failed to submit stage for approval",
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle file submission
  async function handleSubmitFile() {
    if (!selectedFile) {
      toast({
        title: "Error",
        description: "No file selected",
        variant: "destructive"
      })
      return
    }

    try {
      setSubmitting(true)

      const response = await fetch(`/api/files/${selectedFile.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "File Submitted Successfully",
          description: data.message || "The file has been submitted and Stage 1 is now in progress.",
        })

        // Refresh file data to show submitted status
        const fileResponse = await fetch(`/api/files/${selectedFile.id}`)
        const fileData = await fileResponse.json()

        if (fileData.success) {
          setSelectedFile(fileData.data)
          setFiles(prevFiles =>
            prevFiles.map(f => f.id === selectedFile.id ? fileData.data : f)
          )
        }
      } else {
        toast({
          title: "Submission Failed",
          description: data.error || "Failed to submit file. Please try again.",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit file",
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Handle undo submission - confirm action
  async function confirmUndoSubmission() {
    if (!undoSubmissionDialog.submissionId) return

    try {
      setSubmitting(true)

      const response = await fetch('/api/stages/submit/undo', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: undoSubmissionDialog.submissionId })
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Submission Undone",
          description: "You can now resubmit with updated documents/remarks.",
        })

        // Refresh file data
        if (selectedFile) {
          const fileResponse = await fetch(`/api/files/${selectedFile.id}`)
          const fileData = await fileResponse.json()

          if (fileData.success) {
            setSelectedFile(fileData.data)
            setFiles(prevFiles =>
              prevFiles.map(f => f.id === selectedFile.id ? fileData.data : f)
            )
          }
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to undo submission",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to undo submission",
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
      setUndoSubmissionDialog({ open: false, submissionId: null })
    }
  }

  // Handle undo complete stage - confirm action
  async function confirmUndoCompleteStage() {
    if (!undoStageDialog.fileStageId || !selectedFile) return

    try {
      setSubmitting(true)

      const response = await fetch(`/api/files/${selectedFile.id}/stages/undo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileStageId: undoStageDialog.fileStageId })
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Stage Undone",
          description: data.message || "Stage reverted to In Progress",
        })

        // Refresh file data
        const fileResponse = await fetch(`/api/files/${selectedFile.id}`)
        const fileData = await fileResponse.json()

        if (fileData.success) {
          setSelectedFile(fileData.data)
          setFiles(prevFiles =>
            prevFiles.map(f => f.id === selectedFile.id ? fileData.data : f)
          )
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to undo complete stage",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to undo complete stage",
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
      setUndoStageDialog({ open: false, fileStageId: null })
    }
  }

  // Filter files by search query
  const filteredFiles = files.filter(file =>
    file.refNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    file.client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    file.fileType.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Update File Stages</h1>
        <p className="text-muted-foreground">
          Update progress stages for files assigned to you
        </p>
      </div>

      {/* Stage Information Guide */}
      <Collapsible open={showGuide} onOpenChange={setShowGuide}>
        <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20">
          <CardHeader className="pb-3">
            <CollapsibleTrigger className="flex items-center justify-between w-full hover:opacity-80 transition-opacity">
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <CardTitle className="text-base">Stage Information & Guidelines</CardTitle>
              </div>
              {showGuide ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
          </CardHeader>
          <CollapsibleContent>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-3 text-sm">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">What are File Stages?</h4>
                  <p className="text-muted-foreground">
                    File stages track the progress of each case/file from start to completion. Each stage represents a key milestone in the file's journey.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-2">How to Update Stages:</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground ml-2">
                    <li>Select a file from the list on the left</li>
                    <li>Choose the next stage from the dropdown (stages must be completed in sequence)</li>
                    <li>Enter the date when this stage was completed</li>
                    <li>Select the status (Pending, In Progress, Completed, or Overdue)</li>
                    <li>Add any remarks or notes (optional but recommended)</li>
                    <li>Click "Update Stage" to save</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-2">Stage Categories:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="mt-0.5">CONVEYANCING</Badge>
                      <span className="text-xs">Property transactions (SPA, LOAN)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="mt-0.5">POT_POC</Badge>
                      <span className="text-xs">Property title transfers</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="mt-0.5">LITIGATION</Badge>
                      <span className="text-xs">Court cases and legal disputes</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="mt-0.5">SMALL_ESTATE</Badge>
                      <span className="text-xs">Estate distribution matters</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-2">Status Meanings:</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                      <span className="font-medium">Pending:</span>
                      <span className="text-muted-foreground">Stage not yet started</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="font-medium">In Progress:</span>
                      <span className="text-muted-foreground">Currently working on this stage</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="font-medium">Completed:</span>
                      <span className="text-muted-foreground">Stage finished successfully</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <span className="font-medium">Overdue:</span>
                      <span className="text-muted-foreground">Stage delayed, needs attention</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-blue-200 dark:border-blue-900">
                  <p className="text-xs text-muted-foreground italic">
                    💡 <strong>Tip:</strong> Always add remarks to provide context for the client and other team members. This helps everyone understand the file's progress.
                  </p>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - File Selection */}
        <div className="space-y-4">
          <Card className="sticky top-4 self-start">
            <CardHeader>
              <CardTitle>Select File</CardTitle>
              <CardDescription>Choose a file to update its stages</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client name, or type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Files List */}
              <div className="space-y-2 max-h-[calc(100vh-20rem)] overflow-y-auto">
                {filteredFiles.length > 0 ? (
                  filteredFiles.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => setSelectedFile(file)}
                      className={`w-full text-left p-4 rounded-lg border transition-all duration-300 ease-in-out group ${
                        selectedFile?.id === file.id
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50 hover:shadow-lg hover:scale-[1.01]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-200">{file.refNumber}</h3>
                            <p className="text-sm text-muted-foreground">{file.client.name}</p>
                          </div>
                          <Badge variant="outline">{file.fileType}</Badge>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {file.dof ? new Date(file.dof).toLocaleDateString('en-MY') : 'N/A'}
                          </span>
                          <span className="flex items-center gap-1">
                            <ListChecks className="h-3 w-3" />
                            {(file.fileStages?.length || 0)} stage(s)
                          </span>
                        </div>

                        {file.fileStages && file.fileStages.length > 0 && (
                          <div className="pt-2 border-t border-border">
                            <p className="text-xs text-muted-foreground">Latest:</p>
                            <p className="text-sm font-medium text-foreground truncate">
                              {file.fileStages[0]?.stage?.stageName || 'N/A'}
                            </p>
                          </div>
                        )}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
                    <p className="mt-4 text-sm text-muted-foreground">
                      {searchQuery ? 'No files found matching your search' : 'No files assigned yet'}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Stage Update Form */}
        <div className="space-y-4">
          {selectedFile ? (
            <>
              {/* Selected File Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Selected File</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Ref Number:</span>
                      <span className="text-sm font-semibold text-foreground">{selectedFile.refNumber}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Client:</span>
                      <span className="text-sm font-semibold text-foreground">{selectedFile.client.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">File Type:</span>
                      <Badge variant="outline">{selectedFile.fileType}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Status:</span>
                      <Badge className={
                        selectedFile.fileStatus === 'Completed' ? 'bg-green-500' :
                        selectedFile.fileStatus === 'Cancelled' ? 'bg-red-500' :
                        'bg-blue-500'
                      }>
                        {selectedFile.fileStatus || 'Active'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Stage Update Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Update Stage Progress</CardTitle>
                  <CardDescription>
                    {(() => {
                      const currentStage = getCurrentStageToComplete()
                      if (!currentStage) return "All stages completed!"

                      const existingStage = selectedFile.fileStages?.find(
                        (fs: any) => fs.stageName === currentStage.stageName
                      )

                      return existingStage
                        ? "Complete this stage to move to the next one"
                        : "Start and complete the first stage"
                    })()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const currentStage = getCurrentStageToComplete()

                    if (!currentStage) {
                      return (
                        <div className="text-center py-8">
                          <CheckCircle2 className="mx-auto h-12 w-12 text-green-500 mb-4" />
                          <h3 className="text-lg font-semibold text-foreground">All Stages Completed!</h3>
                          <p className="text-sm text-muted-foreground mt-2">
                            This file has completed all stages in the workflow.
                          </p>
                        </div>
                      )
                    }

                    // Auto-set stageId when currentStage changes
                    if (formData.stageId !== currentStage.id.toString()) {
                      setFormData(prev => ({ ...prev, stageId: currentStage.id.toString() }))
                    }

                    const categoryInfo = getCategoryDisplay(currentStage.category)
                    const existingStage = selectedFile.fileStages?.find(
                      fs => fs.stage?.stageName === currentStage.stageName
                    )

                    return (
                      <form onSubmit={handleUpdateStage} className="space-y-4">
                        {/* Current Stage Display (Read-only) */}
                        <div className="space-y-2">
                          <Label>Current Stage</Label>
                          <div className="p-4 rounded-lg border border-primary/50 bg-primary/5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xl">{categoryInfo.emoji}</span>
                                  <div>
                                    <h3 className="font-semibold text-foreground">{currentStage.stageName}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                      <Badge variant="outline" className="text-xs">
                                        {categoryInfo.name}
                                      </Badge>
                                      <span className="text-xs text-muted-foreground">
                                        Sequence: #{currentStage.sequenceOrder}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                {currentStage.stageDescription && (
                                  <p className="text-sm text-muted-foreground pl-8">
                                    {currentStage.stageDescription}
                                  </p>
                                )}
                                {existingStage && (
                                  <div className="pl-8 pt-2 border-t border-border/50">
                                    <p className="text-xs text-muted-foreground">
                                      <strong>Current Status:</strong> {existingStage.status}
                                      {existingStage.completedDate && ` • ${new Date(existingStage.completedDate).toLocaleDateString('en-MY')}`}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground italic">
                            ⏱️ Complete this stage to automatically proceed to the next one
                          </p>
                        </div>

                    {/* Status is always "Completed" when PIC clicks the button */}
                    {(() => {
                      // Always set to "Completed" because we only have "Complete Stage" button
                      if (formData.status !== "Completed") {
                        setFormData(prev => ({ ...prev, status: "Completed" }))
                      }
                      return null
                    })()}

                    <div className="space-y-2">
                      <Label htmlFor="date">Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                        required
                      />
                    </div>

                    {/* Status Display (Read-only) */}
                    <div className="space-y-2">
                      <Label>Action</Label>
                      <div className="p-3 rounded-lg border bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                          <span className="text-sm font-medium text-foreground">
                            Mark this stage as Completed
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground italic">
                        💡 Completing this stage will automatically start the next stage as "In Progress"
                      </p>
                    </div>

                    {/* Submit File Button - Only show if not submitted */}
                    {!selectedFile.submittedToPIC && (
                      <div className="space-y-2">
                        <Button
                          type="button"
                          onClick={handleSubmitFile}
                          className="w-full bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 ease-in-out"
                          disabled={submitting}
                        >
                          {submitting ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Submitting File...
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4 mr-2" />
                              Submit File to Start Stages
                            </>
                          )}
                        </Button>
                        <p className="text-xs text-center text-blue-700 dark:text-blue-400">
                          📋 Submit this file first before you can work on stages
                        </p>
                      </div>
                    )}

                    {/* Check submission status */}
                    {(() => {
                      const hasSubmission = existingStage?.submission
                      const submissionStatus = hasSubmission?.status

                      return (
                        <>
                          {/* Show form fields ONLY if no submission yet */}
                          {!hasSubmission && (
                            <>
                              <div className="space-y-2">
                                <Label htmlFor="remarks">Remarks</Label>
                                <Textarea
                                  id="remarks"
                                  placeholder="Add notes about this stage submission..."
                                  value={formData.remarks}
                                  onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                                  rows={3}
                                />
                                <p className="text-xs text-muted-foreground">
                                  Add submission notes or details for Manager review
                                </p>
                              </div>

                              {/* Document Upload - Multiple Files */}
                              <div className="space-y-2">
                                <Label htmlFor="document">Upload Documents (Optional)</Label>
                                <Input
                                  id="document"
                                  type="file"
                                  multiple
                                  onChange={(e) => {
                                    const files = Array.from(e.target.files || [])
                                    if (files.length > 0) {
                                      setUploadedDocuments(prev => [...prev, ...files])
                                    }
                                  }}
                                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                />
                                {uploadedDocuments.length > 0 && (
                                  <div className="space-y-1">
                                    <p className="text-xs font-medium text-green-600 dark:text-green-400">
                                      ✓ {uploadedDocuments.length} file(s) selected:
                                    </p>
                                    <div className="space-y-1 max-h-32 overflow-y-auto">
                                      {uploadedDocuments.map((file, index) => (
                                        <div key={index} className="flex items-center justify-between gap-2 text-xs bg-green-50 dark:bg-green-950/20 p-2 rounded border border-green-200 dark:border-green-800">
                                          <div className="flex items-center gap-2 flex-1 min-w-0">
                                            <FileText className="h-3 w-3 text-green-600 flex-shrink-0" />
                                            <span className="truncate text-green-700 dark:text-green-300">{file.name}</span>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => setUploadedDocuments(prev => prev.filter((_, i) => i !== index))}
                                            className="text-red-600 hover:text-red-700 flex-shrink-0"
                                            title="Remove file"
                                          >
                                            <XCircle className="h-4 w-4" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                <p className="text-xs text-muted-foreground">
                                  Upload multiple supporting documents (PDF, DOC, DOCX, JPG, PNG)
                                </p>
                              </div>
                            </>
                          )}

                          {/* Show different buttons based on submission status */}
                          {submissionStatus === 'pending' && (
                            <div className="space-y-2">
                              <div className="p-4 rounded-lg border border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/20">
                                <div className="flex items-center gap-2 mb-2">
                                  <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                                  <span className="font-medium text-yellow-900 dark:text-yellow-100">
                                    Pending Manager Approval
                                  </span>
                                </div>
                                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                  Your submission is awaiting Manager Convey approval. You will be notified once it's reviewed.
                                </p>
                                {hasSubmission?.submittedAt && (
                                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
                                    Submitted: {new Date(hasSubmission.submittedAt).toLocaleString('en-MY')}
                                  </p>
                                )}
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <Button
                                  type="button"
                                  disabled={true}
                                  className="bg-gray-400 cursor-not-allowed"
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-2" />
                                  Complete Stage
                                </Button>
                                <Button
                                  type="button"
                                  onClick={() => hasSubmission && setUndoSubmissionDialog({ open: true, submissionId: hasSubmission.id })}
                                  variant="outline"
                                  className="border-orange-500 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/20"
                                  disabled={submitting}
                                >
                                  <Undo2 className="h-4 w-4 mr-2" />
                                  Undo Submission
                                </Button>
                              </div>
                            </div>
                          )}

                          {submissionStatus === 'approved' && (
                            <div className="space-y-2">
                              <div className="p-3 rounded-lg border border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/20 mb-3">
                                <div className="flex items-center gap-2">
                                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                                  <span className="text-sm font-medium text-green-900 dark:text-green-100">
                                    Submission Approved by Manager!
                                  </span>
                                </div>
                                {hasSubmission?.reviewRemarks && (
                                  <p className="text-xs text-green-700 dark:text-green-300 mt-1 ml-6">
                                    Manager notes: {hasSubmission.reviewRemarks}
                                  </p>
                                )}
                                <p className="text-xs text-green-600 dark:text-green-400 mt-2 ml-6">
                                  You can now complete this stage.
                                </p>
                              </div>
                              {/* Only show Complete Stage button for approved submissions */}
                              <Button
                                type="submit"
                                onClick={handleUpdateStage}
                                className="w-full bg-green-600 hover:bg-green-700 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 ease-in-out"
                                disabled={submitting || !selectedFile.submittedToPIC}
                              >
                                {submitting ? (
                                  <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Completing...
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Complete Stage
                                  </>
                                )}
                              </Button>
                            </div>
                          )}

                          {submissionStatus === 'rejected' && (
                            <div className="space-y-3">
                              {/* Rejection Alert */}
                              <div className="p-4 rounded-lg border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/20">
                                <div className="flex items-center gap-2 mb-2">
                                  <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                  <span className="font-medium text-red-900 dark:text-red-100">
                                    Submission Rejected
                                  </span>
                                </div>
                                {hasSubmission?.reviewRemarks && (
                                  <div className="mt-3">
                                    <p className="text-xs font-medium text-red-900 dark:text-red-100 mb-1">Manager's Feedback:</p>
                                    <p className="text-sm text-red-700 dark:text-red-300 bg-white dark:bg-gray-900 p-2 rounded border border-red-300">
                                      {hasSubmission.reviewRemarks}
                                    </p>
                                  </div>
                                )}
                                <p className="text-xs text-red-600 dark:text-red-400 mt-3">
                                  Review your previous submission below, then click "Clear & Resubmit" to try again.
                                </p>
                              </div>

                              {/* Rejected Submission Details */}
                              <div className="p-4 rounded-lg border border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/50">
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                                  <Info className="h-4 w-4" />
                                  Your Previous Submission (Rejected)
                                </h4>

                                <div className="space-y-3">
                                  {/* Submission Date */}
                                  <div>
                                    <p className="text-xs text-gray-600 dark:text-gray-400">Submitted On:</p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                      {hasSubmission?.submittedAt && new Date(hasSubmission.submittedAt).toLocaleString('en-MY', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                    </p>
                                  </div>

                                  {/* Your Remarks */}
                                  {hasSubmission?.submissionRemarks && (
                                    <div>
                                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Your Remarks:</p>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 italic">
                                        {hasSubmission.submissionRemarks}
                                      </p>
                                    </div>
                                  )}

                                  {/* Uploaded Documents */}
                                  {hasSubmission?.documentPath && (
                                    <div>
                                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                                        Your Document{(() => {
                                          try {
                                            const paths = JSON.parse(hasSubmission.documentPath)
                                            return Array.isArray(paths) && paths.length > 1 ? 's' : ''
                                          } catch {
                                            return ''
                                          }
                                        })()}:
                                      </p>
                                      <div className="space-y-2">
                                        {(() => {
                                          try {
                                            // Try to parse as JSON array (multiple files)
                                            const paths = JSON.parse(hasSubmission.documentPath)
                                            if (Array.isArray(paths)) {
                                              return paths.map((docPath, index) => (
                                                <a
                                                  key={index}
                                                  href={docPath}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="flex items-center justify-between gap-2 bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors cursor-pointer group"
                                                >
                                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                                    <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                                    <span className="text-sm font-medium truncate text-gray-900 dark:text-gray-100">
                                                      {docPath.split('/').pop()}
                                                    </span>
                                                  </div>
                                                  <div className="flex items-center gap-1 flex-shrink-0">
                                                    <ExternalLink className="h-3 w-3 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    <Download className="h-3 w-3 text-blue-600" />
                                                  </div>
                                                </a>
                                              ))
                                            }
                                          } catch {
                                            // If parsing fails, treat as single file (legacy format)
                                            return (
                                              <a
                                                href={hasSubmission.documentPath}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between gap-2 bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors cursor-pointer group"
                                              >
                                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                                  <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                                  <span className="text-sm font-medium truncate text-gray-900 dark:text-gray-100">
                                                    {hasSubmission.documentPath.split('/').pop()}
                                                  </span>
                                                </div>
                                                <div className="flex items-center gap-1 flex-shrink-0">
                                                  <ExternalLink className="h-3 w-3 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                  <Download className="h-3 w-3 text-blue-600" />
                                                </div>
                                              </a>
                                            )
                                          }
                                        })()}
                                      </div>
                                    </div>
                                  )}

                                  {/* Rejected Date */}
                                  {hasSubmission?.reviewedAt && (
                                    <div>
                                      <p className="text-xs text-gray-600 dark:text-gray-400">Rejected On:</p>
                                      <p className="text-sm font-medium text-red-600 dark:text-red-400">
                                        {new Date(hasSubmission.reviewedAt).toLocaleString('en-MY', {
                                          year: 'numeric',
                                          month: 'short',
                                          day: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Clear & Resubmit Button */}
                              <Button
                                type="button"
                                onClick={() => hasSubmission && setUndoSubmissionDialog({ open: true, submissionId: hasSubmission.id })}
                                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white hover:shadow-lg hover:shadow-orange-500/50 hover:scale-105 active:scale-95 transition-all duration-200"
                                disabled={submitting}
                              >
                                <Undo2 className="h-4 w-4 mr-2" />
                                Clear & Resubmit
                              </Button>
                            </div>
                          )}

                          {!hasSubmission && (
                            <Button
                              type="button"
                              onClick={handleSubmitForApproval}
                              className="w-full bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:hover:shadow-none disabled:hover:scale-100 transition-all duration-200 ease-in-out"
                              disabled={submitting || !selectedFile.submittedToPIC}
                            >
                              {submitting ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                  Submitting...
                                </>
                              ) : !selectedFile.submittedToPIC ? (
                                <>
                                  <AlertCircle className="h-4 w-4 mr-2" />
                                  File Not Submitted
                                </>
                              ) : (
                                <>
                                  <Send className="h-4 w-4 mr-2" />
                                  Submit for Approval
                                </>
                              )}
                            </Button>
                          )}
                        </>
                      )
                    })()}
                  </form>
                    )
                  })()}
                </CardContent>
              </Card>

              {/* Current Stages */}
              <Card>
                <CardHeader>
                  <CardTitle>Current Stages</CardTitle>
                  <CardDescription>History of stage updates for this file</CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedFile.fileStages && selectedFile.fileStages.length > 0 ? (
                    <div className="space-y-3">
                      {/* Sort stages by sequenceOrder before displaying */}
                      {(() => {
                        const sortedStages = [...selectedFile.fileStages]
                          .sort((a, b) => (a.stage.sequenceOrder || 0) - (b.stage.sequenceOrder || 0))

                        // Find the latest completed stage (last in sequence with status "Completed")
                        const latestCompletedStageIndex = sortedStages.reduce((latestIndex, stage, index) => {
                          return stage.status === 'Completed' ? index : latestIndex
                        }, -1)

                        // Check if there are any approved submissions AFTER the latest completed stage
                        const hasApprovedStageAfter = latestCompletedStageIndex !== -1 && sortedStages.some((stage, index) => {
                          return index > latestCompletedStageIndex &&
                                 stage.submission?.status === 'approved'
                        })

                        // Can only undo if there are NO approved stages after this one
                        const canUndoLatestCompletedStage = !hasApprovedStageAfter

                        return sortedStages.map((stage, index) => {
                          const hasRejectedSubmission = stage.status === 'In Progress' && stage.submission?.status === 'rejected'
                          const isClickable = stage.status === 'Completed' || hasRejectedSubmission

                          return (
                          <div
                            key={stage.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border ${
                              hasRejectedSubmission ? 'border-red-300 dark:border-red-800 cursor-pointer hover:border-red-500 transition-colors' :
                              stage.status === 'Completed' ? 'border-border cursor-pointer hover:border-green-400 transition-colors' :
                              'border-border'
                            }`}
                            onClick={() => isClickable && setStageDetailDialog({ open: true, stage })}
                          >
                            <div className={`mt-0.5 rounded-full p-1 ${
                              stage.status === 'Completed' ? 'bg-green-100 text-green-600' :
                              stage.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                              stage.status === 'Overdue' ? 'bg-red-100 text-red-600' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {stage.status === 'Completed' ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <AlertCircle className="h-4 w-4" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-foreground">{stage.stage.stageName}</h4>
                                    {isClickable && (
                                      <Eye className="h-3 w-3 text-muted-foreground" />
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {stage.completedDate ? new Date(stage.completedDate).toLocaleDateString('en-MY') :
                                     stage.startDate ? new Date(stage.startDate).toLocaleDateString('en-MY') :
                                     'No date'}
                                  </p>
                                  {stage.remarks && (
                                    <p className="text-sm text-muted-foreground mt-2 italic">
                                      {stage.remarks}
                                    </p>
                                  )}
                                  {hasRejectedSubmission && (
                                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                      <XCircle className="h-3 w-3" />
                                      Rejected - Click to view reason
                                    </p>
                                  )}
                                  {stage.status === 'Completed' && stage.submission && (
                                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                      <CheckCircle2 className="h-3 w-3" />
                                      Click to view details
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className="text-xs">
                                    {stage.status}
                                  </Badge>
                                  {/* Show undo button ONLY for the latest completed stage if no approved stages after it */}
                                  {stage.status === 'Completed' && index === latestCompletedStageIndex && canUndoLatestCompletedStage && (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setUndoStageDialog({ open: true, fileStageId: stage.id })
                                      }}
                                      className="h-6 w-6 p-0 text-orange-600 hover:text-orange-700 hover:bg-orange-50 cursor-pointer"
                                      title="Undo this completed stage"
                                    >
                                      <Undo2 className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          )
                        })
                      })()}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ListChecks className="mx-auto h-10 w-10 text-muted-foreground/50" />
                      <p className="mt-2 text-sm text-muted-foreground">No stages added yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="pt-12 pb-12">
                <div className="text-center">
                  <ArrowRight className="mx-auto h-12 w-12 text-muted-foreground/50" />
                  <h3 className="mt-4 text-lg font-semibold text-foreground">No file selected</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Select a file from the list to update its stages
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Clear & Resubmit Dialog */}
      <AlertDialog open={undoSubmissionDialog.open} onOpenChange={(open) => setUndoSubmissionDialog({ open, submissionId: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Undo2 className="h-5 w-5 text-orange-600" />
              Clear & Resubmit?
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 pt-2">
                <p>This will clear your current submission and allow you to upload new documents with updated remarks.</p>
                <p className="text-sm font-medium">Ready to start fresh?</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmUndoSubmission}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 hover:shadow-lg hover:shadow-orange-500/50 hover:scale-105 active:scale-95 transition-all duration-200"
            >
              {submitting ? "Clearing..." : "Yes, Clear & Resubmit"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Undo Complete Stage Dialog */}
      <AlertDialog open={undoStageDialog.open} onOpenChange={(open) => setUndoStageDialog({ open, fileStageId: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Undo2 className="h-5 w-5 text-orange-600" />
              Undo Completed Stage?
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p>This action will:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Revert this stage to &quot;In Progress&quot;</li>
                  <li>Delete all next stages (if any)</li>
                  <li>Remove stage submissions</li>
                </ul>
                <p className="text-sm font-medium pt-2">You will need to complete this stage again. Do you want to continue?</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmUndoCompleteStage}
              disabled={submitting}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {submitting ? "Undoing..." : "Yes, Undo Stage"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Stage Detail Dialog */}
      <Dialog open={stageDetailDialog.open} onOpenChange={(open) => setStageDetailDialog({ open, stage: null })}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {stageDetailDialog.stage?.status === 'Completed' ? (
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              ) : stageDetailDialog.stage?.submission?.status === 'rejected' ? (
                <XCircle className="h-6 w-6 text-red-600" />
              ) : (
                <Info className="h-6 w-6 text-blue-600" />
              )}
              Stage Details
            </DialogTitle>
            <DialogDescription>
              {stageDetailDialog.stage?.status === 'Completed'
                ? 'View submission and completion details for this stage'
                : stageDetailDialog.stage?.submission?.status === 'rejected'
                ? 'This submission was rejected - view rejection details below'
                : 'View stage information'}
            </DialogDescription>
          </DialogHeader>

          {stageDetailDialog.stage && (
            <div className="space-y-6 pt-4">
              {/* Rejection Warning (for rejected In Progress stages) */}
              {stageDetailDialog.stage.status === 'In Progress' && stageDetailDialog.stage.submission?.status === 'rejected' && (
                <div className="bg-red-50 dark:bg-red-950/20 border-2 border-red-500 dark:border-red-800 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <XCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-red-900 dark:text-red-100 text-lg mb-2">
                        Submission Rejected by Manager
                      </h4>
                      <p className="text-sm text-red-800 dark:text-red-200 mb-3">
                        Your submission for this stage was rejected. Please review the feedback below, make necessary corrections, and resubmit.
                      </p>
                      {stageDetailDialog.stage.submission.reviewRemarks && (
                        <div className="bg-white dark:bg-gray-900 rounded border border-red-300 dark:border-red-800 p-3">
                          <p className="text-xs font-medium text-red-900 dark:text-red-100 mb-1">Manager's Feedback:</p>
                          <p className="text-sm text-red-800 dark:text-red-200">
                            {stageDetailDialog.stage.submission.reviewRemarks}
                          </p>
                        </div>
                      )}
                      {stageDetailDialog.stage.submission.reviewedAt && (
                        <p className="text-xs text-red-700 dark:text-red-300 mt-2">
                          Rejected on: {new Date(stageDetailDialog.stage.submission.reviewedAt).toLocaleString('en-MY', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      )}
                      <div className="mt-3 pt-3 border-t border-red-300 dark:border-red-800">
                        <p className="text-sm font-medium text-red-900 dark:text-red-100 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          Action Required: Use the "Undo Rejection" button in the form to resubmit with corrections
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Stage Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg border-b pb-2">{stageDetailDialog.stage.stage.stageName}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Stage Code</p>
                    <p className="font-medium">{stageDetailDialog.stage.stage.stageCode}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Category</p>
                    <Badge variant="outline">{stageDetailDialog.stage.stage.category}</Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Badge className={
                      stageDetailDialog.stage.status === 'Completed' ? 'bg-green-500' :
                      stageDetailDialog.stage.status === 'In Progress' && stageDetailDialog.stage.submission?.status === 'rejected' ? 'bg-red-500' :
                      stageDetailDialog.stage.status === 'In Progress' ? 'bg-blue-500' :
                      'bg-gray-500'
                    }>
                      {stageDetailDialog.stage.status}
                      {stageDetailDialog.stage.submission?.status === 'rejected' && ' (Rejected)'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Sequence Order</p>
                    <p className="font-medium">#{stageDetailDialog.stage.stage.sequenceOrder}</p>
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Important Dates
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {stageDetailDialog.stage.startDate && (
                    <div>
                      <p className="text-muted-foreground">Start Date</p>
                      <p className="font-medium">
                        {new Date(stageDetailDialog.stage.startDate).toLocaleString('en-MY', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                  {stageDetailDialog.stage.completedDate && (
                    <div>
                      <p className="text-muted-foreground">Completed Date</p>
                      <p className="font-medium text-green-600">
                        {new Date(stageDetailDialog.stage.completedDate).toLocaleString('en-MY', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Submission Details */}
              {stageDetailDialog.stage.submission && (
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Submission Information
                  </h4>

                  <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-900 space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Submission Status</p>
                        <Badge className={
                          stageDetailDialog.stage.submission.status === 'approved' ? 'bg-green-600' :
                          stageDetailDialog.stage.submission.status === 'rejected' ? 'bg-red-600' :
                          'bg-yellow-600'
                        }>
                          {stageDetailDialog.stage.submission.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Submitted Date</p>
                        <p className="font-medium">
                          {new Date(stageDetailDialog.stage.submission.submittedAt).toLocaleString('en-MY', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>

                    {stageDetailDialog.stage.submission.submissionRemarks && (
                      <div>
                        <p className="text-muted-foreground text-sm mb-1">Your Remarks</p>
                        <p className="text-sm bg-white dark:bg-gray-900 p-3 rounded border">
                          {stageDetailDialog.stage.submission.submissionRemarks}
                        </p>
                      </div>
                    )}

                    {stageDetailDialog.stage.submission.documentPath && (
                      <div>
                        <p className="text-muted-foreground text-sm mb-1">
                          Uploaded Document{(() => {
                            try {
                              const paths = JSON.parse(stageDetailDialog.stage.submission.documentPath)
                              return Array.isArray(paths) && paths.length > 1 ? 's' : ''
                            } catch {
                              return ''
                            }
                          })()}
                        </p>
                        <div className="space-y-2">
                          {(() => {
                            try {
                              // Try to parse as JSON array (multiple files)
                              const paths = JSON.parse(stageDetailDialog.stage.submission.documentPath)
                              if (Array.isArray(paths)) {
                                return paths.map((docPath, index) => (
                                  <a
                                    key={index}
                                    href={docPath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between gap-2 bg-white dark:bg-gray-900 p-3 rounded border hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors cursor-pointer group"
                                  >
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                      <span className="text-sm font-medium truncate">{docPath.split('/').pop()}</span>
                                    </div>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                      <ExternalLink className="h-4 w-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                      <Download className="h-4 w-4 text-blue-600" />
                                    </div>
                                  </a>
                                ))
                              }
                            } catch {
                              // If parsing fails, treat as single file (legacy format)
                              return (
                                <a
                                  href={stageDetailDialog.stage.submission.documentPath}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-between gap-2 bg-white dark:bg-gray-900 p-3 rounded border hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors cursor-pointer group"
                                >
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                    <span className="text-sm font-medium truncate">{stageDetailDialog.stage.submission.documentPath.split('/').pop()}</span>
                                  </div>
                                  <div className="flex items-center gap-1 flex-shrink-0">
                                    <ExternalLink className="h-4 w-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <Download className="h-4 w-4 text-blue-600" />
                                  </div>
                                </a>
                              )
                            }
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Review Details (if approved/rejected) */}
              {stageDetailDialog.stage.submission && (stageDetailDialog.stage.submission.status === 'approved' || stageDetailDialog.stage.submission.status === 'rejected') && (
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Manager Review
                  </h4>

                  <div className={`p-4 rounded-lg border space-y-3 ${
                    stageDetailDialog.stage.submission.status === 'approved'
                      ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900'
                      : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900'
                  }`}>
                    {stageDetailDialog.stage.submission.reviewedAt && (
                      <div>
                        <p className="text-muted-foreground text-sm">Reviewed Date</p>
                        <p className="font-medium text-sm">
                          {new Date(stageDetailDialog.stage.submission.reviewedAt).toLocaleString('en-MY', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    )}

                    {stageDetailDialog.stage.submission.reviewRemarks && (
                      <div>
                        <p className="text-muted-foreground text-sm mb-1">Manager Feedback</p>
                        <p className="text-sm bg-white dark:bg-gray-900 p-3 rounded border">
                          {stageDetailDialog.stage.submission.reviewRemarks}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Stage Remarks */}
              {stageDetailDialog.stage.remarks && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Stage Remarks</h4>
                  <p className="text-sm bg-gray-50 dark:bg-gray-900 p-3 rounded border italic">
                    {stageDetailDialog.stage.remarks}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}