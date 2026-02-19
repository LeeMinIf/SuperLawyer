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
  Wallet,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  DollarSign
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

interface TrustTransaction {
  id: number
  date: string
  fileId: number
  refNumber: string
  clientName: string
  description: string
  type: 'Deposit' | 'Withdrawal' | 'Transfer'
  amount: number
  balance: number
  reference: string
}

export default function TrustAccountPage() {
  const [transactions, setTransactions] = useState<TrustTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  useEffect(() => {
    fetchTransactions()
  }, [])

  async function fetchTransactions() {
    setLoading(true)
    try {
      // Mock data - will be replaced with actual API
      const mockData: TrustTransaction[] = [
        {
          id: 1,
          date: '2024-01-20',
          fileId: 101,
          refNumber: 'SPA-2024-001',
          clientName: 'Ahmad bin Abdullah',
          description: 'Client deposit - Legal fees',
          type: 'Deposit',
          amount: 5000,
          balance: 55000,
          reference: 'TRF-20240120-001'
        },
        {
          id: 2,
          date: '2024-01-19',
          fileId: 102,
          refNumber: 'LOAN-2024-015',
          clientName: 'Tan Wei Ming',
          description: 'Client deposit - Full payment',
          type: 'Deposit',
          amount: 3339,
          balance: 50000,
          reference: 'OL-20240119-002'
        },
        {
          id: 3,
          date: '2024-01-18',
          fileId: 101,
          refNumber: 'SPA-2024-001',
          clientName: 'Ahmad bin Abdullah',
          description: 'Stamp duty payment to LHDN',
          type: 'Withdrawal',
          amount: 1500,
          balance: 46661,
          reference: 'STD-20240118-001'
        },
        {
          id: 4,
          date: '2024-01-18',
          fileId: 0,
          refNumber: '-',
          clientName: 'Firm Transfer',
          description: 'Legal fees transfer to Office Account',
          type: 'Transfer',
          amount: 5000,
          balance: 45161,
          reference: 'TFR-20240118-001'
        },
        {
          id: 5,
          date: '2024-01-17',
          fileId: 103,
          refNumber: 'SPA-2024-003',
          clientName: 'Muthu Samy',
          description: 'Client deposit - Stage 1',
          type: 'Deposit',
          amount: 3000,
          balance: 50161,
          reference: 'TRF-20240117-001'
        },
      ]
      setTransactions(mockData)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch =
      tx.refNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.description.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType = typeFilter === 'all' || tx.type === typeFilter

    return matchesSearch && matchesType
  })

  const currentBalance = transactions.length > 0 ? transactions[0].balance : 0
  const totalDeposits = transactions.filter(t => t.type === 'Deposit').reduce((sum, t) => sum + t.amount, 0)
  const totalWithdrawals = transactions.filter(t => t.type === 'Withdrawal').reduce((sum, t) => sum + t.amount, 0)
  const totalTransfers = transactions.filter(t => t.type === 'Transfer').reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trust Account</h1>
          <p className="text-muted-foreground">Client money held in trust - Bar Council compliant</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchTransactions} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Record Transaction
          </Button>
        </div>
      </div>

      {/* Warning Banner */}
      <Card className="border-amber-300 bg-amber-50">
        <CardContent className="flex items-center gap-3 py-4">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <div>
            <p className="font-medium text-amber-800">Trust Account Compliance</p>
            <p className="text-sm text-amber-700">
              This account holds client money. All transactions must comply with Bar Council Trust Account Rules.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{formatCurrency(currentBalance)}</div>
            <p className="text-xs text-muted-foreground">Client funds held</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalDeposits)}</div>
            <p className="text-xs text-muted-foreground">This period</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalWithdrawals)}</div>
            <p className="text-xs text-muted-foreground">Disbursements</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transfers Out</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(totalTransfers)}</div>
            <p className="text-xs text-muted-foreground">To Office Account</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ref number, client, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Deposit">Deposits</SelectItem>
                <SelectItem value="Withdrawal">Withdrawals</SelectItem>
                <SelectItem value="Transfer">Transfers</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            {filteredTransactions.length} transaction(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredTransactions.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>File Ref</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>{new Date(tx.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {tx.fileId > 0 ? (
                          <Link
                            href={`/dashboard/files/${tx.fileId}`}
                            className="text-blue-600 hover:underline"
                          >
                            {tx.refNumber}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">{tx.refNumber}</span>
                        )}
                      </TableCell>
                      <TableCell>{tx.clientName}</TableCell>
                      <TableCell className="max-w-[250px]">
                        <p className="truncate">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">{tx.reference}</p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={tx.type === 'Deposit' ? 'default' : tx.type === 'Withdrawal' ? 'destructive' : 'secondary'}
                        >
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className={`text-right font-medium ${
                        tx.type === 'Deposit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {tx.type === 'Deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(tx.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No transactions found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
