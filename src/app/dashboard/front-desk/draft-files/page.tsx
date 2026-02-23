'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  RefreshCw,
  CheckCircle,
  Clock,
  User,
  Phone,
  Mail,
  Calendar,
  Loader2,
  AlertCircle
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { toast } from "sonner"

interface DraftFile {
  id: number
  clientId: number
  clientName: string
  clientPhone: string
  clientEmail: string
  fileType: string
  createdAt: string
  picId: number
  picName: string
  totalQuotation: number
  itemCount: number
}

interface LawFirm {
  id: number
  name: string
}

interface Branch {
  id: number
  name: string
  lawFirmId: number
}


export default function DraftFilesPage() {
  const [draftFiles, setDraftFiles] = useState<DraftFile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [fileTypeFilter, setFileTypeFilter] = useState<string>('all')

  // Finalize dialog
  const [selectedFile, setSelectedFile] = useState<DraftFile | null>(null)
  const [showFinalizeDialog, setShowFinalizeDialog] = useState(false)
  const [finalizing, setFinalizing] = useState(false)

  // Law firm & branch selection for ref number
  const [lawFirms, setLawFirms] = useState<LawFirm[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [selectedLawFirmId, setSelectedLawFirmId] = useState<string>('')
  const [selectedBranchId, setSelectedBranchId] = useState<string>('')
  const [managerInitials, setManagerInitials] = useState<string>('')
  const [generatedRefNumber, setGeneratedRefNumber] = useState<string>('')

  // Fetch draft files
  const fetchDraftFiles = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search: searchQuery,
        fileType: fileTypeFilter
      })

      const response = await fetch(`/api/files/draft?${params}`)
      const result = await response.json()

      if (result.success) {
        setDraftFiles(result.data)
      } else {
        console.error('Error fetching draft files:', result.error)
        toast.error('Failed to load draft files')
      }
    } catch (error) {
      console.error('Error fetching draft files:', error)
      toast.error('Failed to load draft files')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, fileTypeFilter])

  // Fetch law firms on mount
  useEffect(() => {
    const fetchLawFirms = async () => {
      try {
        const response = await fetch('/api/law-firms')
        const result = await response.json()
        if (result.success) {
          setLawFirms(result.data)
        }
      } catch (error) {
        console.error('Error fetching law firms:', error)
      }
    }
    fetchLawFirms()
  }, [])

  // Fetch branches when law firm changes
  useEffect(() => {
    const fetchBranches = async () => {
      if (!selectedLawFirmId) {
        setBranches([])
        return
      }
      try {
        const response = await fetch(`/api/branches?lawFirmId=${selectedLawFirmId}`)
        const result = await response.json()
        if (result.success) {
          setBranches(result.data)
        }
      } catch (error) {
        console.error('Error fetching branches:', error)
      }
    }
    fetchBranches()
  }, [selectedLawFirmId])

  // Generate ref number preview when branch and initials change
  useEffect(() => {
    const generateRefNumber = async () => {
      if (!selectedBranchId || !selectedFile) {
        setGeneratedRefNumber('')
        return
      }
      try {
        const params = new URLSearchParams({
          branchId: selectedBranchId,
          fileType: selectedFile.fileType,
          ...(managerInitials && { managerInitials })
        })

        const response = await fetch(`/api/files/generate-ref-number?${params}`)
        const result = await response.json()
        if (result.success) {
          setGeneratedRefNumber(result.data.refNumber)
        }
      } catch (error) {
        console.error('Error generating ref number:', error)
      }
    }
    generateRefNumber()
  }, [selectedBranchId, selectedFile, managerInitials])

  useEffect(() => {
    fetchDraftFiles()
  }, [fetchDraftFiles])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDraftFiles()
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery, fetchDraftFiles])

  // Open finalize dialog
  const handleOpenFinalizeDialog = (file: DraftFile) => {
    setSelectedFile(file)
    setSelectedLawFirmId('')
    setSelectedBranchId('')
    setManagerInitials('')
    setGeneratedRefNumber('')
    setShowFinalizeDialog(true)
  }

  // Finalize file
  const handleFinalizeFile = async () => {
    if (!selectedFile || !selectedBranchId) {
      toast.error('Please select a branch')
      return
    }

    if (!managerInitials.trim()) {
      toast.error('Please enter manager initials')
      return
    }

    setFinalizing(true)
    try {
      const response = await fetch(`/api/files/draft/${selectedFile.id}/finalize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchId: parseInt(selectedBranchId),
          lawFirmId: parseInt(selectedLawFirmId),
          managerInitials: managerInitials.trim().toUpperCase()
        })
      })

      const result = await response.json()
      if (result.success) {
        toast.success(`File finalized! Ref: ${result.data.refNumber}`)
        setShowFinalizeDialog(false)
        fetchDraftFiles()
      } else {
        toast.error(result.error || 'Failed to finalize file')
      }
    } catch (error) {
      console.error('Error finalizing file:', error)
      toast.error('Failed to finalize file')
    } finally {
      setFinalizing(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Draft Files</h1>
          <p className="text-muted-foreground">Review and finalize draft files from PIC quotations</p>
        </div>
        <Button onClick={() => fetchDraftFiles()} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Info Card */}
      <Card>
        <CardContent className="flex items-start gap-3 py-4">
          <AlertCircle className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">Draft Files Pending Finalization</p>
            <p className="text-sm text-muted-foreground mt-1">
              These files were created by PIC when generating quotations for new clients.
              Review the details and assign a proper reference number to activate the file.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Draft Files</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by client name, phone, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="File Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="SPA">SPA</SelectItem>
                <SelectItem value="LOAN">LOAN</SelectItem>
                <SelectItem value="POT">POT</SelectItem>
                <SelectItem value="POC">POC</SelectItem>
                <SelectItem value="Litigation">Litigation</SelectItem>
                <SelectItem value="Developer">Developer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Draft Files Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Draft Files</CardTitle>
          <CardDescription>
            {draftFiles.length} draft file(s) waiting for finalization
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : draftFiles.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>File Type</TableHead>
                    <TableHead>Created By</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Quotation</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {draftFiles.map((file) => (
                    <TableRow key={file.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{file.clientName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {file.clientPhone && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              {file.clientPhone}
                            </div>
                          )}
                          {file.clientEmail && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Mail className="w-3 h-3" />
                              {file.clientEmail}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{file.fileType}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{file.picName}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {formatDate(file.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p className="font-medium">{formatCurrency(file.totalQuotation)}</p>
                          <p className="text-xs text-muted-foreground">{file.itemCount} item(s)</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => handleOpenFinalizeDialog(file)}
                          className="gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Finalize
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No draft files pending</p>
              <p className="text-sm">All files have been finalized</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Finalize Dialog */}
      <Dialog open={showFinalizeDialog} onOpenChange={setShowFinalizeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Finalize Draft File</DialogTitle>
            <DialogDescription>
              Assign a reference number to activate this file
            </DialogDescription>
          </DialogHeader>

          {selectedFile && (
            <div className="space-y-4">
              {/* File Info */}
              <div className="p-3 bg-muted/50 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Client:</span>
                  <span className="font-medium">{selectedFile.clientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">File Type:</span>
                  <Badge variant="secondary">{selectedFile.fileType}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Quotation:</span>
                  <span className="font-medium">{formatCurrency(selectedFile.totalQuotation)}</span>
                </div>
              </div>

              {/* Law Firm Selection */}
              <div>
                <Label className="text-sm">Law Firm *</Label>
                <Select value={selectedLawFirmId} onValueChange={(val) => { setSelectedLawFirmId(val); setSelectedBranchId('') }}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select law firm" />
                  </SelectTrigger>
                  <SelectContent>
                    {lawFirms.map((firm) => (
                      <SelectItem key={firm.id} value={firm.id.toString()}>{firm.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Branch Selection */}
              <div>
                <Label className="text-sm">Branch *</Label>
                <Select
                  value={selectedBranchId}
                  onValueChange={setSelectedBranchId}
                  disabled={!selectedLawFirmId}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder={selectedLawFirmId ? "Select branch" : "Select law firm first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id.toString()}>{branch.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Manager Initials Input */}
              <div>
                <Label className="text-sm">Manager Initials *</Label>
                <Input
                  value={managerInitials}
                  onChange={(e) => setManagerInitials(e.target.value.toUpperCase())}
                  placeholder="e.g. IAM, QIST, VIE"
                  maxLength={10}
                  className="mt-1 font-mono uppercase"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Initials will be added at the end of reference number
                </p>
              </div>

              {/* Generated Ref Number Preview */}
              {generatedRefNumber && (
                <div className="p-3 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-xs text-green-600 dark:text-green-400 mb-1">Generated Reference Number:</p>
                  <p className="font-mono font-bold text-green-800 dark:text-green-200">{generatedRefNumber}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowFinalizeDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleFinalizeFile}
              disabled={finalizing || !selectedBranchId || !managerInitials.trim()}
            >
              {finalizing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
              Finalize File
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
