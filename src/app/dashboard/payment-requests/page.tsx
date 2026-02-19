"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plus, FileText, Clock, CheckCircle, XCircle, DollarSign, Filter } from "lucide-react"
import Link from "next/link"

export default function PaymentRequestsPage() {
  const { data: session } = useSession()
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const userRole = session?.user?.role || ''

  useEffect(() => {
    fetchRequests()
  }, [statusFilter])

  const fetchRequests = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.append('status', statusFilter)

      const res = await fetch(`/api/payment-requests?${params.toString()}`)
      const data = await res.json()

      if (data.success) {
        setRequests(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching payment requests:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filter requests by search
  const filteredRequests = requests.filter(req => {
    if (!searchQuery) return true

    const search = searchQuery.toLowerCase()
    return (
      req.requestNumber.toLowerCase().includes(search) ||
      req.refNumber.toLowerCase().includes(search) ||
      req.clientName.toLowerCase().includes(search)
    )
  })

  // Count by status
  const counts = {
    all: requests.length,
    pending: requests.filter(r => r.status === 'Pending').length,
    approved: requests.filter(r => r.status === 'Approved').length,
    rejected: requests.filter(r => r.status === 'Rejected').length,
    paid: requests.filter(r => r.status === 'Paid').length,
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
      Approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
      Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      Paid: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
      Cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300',
    }
    return variants[status as keyof typeof variants] || variants.Pending
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending': return <Clock className="h-4 w-4" />
      case 'Approved': return <CheckCircle className="h-4 w-4" />
      case 'Rejected': return <XCircle className="h-4 w-4" />
      case 'Paid': return <DollarSign className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Payment Requests</h1>
          <p className="text-muted-foreground">
            {userRole === 'PIC' && 'Manage your payment requests to clients'}
            {userRole === 'Manager' && 'Review and approve payment requests from your team'}
            {(userRole === 'Admin' || session?.user?.department === 'Accounts') && 'Process approved payment requests'}
          </p>
        </div>
        {userRole === 'PIC' && (
          <Link href="/dashboard/payment-requests/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Request
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className={statusFilter === '' ? 'border-primary' : ''}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">All Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts.all}</div>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs"
              onClick={() => setStatusFilter('')}
            >
              {statusFilter === '' ? 'Viewing' : 'View all'}
            </Button>
          </CardContent>
        </Card>

        <Card className={statusFilter === 'Pending' ? 'border-yellow-500' : ''}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{counts.pending}</div>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs"
              onClick={() => setStatusFilter('Pending')}
            >
              {statusFilter === 'Pending' ? 'Viewing' : 'View pending'}
            </Button>
          </CardContent>
        </Card>

        <Card className={statusFilter === 'Approved' ? 'border-blue-500' : ''}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{counts.approved}</div>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs"
              onClick={() => setStatusFilter('Approved')}
            >
              {statusFilter === 'Approved' ? 'Viewing' : 'View approved'}
            </Button>
          </CardContent>
        </Card>

        <Card className={statusFilter === 'Rejected' ? 'border-red-500' : ''}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{counts.rejected}</div>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs"
              onClick={() => setStatusFilter('Rejected')}
            >
              {statusFilter === 'Rejected' ? 'Viewing' : 'View rejected'}
            </Button>
          </CardContent>
        </Card>

        <Card className={statusFilter === 'Paid' ? 'border-green-500' : ''}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{counts.paid}</div>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs"
              onClick={() => setStatusFilter('Paid')}
            >
              {statusFilter === 'Paid' ? 'Viewing' : 'View paid'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by request number, file reference, or client name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Requests List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {statusFilter ? `${statusFilter} Requests` : 'All Payment Requests'}
          </CardTitle>
          <CardDescription>
            {filteredRequests.length} request{filteredRequests.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No payment requests found</h3>
              {userRole === 'PIC' && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Create your first payment request to get started.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <Link
                  key={request.id}
                  href={`/dashboard/payment-requests/${request.id}`}
                  className="block p-4 rounded-lg border hover:border-primary hover:bg-muted/50 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">{request.requestNumber}</h3>
                        <Badge className={getStatusBadge(request.status)}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(request.status)}
                            {request.status}
                          </span>
                        </Badge>
                        <Badge variant="outline">{request.requestType}</Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">File</p>
                          <p className="font-medium">{request.refNumber}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Client</p>
                          <p className="font-medium">{request.clientName}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Requested By</p>
                          <p className="font-medium">{request.requestedByName}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Created</p>
                          <p className="font-medium">
                            {new Date(request.createdAt).toLocaleDateString('en-MY')}
                          </p>
                        </div>
                      </div>

                      {request.description && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          {request.description}
                        </p>
                      )}
                    </div>

                    <div className="text-right ml-4">
                      <p className="text-2xl font-bold text-primary">
                        RM {parseFloat(request.requestedAmount).toFixed(2)}
                      </p>
                      {request.dueDate && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Due: {new Date(request.dueDate).toLocaleDateString('en-MY')}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
