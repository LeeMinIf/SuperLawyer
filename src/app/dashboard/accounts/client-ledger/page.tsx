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
  BookOpen,
  Search,
  Filter,
  RefreshCw,
  Download,
  Eye,
  DollarSign,
  Users,
  FileText,
  ChevronRight
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

interface ClientLedger {
  id: number
  clientId: number
  clientName: string
  fileCount: number
  totalBilled: number
  totalPaid: number
  trustBalance: number
  outstandingBalance: number
  lastActivity: string
}

interface LedgerEntry {
  id: number
  date: string
  fileId: number
  refNumber: string
  description: string
  type: 'Invoice' | 'Receipt' | 'Trust Deposit' | 'Trust Withdrawal' | 'Adjustment'
  debit: number
  credit: number
  balance: number
}

export default function ClientLedgerPage() {
  const [ledgers, setLedgers] = useState<ClientLedger[]>([])
  const [selectedClient, setSelectedClient] = useState<ClientLedger | null>(null)
  const [clientEntries, setClientEntries] = useState<LedgerEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    fetchLedgers()
  }, [])

  async function fetchLedgers() {
    setLoading(true)
    try {
      // Mock data - will be replaced with actual API
      const mockData: ClientLedger[] = [
        {
          id: 1,
          clientId: 101,
          clientName: 'Ahmad bin Abdullah',
          fileCount: 2,
          totalBilled: 8500,
          totalPaid: 5000,
          trustBalance: 2000,
          outstandingBalance: 3500,
          lastActivity: '2024-01-20'
        },
        {
          id: 2,
          clientId: 102,
          clientName: 'Tan Wei Ming',
          fileCount: 1,
          totalBilled: 3339,
          totalPaid: 3339,
          trustBalance: 0,
          outstandingBalance: 0,
          lastActivity: '2024-01-19'
        },
        {
          id: 3,
          clientId: 103,
          clientName: 'Muthu Samy',
          fileCount: 1,
          totalBilled: 8648,
          totalPaid: 3000,
          trustBalance: 3000,
          outstandingBalance: 5648,
          lastActivity: '2024-01-17'
        },
        {
          id: 4,
          clientId: 104,
          clientName: 'Wong Siew Lan',
          fileCount: 1,
          totalBilled: 15000,
          totalPaid: 5000,
          trustBalance: 5000,
          outstandingBalance: 10000,
          lastActivity: '2024-01-18'
        },
        {
          id: 5,
          clientId: 105,
          clientName: 'Lee Mei Ling',
          fileCount: 1,
          totalBilled: 0,
          totalPaid: 0,
          trustBalance: 0,
          outstandingBalance: 0,
          lastActivity: '2024-01-15'
        },
      ]
      setLedgers(mockData)
    } catch (error) {
      console.error('Error fetching ledgers:', error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchClientEntries(clientId: number) {
    // Mock entries for selected client
    const mockEntries: LedgerEntry[] = [
      {
        id: 1,
        date: '2024-01-20',
        fileId: 101,
        refNumber: 'SPA-2024-001',
        description: 'Trust deposit received',
        type: 'Trust Deposit',
        debit: 0,
        credit: 2000,
        balance: 2000
      },
      {
        id: 2,
        date: '2024-01-18',
        fileId: 101,
        refNumber: 'SPA-2024-001',
        description: 'Invoice INV-2024-0001 - Legal fees',
        type: 'Invoice',
        debit: 5740,
        credit: 0,
        balance: 5740
      },
      {
        id: 3,
        date: '2024-01-15',
        fileId: 101,
        refNumber: 'SPA-2024-001',
        description: 'Payment received - Bank transfer',
        type: 'Receipt',
        debit: 0,
        credit: 3000,
        balance: 2740
      },
      {
        id: 4,
        date: '2024-01-10',
        fileId: 102,
        refNumber: 'LOAN-2024-001',
        description: 'Invoice INV-2024-0010 - Loan documentation',
        type: 'Invoice',
        debit: 2760,
        credit: 0,
        balance: 5500
      },
    ]
    setClientEntries(mockEntries)
  }

  const handleClientSelect = (client: ClientLedger) => {
    setSelectedClient(client)
    fetchClientEntries(client.clientId)
  }

  const filteredLedgers = ledgers.filter(ledger => {
    const matchesSearch = ledger.clientName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'outstanding' && ledger.outstandingBalance > 0) ||
      (statusFilter === 'clear' && ledger.outstandingBalance === 0) ||
      (statusFilter === 'trust' && ledger.trustBalance > 0)

    return matchesSearch && matchesStatus
  })

  const totalOutstanding = ledgers.reduce((sum, l) => sum + l.outstandingBalance, 0)
  const totalTrustBalance = ledgers.reduce((sum, l) => sum + l.trustBalance, 0)
  const clientsWithOutstanding = ledgers.filter(l => l.outstandingBalance > 0).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Client Ledger</h1>
          <p className="text-muted-foreground">Individual client account statements</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchLedgers} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ledgers.length}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(totalOutstanding)}</div>
            <p className="text-xs text-muted-foreground">{clientsWithOutstanding} clients with balance</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trust Balances</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(totalTrustBalance)}</div>
            <p className="text-xs text-muted-foreground">Client funds held</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clear Accounts</CardTitle>
            <FileText className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {ledgers.filter(l => l.outstandingBalance === 0).length}
            </div>
            <p className="text-xs text-muted-foreground">Fully paid</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Client List */}
        <Card>
          <CardHeader>
            <CardTitle>Client Accounts</CardTitle>
            <CardDescription>Select a client to view their ledger</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search clients..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[160px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  <SelectItem value="outstanding">Outstanding</SelectItem>
                  <SelectItem value="clear">Clear</SelectItem>
                  <SelectItem value="trust">Has Trust</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Client List */}
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredLedgers.length > 0 ? (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {filteredLedgers.map((client) => (
                  <div
                    key={client.id}
                    onClick={() => handleClientSelect(client)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                      selectedClient?.id === client.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium">{client.clientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {client.fileCount} file(s) | Last: {new Date(client.lastActivity).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        {client.outstandingBalance > 0 ? (
                          <p className="font-semibold text-orange-600">
                            {formatCurrency(client.outstandingBalance)}
                          </p>
                        ) : (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">Clear</Badge>
                        )}
                        {client.trustBalance > 0 && (
                          <p className="text-xs text-blue-600">
                            Trust: {formatCurrency(client.trustBalance)}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground ml-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No clients found</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Client Ledger Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>
                  {selectedClient ? selectedClient.clientName : 'Select a Client'}
                </CardTitle>
                <CardDescription>
                  {selectedClient
                    ? `Account statement for ${selectedClient.clientName}`
                    : 'Click on a client to view their ledger'
                  }
                </CardDescription>
              </div>
              {selectedClient && (
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {selectedClient ? (
              <div className="space-y-4">
                {/* Client Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Billed</p>
                    <p className="text-lg font-semibold">{formatCurrency(selectedClient.totalBilled)}</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Paid</p>
                    <p className="text-lg font-semibold text-green-600">{formatCurrency(selectedClient.totalPaid)}</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-600">Trust Balance</p>
                    <p className="text-lg font-semibold text-blue-700">{formatCurrency(selectedClient.trustBalance)}</p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <p className="text-sm text-orange-600">Outstanding</p>
                    <p className="text-lg font-semibold text-orange-700">{formatCurrency(selectedClient.outstandingBalance)}</p>
                  </div>
                </div>

                {/* Transaction History */}
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Debit</TableHead>
                        <TableHead className="text-right">Credit</TableHead>
                        <TableHead className="text-right">Balance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clientEntries.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell className="text-sm">
                            {new Date(entry.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm">{entry.description}</p>
                              <Link
                                href={`/dashboard/files/${entry.fileId}`}
                                className="text-xs text-blue-600 hover:underline"
                              >
                                {entry.refNumber}
                              </Link>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-red-600">
                            {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                          </TableCell>
                          <TableCell className="text-right text-green-600">
                            {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(entry.balance)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <BookOpen className="w-16 h-16 mb-4 opacity-30" />
                <p>Select a client from the list to view their ledger</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
