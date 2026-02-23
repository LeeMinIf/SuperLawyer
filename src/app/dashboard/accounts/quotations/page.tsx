'use client'

import { useState, useEffect, useCallback } from 'react'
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
  FileText,
  Search,
  Filter,
  Eye,
  Edit,
  Send,
  Plus,
  RefreshCw,
  Printer,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

interface Quotation {
  id: number
  fileId: number
  refNumber: string
  clientName: string
  clientEmail: string
  fileType: string
  quotationNumber: string
  createdAt: string
  validUntil: string
  legalFees: number
  disbursement: number
  sst: number
  stampDuty: number
  totalAmount: number
  status: 'Draft' | 'Sent' | 'Accepted' | 'Expired' | 'Revised'
  picName?: string
}

interface Stats {
  draftCount: number
  sentCount: number
  acceptedCount: number
  totalValue: number
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [stats, setStats] = useState<Stats>({ draftCount: 0, sentCount: 0, acceptedCount: 0, totalValue: 0 })
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [fileTypes, setFileTypes] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [fileTypeFilter, setFileTypeFilter] = useState<string>('all')

  const fetchQuotations = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        search: searchQuery,
        status: statusFilter,
        fileType: fileTypeFilter
      })

      const response = await fetch(`/api/quotations?${params}`)
      const result = await response.json()

      if (result.success) {
        setQuotations(result.data.quotations)
        setStats(result.data.stats)
        setPagination(result.data.pagination)
        setFileTypes(result.data.filters.fileTypes)
      } else {
        console.error('Error fetching quotations:', result.error)
      }
    } catch (error) {
      console.error('Error fetching quotations:', error)
    } finally {
      setLoading(false)
    }
  }, [searchQuery, statusFilter, fileTypeFilter])

  useEffect(() => {
    fetchQuotations()
  }, [fetchQuotations])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuotations(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Draft':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-300">Draft</Badge>
      case 'Sent':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">Sent</Badge>
      case 'Accepted':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Accepted</Badge>
      case 'Expired':
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">Expired</Badge>
      case 'Revised':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Revised</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quotations</h1>
          <p className="text-muted-foreground">Manage proforma invoices and quotations</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => fetchQuotations()} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Link href="/dashboard/accounts/quotations/create">
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New Quotation
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-gray-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft</CardTitle>
            <Edit className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{stats.draftCount}</div>
            <p className="text-xs text-muted-foreground">Need completion</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sent</CardTitle>
            <Send className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.sentCount}</div>
            <p className="text-xs text-muted-foreground">Awaiting response</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accepted</CardTitle>
            <FileText className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.acceptedCount}</div>
            <p className="text-xs text-muted-foreground">Ready for invoice</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Quotations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, or quotation number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); fetchQuotations(1); }}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Sent">Sent</SelectItem>
                <SelectItem value="Accepted">Accepted</SelectItem>
                <SelectItem value="Expired">Expired</SelectItem>
                <SelectItem value="Revised">Revised</SelectItem>
              </SelectContent>
            </Select>
            <Select value={fileTypeFilter} onValueChange={(val) => { setFileTypeFilter(val); fetchQuotations(1); }}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="File Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {fileTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Quotations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Quotation List</CardTitle>
          <CardDescription>
            {pagination.total} quotation(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : quotations.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Quotation No.</TableHead>
                    <TableHead>File Ref</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Legal Fees</TableHead>
                    <TableHead>Disbursement</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotations.map((quotation) => (
                    <TableRow key={quotation.id}>
                      <TableCell className="font-medium">
                        {quotation.quotationNumber || <span className="text-muted-foreground italic">Not generated</span>}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/dashboard/files/${quotation.fileId}`}
                          className="text-blue-600 hover:underline"
                        >
                          {quotation.refNumber}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium">{quotation.clientName}</p>
                          <p className="text-xs text-muted-foreground">{quotation.clientEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{quotation.fileType}</Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(quotation.legalFees)}</TableCell>
                      <TableCell>{formatCurrency(quotation.disbursement)}</TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(quotation.totalAmount)}
                      </TableCell>
                      <TableCell>{getStatusBadge(quotation.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" title="View">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Button>
                          {quotation.status === 'Draft' && (
                            <Button variant="ghost" size="sm" className="text-blue-600" title="Send">
                              <Send className="w-4 h-4" />
                            </Button>
                          )}
                          {quotation.quotationNumber && (
                            <>
                              <Button variant="ghost" size="sm" title="Print">
                                <Printer className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" title="Download PDF">
                                <Download className="w-4 h-4" />
                              </Button>
                            </>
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
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No quotations found</p>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} quotations
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchQuotations(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum = i + 1
                    if (pagination.totalPages > 5) {
                      if (pagination.page <= 3) {
                        pageNum = i + 1
                      } else if (pagination.page >= pagination.totalPages - 2) {
                        pageNum = pagination.totalPages - 4 + i
                      } else {
                        pageNum = pagination.page - 2 + i
                      }
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={pagination.page === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => fetchQuotations(pageNum)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchQuotations(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
