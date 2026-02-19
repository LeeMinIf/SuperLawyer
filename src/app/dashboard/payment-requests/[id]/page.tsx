"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CheckCircle, XCircle, DollarSign, FileText, User, Calendar } from "lucide-react"
import Link from "next/link"

export default function PaymentRequestDetailPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const { data: session } = useSession()
  const [request, setRequest] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  // Approval/Rejection
  const [showApprovalForm, setShowApprovalForm] = useState(false)
  const [showRejectionForm, setShowRejectionForm] = useState(false)
  const [approvalRemarks, setApprovalRemarks] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  // Payment Processing
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [paymentData, setPaymentData] = useState({
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Bank Transfer',
    paymentReference: '',
    processingRemarks: ''
  })

  const userRole = session?.user?.role || ''
  const userDept = session?.user?.department || ''

  useEffect(() => {
    fetchRequest()
  }, [params.id])

  const fetchRequest = async () => {
    try {
      const res = await fetch(`/api/payment-requests/${params.id}`)
      const data = await res.json()

      if (data.success) {
        setRequest(data.data)
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      console.error('Error fetching payment request:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    setActionLoading(true)
    try {
      const res = await fetch(`/api/payment-requests/${params.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvalRemarks })
      })

      const data = await res.json()

      if (data.success) {
        alert('Payment request approved!')
        fetchRequest()
        setShowApprovalForm(false)
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      console.error('Error approving request:', error)
      alert('Failed to approve request')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason')
      return
    }

    setActionLoading(true)
    try {
      const res = await fetch(`/api/payment-requests/${params.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionReason })
      })

      const data = await res.json()

      if (data.success) {
        alert('Payment request rejected')
        fetchRequest()
        setShowRejectionForm(false)
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      console.error('Error rejecting request:', error)
      alert('Failed to reject request')
    } finally {
      setActionLoading(false)
    }
  }

  const handleProcessPayment = async () => {
    setActionLoading(true)
    try {
      const res = await fetch(`/api/payment-requests/${params.id}/process-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      })

      const data = await res.json()

      if (data.success) {
        alert('Payment processed successfully!')
        fetchRequest()
        setShowPaymentForm(false)
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      console.error('Error processing payment:', error)
      alert('Failed to process payment')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  if (!request) {
    return <div className="p-6">Payment request not found</div>
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
      Approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
      Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      Paid: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    }
    return variants[status as keyof typeof variants] || variants.Pending
  }

  const canApprove = userRole === 'Manager' && request.status === 'Pending'
  const canProcess = (userRole === 'Admin' || userDept === 'Accounts') && request.status === 'Approved'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{request.requestNumber}</h1>
          <p className="text-muted-foreground">Payment request details</p>
        </div>
        <Link href="/dashboard/payment-requests">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to List
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Details */}
        <div className="md:col-span-2 space-y-6">
          {/* Request Info */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Request Information</CardTitle>
                <Badge className={`${getStatusBadge(request.status)} text-sm`}>
                  {request.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Request Number</p>
                  <p className="font-medium">{request.requestNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Request Type</p>
                  <p className="font-medium">{request.requestType}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created Date</p>
                  <p className="font-medium">
                    {new Date(request.createdAt).toLocaleString('en-MY')}
                  </p>
                </div>
                {request.dueDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className="font-medium">
                      {new Date(request.dueDate).toLocaleDateString('en-MY')}
                    </p>
                  </div>
                )}
              </div>

              {request.description && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Description</p>
                  <p className="text-sm bg-muted p-3 rounded-md">{request.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* File Details */}
          <Card>
            <CardHeader>
              <CardTitle>File Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">File Reference</p>
                  <p className="font-medium">{request.refNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">File Type</p>
                  <p className="font-medium">{request.fileType}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Client Name</p>
                  <p className="font-medium">{request.clientName}</p>
                </div>
                {request.clientPhone && (
                  <div>
                    <p className="text-sm text-muted-foreground">Client Phone</p>
                    <p className="font-medium">{request.clientPhone}</p>
                  </div>
                )}
              </div>

              {request.propertyAddress && (
                <div className="pt-3 border-t">
                  <p className="text-sm text-muted-foreground mb-1">Property Address</p>
                  <p className="text-sm">{request.propertyAddress}</p>
                </div>
              )}

              {/* Financial Summary */}
              {(request.totalQuotation || request.paidToDate || request.balanceUnpaid) && (
                <div className="pt-3 border-t">
                  <p className="text-sm font-semibold mb-3">File Financial Summary</p>
                  <div className="grid gap-3 md:grid-cols-3">
                    {request.totalQuotation && (
                      <div>
                        <p className="text-xs text-muted-foreground">Total Quotation</p>
                        <p className="font-medium">RM {parseFloat(request.totalQuotation).toFixed(2)}</p>
                      </div>
                    )}
                    {request.paidToDate !== null && (
                      <div>
                        <p className="text-xs text-muted-foreground">Paid to Date</p>
                        <p className="font-medium text-green-600">RM {parseFloat(request.paidToDate).toFixed(2)}</p>
                      </div>
                    )}
                    {request.balanceUnpaid !== null && (
                      <div>
                        <p className="text-xs text-muted-foreground">Balance Unpaid</p>
                        <p className="font-medium text-orange-600">RM {parseFloat(request.balanceUnpaid).toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Amount Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Amount Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {request.legalFees > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Legal Fees</span>
                    <span className="font-medium">RM {parseFloat(request.legalFees).toFixed(2)}</span>
                  </div>
                )}
                {request.disbursement > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Disbursement</span>
                    <span className="font-medium">RM {parseFloat(request.disbursement).toFixed(2)}</span>
                  </div>
                )}
                {request.sst > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">SST</span>
                    <span className="font-medium">RM {parseFloat(request.sst).toFixed(2)}</span>
                  </div>
                )}
                {request.stampDuty > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stamp Duty</span>
                    <span className="font-medium">RM {parseFloat(request.stampDuty).toFixed(2)}</span>
                  </div>
                )}
                {request.otherCharges > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Other Charges</span>
                    <span className="font-medium">RM {parseFloat(request.otherCharges).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t text-lg font-bold">
                  <span>Total Amount</span>
                  <span className="text-primary">RM {parseFloat(request.requestedAmount).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Approval/Rejection Info */}
          {request.status !== 'Pending' && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {request.status === 'Rejected' ? 'Rejection' : 'Approval'} Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {request.approvedByName && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {request.status === 'Rejected' ? 'Rejected By' : 'Approved By'}
                    </p>
                    <p className="font-medium">{request.approvedByName}</p>
                  </div>
                )}
                {request.approvalDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">
                      {new Date(request.approvalDate).toLocaleString('en-MY')}
                    </p>
                  </div>
                )}
                {request.approvalRemarks && (
                  <div>
                    <p className="text-sm text-muted-foreground">Remarks</p>
                    <p className="text-sm bg-muted p-3 rounded-md">{request.approvalRemarks}</p>
                  </div>
                )}
                {request.rejectionReason && (
                  <div>
                    <p className="text-sm text-muted-foreground">Rejection Reason</p>
                    <p className="text-sm bg-red-50 dark:bg-red-950/20 p-3 rounded-md text-red-800 dark:text-red-300">
                      {request.rejectionReason}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment Info */}
          {request.status === 'Paid' && (
            <Card>
              <CardHeader>
                <CardTitle>Payment Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {request.processedByName && (
                  <div>
                    <p className="text-sm text-muted-foreground">Processed By</p>
                    <p className="font-medium">{request.processedByName}</p>
                  </div>
                )}
                {request.paymentDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Date</p>
                    <p className="font-medium">
                      {new Date(request.paymentDate).toLocaleDateString('en-MY')}
                    </p>
                  </div>
                )}
                {request.paymentMethod && (
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Method</p>
                    <p className="font-medium">{request.paymentMethod}</p>
                  </div>
                )}
                {request.paymentReference && (
                  <div>
                    <p className="text-sm text-muted-foreground">Reference</p>
                    <p className="font-medium">{request.paymentReference}</p>
                  </div>
                )}
                {request.processingRemarks && (
                  <div>
                    <p className="text-sm text-muted-foreground">Processing Remarks</p>
                    <p className="text-sm bg-muted p-3 rounded-md">{request.processingRemarks}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Amount Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Request Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                RM {parseFloat(request.requestedAmount).toFixed(2)}
              </div>
            </CardContent>
          </Card>

          {/* Requested By */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Requested By</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{request.requestedByName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {new Date(request.createdAt).toLocaleDateString('en-MY')}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Manager Actions */}
          {canApprove && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Manager Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {!showApprovalForm && !showRejectionForm && (
                  <>
                    <Button
                      className="w-full"
                      onClick={() => setShowApprovalForm(true)}
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve Request
                    </Button>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => setShowRejectionForm(true)}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject Request
                    </Button>
                  </>
                )}

                {showApprovalForm && (
                  <div className="space-y-3">
                    <Label>Approval Remarks (Optional)</Label>
                    <Textarea
                      placeholder="Add any remarks..."
                      rows={3}
                      value={approvalRemarks}
                      onChange={(e) => setApprovalRemarks(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={handleApprove}
                        disabled={actionLoading}
                      >
                        {actionLoading ? 'Approving...' : 'Confirm Approve'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowApprovalForm(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {showRejectionForm && (
                  <div className="space-y-3">
                    <Label>Rejection Reason *</Label>
                    <Textarea
                      placeholder="Reason for rejection..."
                      rows={3}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={handleReject}
                        disabled={actionLoading || !rejectionReason.trim()}
                      >
                        {actionLoading ? 'Rejecting...' : 'Confirm Reject'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowRejectionForm(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Accounts Actions */}
          {canProcess && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Process Payment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {!showPaymentForm && (
                  <Button
                    className="w-full"
                    onClick={() => setShowPaymentForm(true)}
                  >
                    <DollarSign className="mr-2 h-4 w-4" />
                    Record Payment Received
                  </Button>
                )}

                {showPaymentForm && (
                  <div className="space-y-3">
                    <div>
                      <Label>Payment Date *</Label>
                      <Input
                        type="date"
                        value={paymentData.paymentDate}
                        onChange={(e) => setPaymentData({...paymentData, paymentDate: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label>Payment Method *</Label>
                      <select
                        className="w-full mt-1.5 px-3 py-2 border border-input bg-background rounded-md"
                        value={paymentData.paymentMethod}
                        onChange={(e) => setPaymentData({...paymentData, paymentMethod: e.target.value})}
                      >
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Online Payment">Online Payment</option>
                      </select>
                    </div>
                    <div>
                      <Label>Reference (Optional)</Label>
                      <Input
                        placeholder="Transaction ID, Cheque No, etc."
                        value={paymentData.paymentReference}
                        onChange={(e) => setPaymentData({...paymentData, paymentReference: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label>Remarks (Optional)</Label>
                      <Textarea
                        placeholder="Processing notes..."
                        rows={2}
                        value={paymentData.processingRemarks}
                        onChange={(e) => setPaymentData({...paymentData, processingRemarks: e.target.value})}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={handleProcessPayment}
                        disabled={actionLoading}
                      >
                        {actionLoading ? 'Processing...' : 'Confirm Payment'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowPaymentForm(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
