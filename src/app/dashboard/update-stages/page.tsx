'use client'

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { FolderOpen, Search, Calendar, User, ListChecks, ArrowRight, CheckCircle2, AlertCircle, Info, ChevronDown, ChevronUp } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface File {
  id: number
  refNumber: string
  fileType: string
  fileStatus: string
  pic: string | null
  client: {
    id: number
    name: string
  }
  dof: string | null
  fileStages: FileStage[]
}

interface FileStage {
  id: number
  stageName: string
  date: string | null
  status: string
  remarks: string | null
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

  // Form state
  const [formData, setFormData] = useState({
    stageId: "",
    date: new Date().toISOString().split('T')[0],
    status: "Completed",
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
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to fetch files",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch files",
        variant: "destructive"
      })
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

  // Get available stages for selected file (filter by file type and category)
  const getAvailableStages = () => {
    if (!selectedFile) return stageMasters

    return stageMasters.filter(stage => {
      // If stage has a specific fileType requirement, check if it matches
      if (stage.fileType && stage.fileType !== selectedFile.fileType) {
        return false
      }
      return true
    })
  }

  async function handleUpdateStage(e: React.FormEvent) {
    e.preventDefault()

    if (!selectedFile || !formData.stageId) {
      toast({
        title: "Error",
        description: "Please select a file and stage",
        variant: "destructive"
      })
      return
    }

    try {
      setSubmitting(true)

      const response = await fetch(`/api/files/${selectedFile.id}/stages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          stageId: parseInt(formData.stageId),
          date: formData.date,
          status: formData.status,
          remarks: formData.remarks || null
        })
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Success",
          description: "Stage updated successfully",
        })

        // Reset form
        setFormData({
          stageId: "",
          date: new Date().toISOString().split('T')[0],
          status: "Completed",
          remarks: ""
        })

        // Refresh files
        fetchMyFiles()

        // Update selected file
        const updatedFile = files.find(f => f.id === selectedFile.id)
        if (updatedFile) {
          setSelectedFile(updatedFile)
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
          <Card>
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
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredFiles.length > 0 ? (
                  filteredFiles.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => setSelectedFile(file)}
                      className={`w-full text-left p-4 rounded-lg border transition-all ${
                        selectedFile?.id === file.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">{file.refNumber}</h3>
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
                              {file.fileStages[0]?.stageName || 'N/A'}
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
                  <CardTitle>Add New Stage</CardTitle>
                  <CardDescription>Update the file progress by adding a new stage</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateStage} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="stage">Stage *</Label>
                      <Select
                        value={formData.stageId}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, stageId: value }))}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a stage" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                          {getAvailableStages().length > 0 ? (
                            getAvailableStages().map((stage) => (
                              <SelectItem key={stage.id} value={stage.id.toString()}>
                                <div className="flex flex-col py-1">
                                  <span className="font-medium">{stage.stageName}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {stage.category} {stage.fileType ? `• ${stage.fileType}` : ''} • Order: {stage.sequenceOrder}
                                  </span>
                                  {stage.stageDescription && (
                                    <span className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                      {stage.stageDescription}
                                    </span>
                                  )}
                                </div>
                              </SelectItem>
                            ))
                          ) : (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                              No stages available for this file type
                            </div>
                          )}
                        </SelectContent>
                      </Select>

                      {/* Show selected stage description */}
                      {formData.stageId && (
                        <div className="mt-2 p-3 bg-muted rounded-lg">
                          {(() => {
                            const selectedStage = stageMasters.find(s => s.id.toString() === formData.stageId)
                            if (!selectedStage) return null

                            return (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-sm">{selectedStage.stageName}</h4>
                                  <Badge variant="outline" className="text-xs">
                                    {selectedStage.category}
                                  </Badge>
                                </div>
                                {selectedStage.stageDescription && (
                                  <p className="text-xs text-muted-foreground">
                                    {selectedStage.stageDescription}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>Sequence: {selectedStage.sequenceOrder}</span>
                                  {selectedStage.fileType && (
                                    <>
                                      <span>•</span>
                                      <span>File Type: {selectedStage.fileType}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            )
                          })()}
                        </div>
                      )}
                    </div>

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

                    <div className="space-y-2">
                      <Label htmlFor="status">Status *</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                          <SelectItem value="Overdue">Overdue</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="remarks">Remarks (Optional)</Label>
                      <Textarea
                        id="remarks"
                        placeholder="Add any notes or comments about this stage..."
                        value={formData.remarks}
                        onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                        rows={3}
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={submitting}>
                      {submitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Updating...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Update Stage
                        </>
                      )}
                    </Button>
                  </form>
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
                      {selectedFile.fileStages.map((stage, index) => (
                        <div
                          key={stage.id}
                          className="flex items-start gap-3 p-3 rounded-lg border border-border"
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
                            <div className="flex items-start justify-between">
                              <h4 className="font-medium text-foreground">{stage.stageName}</h4>
                              <Badge variant="outline" className="text-xs">
                                {stage.status}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {stage.date ? new Date(stage.date).toLocaleDateString('en-MY') : 'No date'}
                            </p>
                            {stage.remarks && (
                              <p className="text-sm text-muted-foreground mt-2 italic">
                                {stage.remarks}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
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
    </div>
  )
}
