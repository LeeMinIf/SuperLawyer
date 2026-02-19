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
  Receipt,
  Search,
  Filter,
  Eye,
  Edit,
  Send,
  Plus,
  RefreshCw,
  Printer,
  Download,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

interface Invoice {
  id: number
  fileId: number
  refNumber: string
  clientName: string
  clientEmail: string
  fileType: string
  invoiceNumber: string
  quotationNumber: string
  createdAt: string
  dueDate: string
  legalFees: number
  disbursement: number
  sst: number
  stampDuty: number
  totalAmount: number
  paidAmount: number
  balanceDue: number
  status: 'Draft' | 'Sent' | 'Partial' | 'Paid' | 'Overdue' | 'Cancelled'
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    fetchInvoices()
  }, [])

  async function fetchInvoices() {
    setLoading(true)
    try {
      // Mock data - will be replaced with actual API
      const mockData: Invoice[] = [
        {
          id: 1,
          fileId: 101,
          refNumber: 'SPA-2024-001',
          clientName: 'Ahmad bin Abdullah',
          clientEmail: 'ahmad@email.com',
          fileType: 'SPA',
          invoiceNumber: 'INV-2024-0001',
          quotationNumber: 'QUO-2024-0001',
          createdAt: '2024-01-15T10:00:00',
          dueDate: '2024-02-15T10:00:00',
          legalFees: 3500,
          disbursement: 500,
          sst: 240,
          stampDuty: 1500,
          totalAmount: 5740,
          paidAmount: 2000,
          balanceDue: 3740,
          status: 'Partial'
        },
        {
          id: 2,
          fileId: 102,
          refNumber: 'LOAN-2024-015',
          clientName: 'Tan Wei Ming',
          clientEmail: 'tanwm@email.com',
          fileType: 'Loan',
          invoiceNumber: 'INV-2024-0002',
          quotationNumber: 'QUO-2024-0002',
          createdAt: '2024-01-12T14:30:00',
          dueDate: '2024-02-12T14:30:00',
          legalFees: 2800,
          disbursement: 350,
          sst: 189,
          stampDuty: 0,
          totalAmount: 3339,
          paidAmount: 3339,
          balanceDue: 0,
          status: 'Paid'
        },
        {
          id: 3,
          fileId: 103,
          refNumber: 'SPA-2024-003',
          clientName: 'Muthu Samy',
          clientEmail: 'muthu@email.com',
          fileType: 'SPA',
          invoiceNumber: 'INV-2024-0003',
          quotationNumber: 'QUO-2024-0003',
          createdAt: '2023-12-15T09:00:00',
          dueDate: '2024-01-15T09:00:00',
          legalFees: 5000,
          disbursement: 800,
          sst: 348,
          stampDuty: 2500,
          totalAmount: 8648,
          paidAmount: 0,
          balanceDue: 8648,
          status: 'Overdue'
        },
        {
          id: 4,
          fileId: 106,
          refNumber: 'LOAN-2024-020',
          clientName: 'Siti Aminah',
          clientEmail: 'siti@email.com',
          fileType: 'Loan',
          invoiceNumber: 'INV-2024-0004',
          quotationNumber: 'QUO-2024-0004',
          createdAt: '2024-01-18T11:00:00',
          dueDate: '2024-02-18T11:00:00',
          legalFees: 2200,
          disbursement: 400,
          sst: 156,
          stampDuty: 0,
          totalAmount: 2756,
          paidAmount: 0,
          balanceDue: 2756,
          status: 'Sent'
        },
      ]
      setInvoices(mockData)
    } catch (error) {
      console.error('Error fetching invoices:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch =
      invoice.refNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Draft':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-300">Draft</Badge>
      case 'Sent':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300"><Clock className="w-3 h-3 mr-1" /> Sent</Badge>
      case 'Partial':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300"><AlertCircle className="w-3 h-3 mr-1" /> Partial</Badge>
      case 'Paid':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300"><CheckCircle className="w-3 h-3 mr-1" /> Paid</Badge>
      case 'Overdue':
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300"><AlertCircle className="w-3 h-3 mr-1" /> Overdue</Badge>
      case 'Cancelled':
        return <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-300">Cancelled</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const totalInvoiced = invoices.reduce((sum, i) => sum + i.totalAmount, 0)
  const totalCollected = invoices.reduce((sum, i) => sum + i.paidAmount, 0)
  const totalOutstanding = invoices.reduce((sum, i) => sum + i.balanceDue, 0)
  const overdueCount = invoices.filter(i => i.status === 'Overdue').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Invoices</h1>
          <p className="text-muted-foreground">Manage tax invoices and track payments</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchInvoices} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Invoice
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
            <Receipt className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalInvoiced)}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collected</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalCollected)}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(totalOutstanding)}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueCount}</div>
            <p className="text-xs text-muted-foreground">Need follow-up</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, or invoice number..."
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
                <SelectItem value="Partial">Partial</SelectItem>
                <SelectItem value="Paid">Paid</SelectItem>
                <SelectItem value="Overdue">Overdue</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice List</CardTitle>
          <CardDescription>
            {filteredInvoices.length} invoice(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredInvoices.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice No.</TableHead>
                    <TableHead>File Ref</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        {invoice.invoiceNumber}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/dashboard/files/${invoice.fileId}`}
                          className="text-blue-600 hover:underline"
                        >
                          {invoice.refNumber}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium">{invoice.clientName}</p>
                          <p className="text-xs text-muted-foreground">{invoice.clientEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={invoice.status === 'Overdue' ? 'text-red-600 font-medium' : ''}>
                          {new Date(invoice.dueDate).toLocaleDateString()}
                        </span>
                      </TableCell>
                      <TableCell>{formatCurrency(invoice.totalAmount)}</TableCell>
                      <TableCell className="text-green-600">{formatCurrency(invoice.paidAmount)}</TableCell>
                      <TableCell className={invoice.balanceDue > 0 ? 'text-orange-600 font-semibold' : 'text-green-600'}>
                        {formatCurrency(invoice.balanceDue)}
                      </TableCell>
                      <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" title="View">
                            <Eye className="w-4 h-4" />
                          </Button>
                          {invoice.status !== 'Paid' && invoice.status !== 'Cancelled' && (
                            <Button variant="ghost" size="sm" title="Record Payment" className="text-green-600">
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" title="Print">
                            <Printer className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Download PDF">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No invoices found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
