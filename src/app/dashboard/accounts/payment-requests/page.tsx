'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Badge } from "@/components/ui/badge"
import {
  CreditCard,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  RefreshCw
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

interface PaymentRequest {
  id: number
  fileId: number
  refNumber: string
  clientName: string
  fileType: string
  requestedBy: string
  requestedAt: string
  amount: number
  description: string
  status: 'Pending' | 'Approved' | 'Rejected' | 'Processed'
  processedBy?: string
  processedAt?: string
}

export default function PaymentRequestsPage() {
  const [requests, setRequests] = useState<PaymentRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    fetchPaymentRequests()
  }, [])

  async function fetchPaymentRequests() {
    setLoading(true)
    try {
      // For now, use mock data since we don't have the payment_requests table yet
      // This will be replaced with actual API call
      const mockData: PaymentRequest[] = [
        {
          id: 1,
          fileId: 101,
          refNumber: 'SPA-2024-001',
          clientName: 'Ahmad bin Abdullah',
          fileType: 'SPA',
          requestedBy: 'Sarah Lee',
          requestedAt: '2024-01-15T10:30:00',
          amount: 5000,
          description: 'Stamp duty payment required',
          status: 'Pending'
        },
        {
          id: 2,
          fileId: 102,
          refNumber: 'LOAN-2024-015',
          clientName: 'Tan Wei Ming',
          fileType: 'Loan',
          requestedBy: 'John Lim',
          requestedAt: '2024-01-14T14:20:00',
          amount: 2500,
          description: 'Legal fees - Stage 2',
          status: 'Pending'
        },
        {
          id: 3,
          fileId: 103,
          refNumber: 'SPA-2024-003',
          clientName: 'Muthu Samy',
          fileType: 'SPA',
          requestedBy: 'Sarah Lee',
          requestedAt: '2024-01-13T09:15:00',
          amount: 8500,
          description: 'Final disbursement',
          status: 'Approved'
        },
        {
          id: 4,
          fileId: 104,
          refNumber: 'LIT-2024-002',
          clientName: 'Wong Siew Lan',
          fileType: 'Litigation',
          requestedBy: 'Michael Chan',
          requestedAt: '2024-01-12T16:45:00',
          amount: 15000,
          description: 'Court filing fees',
          status: 'Processed'
        },
      ]
      setRequests(mockData)
    } catch (error) {
      console.error('Error fetching payment requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredRequests = requests.filter(request => {
    const matchesSearch =
      request.refNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.requestedBy.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || request.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>
      case 'Approved':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>
      case 'Rejected':
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>
      case 'Processed':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300"><CheckCircle className="w-3 h-3 mr-1" /> Processed</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const pendingCount = requests.filter(r => r.status === 'Pending').length
  const approvedCount = requests.filter(r => r.status === 'Approved').length
  const processedCount = requests.filter(r => r.status === 'Processed').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Payment Requests</h1>
          <p className="text-muted-foreground">Review and process payment requests from PIC</p>
        </div>
        <Button onClick={fetchPaymentRequests} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">All Requests</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requests.length}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{approvedCount}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{processedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, or PIC..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="Processed">Processed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Request List</CardTitle>
          <CardDescription>
            {filteredRequests.length} request(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredRequests.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ref Number</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/dashboard/files/${request.fileId}`}
                          className="text-blue-600 hover:underline"
                        >
                          {request.refNumber}
                        </Link>
                      </TableCell>
                      <TableCell>{request.clientName}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{request.fileType}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{request.requestedBy}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(request.requestedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(request.amount)}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {request.description}
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          {request.status === 'Pending' && (
                            <>
                              <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700">
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          {request.status === 'Approved' && (
                            <Button variant="outline" size="sm">
                              <FileText className="w-4 h-4 mr-1" />
                              Invoice
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No payment requests found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
