'use client'

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Clock, CheckCircle2, XCircle, FileText, User, AlertTriangle, Search, Shield } from "lucide-react"
import { toast } from "sonner"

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

export default function LitigationPendingApprovalsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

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

  // Stats
  const [stats, setStats] = useState({
    totalPending: 0,
    urgentCount: 0,
    todayCount: 0
  })

  // Redirect if not authenticated or not Manager Litigation
  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push('/login')
      return
    }

    const userRole = session.user.role
    const userDepartment = session.user.department

    const isAuthorized =
      (userRole === 'Manager' && userDepartment === 'Litigation') ||
      userRole === 'Admin' ||
      userRole === 'SuperAdmin'

    if (!isAuthorized) {
      toast.error("Access denied. Litigation managers only.")
      router.push('/dashboard')
      return
    }
  }, [session, status, router])

  // Fetch pending submissions
  useEffect(() => {
    const userRole = session?.user?.role
    const userDepartment = session?.user?.department

    const isAuthorized =
      (userRole === 'Manager' && userDepartment === 'Litigation') ||
      userRole === 'Admin' ||
      userRole === 'SuperAdmin'

    if (isAuthorized) {
      fetchPendingSubmissions()
    }
  }, [session])

  // Filter submissions based on search and filter
  useEffect(() => {
    let filtered = submissions

    if (filterStatus === 'pending') {
      filtered = filtered.filter(s => s.status === 'pending')
    } else if (filterStatus === 'urgent') {
      filtered = filtered.filter(s => s.isUrgent && s.status === 'pending')
    }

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
      // Use department filter for Litigation
      const response = await fetch('/api/stages/pending?department=Litigation')
      const data = await response.json()

      if (data.success) {
        setSubmissions(data.data.submissions || [])

        const pending = (data.data.submissions || []).filter((s: PendingSubmission) => s.status === 'pending')
        const urgent = pending.filter((s: PendingSubmission) => s.isUrgent)
        const today = pending.filter((s: PendingSubmission) => {
          const submittedDate = new Date(s.submittedAt).toDateString()
          const todayDate = new Date().toDateString()
          return submittedDate === todayDate
        })

        setStats({
          totalPending: pending.length,
          urgentCount: urgent.length,
          todayCount: today.length
        })
      }
    } catch (error) {
      console.error('Error fetching pending submissions:', error)
      toast.error('Failed to load pending submissions')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenApprovalModal = (submission: PendingSubmission, action: 'approve' | 'reject') => {
    setSelectedSubmission(submission)
    setApprovalAction(action)
    setReviewRemarks("")
    setShowApprovalModal(true)
  }

  const handleSubmitApproval = async () => {
    if (!selectedSubmission) return

    if (approvalAction === 'reject' && !reviewRemarks.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }

    try {
      setProcessing(true)

      const response = await fetch(`/api/stages/${selectedSubmission.fileStageId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: approvalAction,
          reviewRemarks: reviewRemarks.trim() || null
        })
      })

      const data = await response.json()

      if (data.success) {
        toast.success(approvalAction === 'approve' ? 'Stage approved successfully' : 'Stage rejected')
        setShowApprovalModal(false)
        fetchPendingSubmissions()
      } else {
        toast.error(data.error || 'Failed to process approval')
      }
    } catch (error) {
      console.error('Error processing approval:', error)
      toast.error('Failed to process approval')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Litigation Pending Approvals</h2>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-lg" />
            ))}
          </div>
          <div className="h-96 bg-muted rounded-lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-8 w-8 text-red-600" />
            Litigation Pending Approvals
          </h2>
          <p className="text-muted-foreground">
            Review and approve stage submissions from PICs
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPending}</div>
            <p className="text-xs text-muted-foreground">Awaiting your review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.urgentCount}</div>
            <p className="text-xs text-muted-foreground">Waiting 3+ days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.todayCount}</div>
            <p className="text-xs text-muted-foreground">Submitted today</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by file ref, client, stage, or PIC..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'pending' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('pending')}
              >
                Pending Only
              </Button>
              <Button
                variant={filterStatus === 'urgent' ? 'destructive' : 'outline'}
                onClick={() => setFilterStatus('urgent')}
              >
                Urgent Only
              </Button>
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('all')}
              >
                All
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Submissions</CardTitle>
          <CardDescription>
            {filteredSubmissions.length} submission{filteredSubmissions.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredSubmissions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File Ref</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Submitted By</TableHead>
                  <TableHead className="text-center">Waiting</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell>
                      <Link
                        href={`/dashboard/files/${submission.fileId}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {submission.file.refNumber}
                      </Link>
                      <Badge variant="outline" className="ml-2">
                        {submission.file.fileType}
                      </Badge>
                    </TableCell>
                    <TableCell>{submission.file.client.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {submission.stage.stageName}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        {submission.submitter.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={submission.isUrgent ? 'destructive' : 'default'}>
                        {submission.daysWaiting} day{submission.daysWaiting !== 1 ? 's' : ''}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleOpenApprovalModal(submission, 'approve')}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleOpenApprovalModal(submission, 'reject')}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              <div className="text-center space-y-2">
                <CheckCircle2 className="h-8 w-8 mx-auto text-green-600" />
                <p>No pending submissions to review</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approval Modal */}
      <Dialog open={showApprovalModal} onOpenChange={setShowApprovalModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {approvalAction === 'approve' ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              {approvalAction === 'approve' ? 'Approve Stage' : 'Reject Stage'}
            </DialogTitle>
            <DialogDescription>
              {selectedSubmission && (
                <span>
                  {selectedSubmission.file.refNumber} - {selectedSubmission.stage.stageName}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {selectedSubmission?.submissionRemarks && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium">PIC Remarks:</p>
                <p className="text-sm text-muted-foreground">{selectedSubmission.submissionRemarks}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">
                {approvalAction === 'reject' ? 'Rejection Reason (Required)' : 'Notes (Optional)'}
              </label>
              <Textarea
                placeholder={approvalAction === 'reject' ? 'Please provide a reason for rejection...' : 'Add any notes...'}
                value={reviewRemarks}
                onChange={(e) => setReviewRemarks(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApprovalModal(false)} disabled={processing}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitApproval}
              disabled={processing || (approvalAction === 'reject' && !reviewRemarks.trim())}
              variant={approvalAction === 'approve' ? 'default' : 'destructive'}
            >
              {processing ? 'Processing...' : approvalAction === 'approve' ? 'Approve' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
