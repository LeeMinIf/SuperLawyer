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
  FileCheck,
  Search,
  Filter,
  Eye,
  Plus,
  RefreshCw,
  Printer,
  Download,
  CreditCard,
  Banknote,
  Building2,
  DollarSign
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

interface Receipt {
  id: number
  fileId: number
  refNumber: string
  clientName: string
  fileType: string
  receiptNumber: string
  invoiceNumber: string
  createdAt: string
  amount: number
  paymentMethod: 'Cash' | 'Cheque' | 'Bank Transfer' | 'Online Banking' | 'Credit Card'
  paymentReference: string
  receivedBy: string
  depositTo: 'Trust Account' | 'Office Account'
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all')
  const [accountFilter, setAccountFilter] = useState<string>('all')

  useEffect(() => {
    fetchReceipts()
  }, [])

  async function fetchReceipts() {
    setLoading(true)
    try {
      // Mock data - will be replaced with actual API
      const mockData: Receipt[] = [
        {
          id: 1,
          fileId: 101,
          refNumber: 'SPA-2024-001',
          clientName: 'Ahmad bin Abdullah',
          fileType: 'SPA',
          receiptNumber: 'RCP-2024-0001',
          invoiceNumber: 'INV-2024-0001',
          createdAt: '2024-01-20T10:00:00',
          amount: 2000,
          paymentMethod: 'Bank Transfer',
          paymentReference: 'TRF-20240120-001',
          receivedBy: 'Accounts Staff',
          depositTo: 'Trust Account'
        },
        {
          id: 2,
          fileId: 102,
          refNumber: 'LOAN-2024-015',
          clientName: 'Tan Wei Ming',
          fileType: 'Loan',
          receiptNumber: 'RCP-2024-0002',
          invoiceNumber: 'INV-2024-0002',
          createdAt: '2024-01-19T14:30:00',
          amount: 3339,
          paymentMethod: 'Online Banking',
          paymentReference: 'OL-20240119-002',
          receivedBy: 'Accounts Staff',
          depositTo: 'Trust Account'
        },
        {
          id: 3,
          fileId: 104,
          refNumber: 'LIT-2024-002',
          clientName: 'Wong Siew Lan',
          fileType: 'Litigation',
          receiptNumber: 'RCP-2024-0003',
          invoiceNumber: 'INV-2024-0005',
          createdAt: '2024-01-18T16:45:00',
          amount: 5000,
          paymentMethod: 'Cheque',
          paymentReference: 'CHQ-123456',
          receivedBy: 'Accounts Manager',
          depositTo: 'Office Account'
        },
        {
          id: 4,
          fileId: 107,
          refNumber: 'SPA-2024-010',
          clientName: 'Raj Kumar',
          fileType: 'SPA',
          receiptNumber: 'RCP-2024-0004',
          invoiceNumber: 'INV-2024-0006',
          createdAt: '2024-01-17T09:15:00',
          amount: 1500,
          paymentMethod: 'Cash',
          paymentReference: '-',
          receivedBy: 'Front Desk',
          depositTo: 'Trust Account'
        },
      ]
      setReceipts(mockData)
    } catch (error) {
      console.error('Error fetching receipts:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredReceipts = receipts.filter(receipt => {
    const matchesSearch =
      receipt.refNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      receipt.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      receipt.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesPaymentMethod = paymentMethodFilter === 'all' || receipt.paymentMethod === paymentMethodFilter
    const matchesAccount = accountFilter === 'all' || receipt.depositTo === accountFilter

    return matchesSearch && matchesPaymentMethod && matchesAccount
  })

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'Cash':
        return <Banknote className="w-4 h-4 text-green-600" />
      case 'Cheque':
        return <FileCheck className="w-4 h-4 text-blue-600" />
      case 'Bank Transfer':
      case 'Online Banking':
        return <Building2 className="w-4 h-4 text-purple-600" />
      case 'Credit Card':
        return <CreditCard className="w-4 h-4 text-orange-600" />
      default:
        return <DollarSign className="w-4 h-4" />
    }
  }

  const totalReceipts = receipts.reduce((sum, r) => sum + r.amount, 0)
  const trustAccountTotal = receipts.filter(r => r.depositTo === 'Trust Account').reduce((sum, r) => sum + r.amount, 0)
  const officeAccountTotal = receipts.filter(r => r.depositTo === 'Office Account').reduce((sum, r) => sum + r.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Receipts</h1>
          <p className="text-muted-foreground">View and manage payment receipts</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchReceipts} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Receipt
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Receipts</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{receipts.length}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Received</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{formatCurrency(totalReceipts)}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trust Account</CardTitle>
            <Building2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(trustAccountTotal)}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Office Account</CardTitle>
            <Building2 className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{formatCurrency(officeAccountTotal)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Receipts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, or receipt number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <CreditCard className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Payment Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="Cheque">Cheque</SelectItem>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="Online Banking">Online Banking</SelectItem>
                <SelectItem value="Credit Card">Credit Card</SelectItem>
              </SelectContent>
            </Select>
            <Select value={accountFilter} onValueChange={setAccountFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Building2 className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Account" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Accounts</SelectItem>
                <SelectItem value="Trust Account">Trust Account</SelectItem>
                <SelectItem value="Office Account">Office Account</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Receipts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Receipt List</CardTitle>
          <CardDescription>
            {filteredReceipts.length} receipt(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredReceipts.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Receipt No.</TableHead>
                    <TableHead>File Ref</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Deposit To</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReceipts.map((receipt) => (
                    <TableRow key={receipt.id}>
                      <TableCell className="font-medium">
                        {receipt.receiptNumber}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/dashboard/files/${receipt.fileId}`}
                          className="text-blue-600 hover:underline"
                        >
                          {receipt.refNumber}
                        </Link>
                      </TableCell>
                      <TableCell>{receipt.clientName}</TableCell>
                      <TableCell>
                        {new Date(receipt.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-semibold text-emerald-600">
                        {formatCurrency(receipt.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getPaymentMethodIcon(receipt.paymentMethod)}
                          <span className="text-sm">{receipt.paymentMethod}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={receipt.depositTo === 'Trust Account' ? 'default' : 'secondary'}>
                          {receipt.depositTo}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" title="View">
                            <Eye className="w-4 h-4" />
                          </Button>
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
              <FileCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No receipts found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
