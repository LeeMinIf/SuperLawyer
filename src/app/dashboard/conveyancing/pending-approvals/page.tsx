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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Clock, CheckCircle2, XCircle, FileText, User, Calendar, AlertTriangle, Search, Filter, ChevronDown, ChevronUp } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface PendingSubmission {
  id: number
  fileStageId: number
  fileId: number
  submittedBy: number
  documentPath: string | null
  submissionRemarks: string | null
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
  file: {
    refNumber: string
    fileType: string
    client: {
      name: string
    }
  }
  stage: {
    stageName: string
    stageCode: string
    sequenceOrder: number
  }
  submitter: {
    name: string
  }
  daysWaiting: number
  isUrgent: boolean
}

export default function PendingApprovalsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { toast } = useToast()

  const [submissions, setSubmissions] = useState<PendingSubmission[]>([])
  const [filteredSubmissions, setFilteredSubmissions] = useState<PendingSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'urgent'>('pending')

  // Modal state
  const [selectedSubmission, setSelectedSubmission] = useState<PendingSubmission | null>(null)
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject'>('approve')
  const [reviewRemarks, setReviewRemarks] = useState("")

  // Document expansion state (track which submissions have expanded docs)
  const [expandedDocs, setExpandedDocs] = useState<Set<number>>(new Set())
  const [modalDocsExpanded, setModalDocsExpanded] = useState(false)

  // Stats
  const [stats, setStats] = useState({
    totalPending: 0,
    urgentCount: 0,
    todayCount: 0
  })

  // Redirect if not authenticated or not Manager Convey
  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push('/login')
      return
    }

    const userRole = session.user.role
    const userDepartment = session.user.department

    // Allow Manager in Conveyancing department, Admin, or SuperAdmin
    const isAuthorized =
      (userRole === 'Manager' && userDepartment === 'Conveyancing') ||
      userRole === 'Admin' ||
      userRole === 'SuperAdmin'

    if (!isAuthorized) {
      router.push('/dashboard')
      return
    }
  }, [session, status, router])

  // Fetch pending submissions
  useEffect(() => {
    const userRole = session?.user?.role
    const userDepartment = session?.user?.department

    // Allow Manager in Conveyancing department, Admin, or SuperAdmin
    const isAuthorized =
      (userRole === 'Manager' && userDepartment === 'Conveyancing') ||
      userRole === 'Admin' ||
      userRole === 'SuperAdmin'

    if (isAuthorized) {
      fetchPendingSubmissions()
    }
  }, [session])

  // Filter submissions based on search and filter
  useEffect(() => {
    let filtered = submissions

    // Apply status filter
    if (filterStatus === 'pending') {
      filtered = filtered.filter(s => s.status === 'pending')
    } else if (filterStatus === 'urgent') {
      filtered = filtered.filter(s => s.isUrgent && s.status === 'pending')
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(s =>
        s.file.refNumber.toLowerCase().includes(query) ||
        s.file.client.name.toLowerCase().includes(query) ||
        s.stage.stageName.toLowerCase().includes(query) ||
        s.submitter.name.toLowerCase().includes(query)
      )
    }

    setFilteredSubmissions(filtered)
  }, [submissions, searchQuery, filterStatus])

  async function fetchPendingSubmissions() {
    try {
      setLoading(true)
      const response = await fetch('/api/stages/pending')
      const data = await response.json()

      if (data.success) {
        setSubmissions(data.data.submissions)

        // Calculate stats
        const pending = data.data.submissions.filter((s: PendingSubmission) => s.status === 'pending')
        const urgent = pending.filter((s: PendingSubmission) => s.isUrgent)
        const today = pending.filter((s: PendingSubmission) => {
          const submitDate = new Date(s.submittedAt)
          const todayDate = new Date()
          return submitDate.toDateString() === todayDate.toDateString()
        })

        setStats({
          totalPending: pending.length,
          urgentCount: urgent.length,
          todayCount: today.length
        })
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to fetch pending submissions",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch pending submissions",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  function openApprovalModal(submission: PendingSubmission, action: 'approve' | 'reject') {
    setSelectedSubmission(submission)
    setApprovalAction(action)
    setReviewRemarks("")
    setModalDocsExpanded(false) // Reset modal docs to collapsed
    setShowApprovalModal(true)
  }

  async function handleApprovalSubmit() {
    if (!selectedSubmission) return

    if (approvalAction === 'reject' && !reviewRemarks.trim()) {
      toast({
        title: "Remarks Required",
        description: "Please provide a reason for rejection",
        variant: "destructive"
      })
      return
    }

    try {
      setProcessing(true)

      const response = await fetch(`/api/stages/${selectedSubmission.id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: approvalAction,
          reviewRemarks: reviewRemarks.trim() || null
        })
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Success",
          description: `Submission ${approvalAction === 'approve' ? 'approved' : 'rejected'} successfully`,
        })

        // Refresh the list
        await fetchPendingSubmissions()

        // Close modal
        setShowApprovalModal(false)
        setSelectedSubmission(null)
        setReviewRemarks("")
      } else {
        toast({
          title: "Error",
          description: data.error || `Failed to ${approvalAction} submission`,
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${approvalAction} submission`,
        variant: "destructive"
      })
    } finally {
      setProcessing(false)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading pending approvals...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Pending Stage Approvals</h1>
        <p className="text-muted-foreground">
          Review and approve stage submissions from PIC Convey
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPending}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting your review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.urgentCount}</div>
            <p className="text-xs text-muted-foreground">
              Waiting 3+ days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayCount}</div>
            <p className="text-xs text-muted-foreground">
              Submitted today
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by file ref, client, stage, or PIC name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'pending' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('pending')}
                size="sm"
              >
                <Filter className="h-4 w-4 mr-2" />
                Pending Only
              </Button>
              <Button
                variant={filterStatus === 'urgent' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('urgent')}
                size="sm"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Urgent
              </Button>
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('all')}
                size="sm"
              >
                All
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Submissions List */}
      <div className="space-y-4">
        {filteredSubmissions.length > 0 ? (
          filteredSubmissions.map((submission) => (
            <Card key={submission.id} className={submission.isUrgent ? 'border-red-300 dark:border-red-800' : ''}>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  {/* Left Side - Submission Info */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{submission.file.refNumber}</h3>
                          <Badge variant="outline">{submission.file.fileType}</Badge>
                          {submission.isUrgent && (
                            <Badge variant="destructive" className="gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              Urgent
                            </Badge>
                          )}
                          <Badge
                            variant={
                              submission.status === 'pending' ? 'secondary' :
                              submission.status === 'approved' ? 'default' : 'destructive'
                            }
                          >
                            {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{submission.file.client.name}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Stage:</span>
                        <span>
                          <Badge variant="outline" className="mr-2">#{submission.stage.sequenceOrder}</Badge>
                          {submission.stage.stageName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Submitted by:</span>
                        <span>{submission.submitter.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Waiting:</span>
                        <span className={submission.daysWaiting >= 3 ? 'text-red-600 font-medium' : ''}>
                          {submission.daysWaiting} day{submission.daysWaiting !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Submitted:</span>
                        <span>{new Date(submission.submittedAt).toLocaleDateString('en-MY')}</span>
                      </div>
                    </div>

                    {submission.submissionRemarks && (
                      <div className="p-3 rounded-lg bg-muted">
                        <p className="text-sm font-medium mb-1">PIC Remarks:</p>
                        <p className="text-sm text-muted-foreground italic">{submission.submissionRemarks}</p>
                      </div>
                    )}

                    {submission.documentPath && (() => {
                      const isExpanded = expandedDocs.has(submission.id)
                      let docPaths: string[] = []
                      let docCount = 0

                      try {
                        const parsed = JSON.parse(submission.documentPath)
                        if (Array.isArray(parsed)) {
                          docPaths = parsed
                          docCount = parsed.length
                        } else {
                          docPaths = [submission.documentPath]
                          docCount = 1
                        }
                      } catch {
                        docPaths = [submission.documentPath]
                        docCount = 1
                      }

                      return (
                        <div className="space-y-2">
                          {/* Collapsible Header */}
                          <button
                            onClick={() => {
                              const newExpanded = new Set(expandedDocs)
                              if (isExpanded) {
                                newExpanded.delete(submission.id)
                              } else {
                                newExpanded.add(submission.id)
                              }
                              setExpandedDocs(newExpanded)
                            }}
                            className="flex items-center gap-2 text-sm font-medium hover:text-blue-600 transition-colors"
                          >
                            <FileText className="h-4 w-4 text-blue-600" />
                            <span>
                              {docCount} Document{docCount > 1 ? 's' : ''} Uploaded
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-blue-600" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-blue-600" />
                            )}
                          </button>

                          {/* Collapsible Content */}
                          {isExpanded && (
                            <div className="space-y-1 pl-6 animate-in slide-in-from-top-2">
                              {docPaths.map((docPath, index) => (
                                <a
                                  key={index}
                                  href={docPath}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                                >
                                  <FileText className="h-3 w-3" />
                                  {docPath.split('/').pop()}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })()}
                  </div>

                  {/* Right Side - Actions */}
                  {submission.status === 'pending' && (
                    <div className="flex md:flex-col gap-2">
                      <Button
                        onClick={() => openApprovalModal(submission, 'approve')}
                        className="bg-green-600 hover:bg-green-700 hover:shadow-lg hover:shadow-green-500/50 hover:scale-105 active:scale-95 transition-all duration-200 flex-1 md:flex-none"
                        disabled={processing}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => openApprovalModal(submission, 'reject')}
                        className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white hover:shadow-lg hover:shadow-red-500/50 hover:scale-105 active:scale-95 transition-all duration-200 flex-1 md:flex-none border-0"
                        disabled={processing}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No Pending Approvals</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {searchQuery || filterStatus !== 'pending'
                    ? 'No submissions match your filters'
                    : 'All stage submissions have been reviewed'}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Approval/Rejection Modal */}
      <Dialog open={showApprovalModal} onOpenChange={setShowApprovalModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {approvalAction === 'approve' ? 'Approve Submission' : 'Reject Submission'}
            </DialogTitle>
            <DialogDescription>
              {selectedSubmission && (
                <span>
                  {selectedSubmission.file.refNumber} - Stage #{selectedSubmission.stage.sequenceOrder}: {selectedSubmission.stage.stageName}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Show uploaded documents */}
            {selectedSubmission?.documentPath && (() => {
              let docPaths: string[] = []
              let docCount = 0

              try {
                const parsed = JSON.parse(selectedSubmission.documentPath)
                if (Array.isArray(parsed)) {
                  docPaths = parsed
                  docCount = parsed.length
                } else {
                  docPaths = [selectedSubmission.documentPath]
                  docCount = 1
                }
              } catch {
                docPaths = [selectedSubmission.documentPath]
                docCount = 1
              }

              return (
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 space-y-2">
                  {/* Collapsible Header */}
                  <button
                    onClick={() => setModalDocsExpanded(!modalDocsExpanded)}
                    className="flex items-center gap-2 text-sm font-medium hover:text-blue-700 transition-colors w-full"
                  >
                    <FileText className="h-4 w-4 text-blue-600" />
                    <span>
                      {docCount} Document{docCount > 1 ? 's' : ''} Uploaded
                    </span>
                    {modalDocsExpanded ? (
                      <ChevronUp className="h-4 w-4 text-blue-600 ml-auto" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-blue-600 ml-auto" />
                    )}
                  </button>

                  {/* Collapsible Content */}
                  {modalDocsExpanded && (
                    <div className="space-y-1 animate-in slide-in-from-top-2">
                      {docPaths.map((docPath, index) => (
                        <a
                          key={index}
                          href={docPath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:underline bg-white dark:bg-gray-900 p-2 rounded"
                        >
                          <FileText className="h-3 w-3" />
                          {docPath.split('/').pop()}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}

            <div className="space-y-2">
              <Label htmlFor="reviewRemarks">
                {approvalAction === 'approve' ? 'Approval Notes (Optional)' : 'Rejection Reason (Required)'}
              </Label>
              <Textarea
                id="reviewRemarks"
                placeholder={
                  approvalAction === 'approve'
                    ? 'Add any notes for the PIC...'
                    : 'Explain why this submission is being rejected...'
                }
                value={reviewRemarks}
                onChange={(e) => setReviewRemarks(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowApprovalModal(false)}
              disabled={processing}
              className="hover:bg-gray-100 hover:scale-105 active:scale-95 transition-all duration-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApprovalSubmit}
              disabled={processing || (approvalAction === 'reject' && !reviewRemarks.trim())}
              className={
                approvalAction === 'approve'
                  ? 'bg-green-600 hover:bg-green-700 hover:shadow-lg hover:shadow-green-500/50 hover:scale-105 active:scale-95 transition-all duration-200'
                  : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white hover:shadow-lg hover:shadow-red-500/50 hover:scale-105 active:scale-95 transition-all duration-200 border-0'
              }
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  {approvalAction === 'approve' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Approve
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </>
                  )}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
