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
  FileText,
  Search,
  Filter,
  Eye,
  Edit,
  Send,
  Plus,
  RefreshCw,
  Printer,
  Download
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
}

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    fetchQuotations()
  }, [])

  async function fetchQuotations() {
    setLoading(true)
    try {
      // Mock data - will be replaced with actual API
      const mockData: Quotation[] = [
        {
          id: 1,
          fileId: 101,
          refNumber: 'SPA-2024-001',
          clientName: 'Ahmad bin Abdullah',
          clientEmail: 'ahmad@email.com',
          fileType: 'SPA',
          quotationNumber: 'QUO-2024-0001',
          createdAt: '2024-01-10T10:00:00',
          validUntil: '2024-02-10T10:00:00',
          legalFees: 3500,
          disbursement: 500,
          sst: 240,
          stampDuty: 1500,
          totalAmount: 5740,
          status: 'Sent'
        },
        {
          id: 2,
          fileId: 102,
          refNumber: 'LOAN-2024-015',
          clientName: 'Tan Wei Ming',
          clientEmail: 'tanwm@email.com',
          fileType: 'Loan',
          quotationNumber: 'QUO-2024-0002',
          createdAt: '2024-01-12T14:30:00',
          validUntil: '2024-02-12T14:30:00',
          legalFees: 2800,
          disbursement: 350,
          sst: 189,
          stampDuty: 0,
          totalAmount: 3339,
          status: 'Accepted'
        },
        {
          id: 3,
          fileId: 103,
          refNumber: 'SPA-2024-003',
          clientName: 'Muthu Samy',
          clientEmail: 'muthu@email.com',
          fileType: 'SPA',
          quotationNumber: 'QUO-2024-0003',
          createdAt: '2024-01-08T09:00:00',
          validUntil: '2024-01-08T09:00:00',
          legalFees: 5000,
          disbursement: 800,
          sst: 348,
          stampDuty: 2500,
          totalAmount: 8648,
          status: 'Expired'
        },
        {
          id: 4,
          fileId: 105,
          refNumber: 'POT-2024-001',
          clientName: 'Lee Mei Ling',
          clientEmail: 'leemei@email.com',
          fileType: 'POT',
          quotationNumber: '',
          createdAt: '',
          validUntil: '',
          legalFees: 0,
          disbursement: 0,
          sst: 0,
          stampDuty: 0,
          totalAmount: 0,
          status: 'Draft'
        },
      ]
      setQuotations(mockData)
    } catch (error) {
      console.error('Error fetching quotations:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredQuotations = quotations.filter(quotation => {
    const matchesSearch =
      quotation.refNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quotation.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quotation.quotationNumber.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || quotation.status === statusFilter

    return matchesSearch && matchesStatus
  })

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

  const draftCount = quotations.filter(q => q.status === 'Draft').length
  const sentCount = quotations.filter(q => q.status === 'Sent').length
  const acceptedCount = quotations.filter(q => q.status === 'Accepted').length
  const totalValue = quotations.reduce((sum, q) => sum + q.totalAmount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quotations</h1>
          <p className="text-muted-foreground">Manage proforma invoices and quotations</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchQuotations} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Quotation
          </Button>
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
            <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-gray-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft</CardTitle>
            <Edit className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{draftCount}</div>
            <p className="text-xs text-muted-foreground">Need completion</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sent</CardTitle>
            <Send className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{sentCount}</div>
            <p className="text-xs text-muted-foreground">Awaiting response</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accepted</CardTitle>
            <FileText className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{acceptedCount}</div>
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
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
          </div>
        </CardContent>
      </Card>

      {/* Quotations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Quotation List</CardTitle>
          <CardDescription>
            {filteredQuotations.length} quotation(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredQuotations.length > 0 ? (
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
                  {filteredQuotations.map((quotation) => (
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
        </CardContent>
      </Card>
    </div>
  )
}
