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
  Building2,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface OfficeTransaction {
  id: number
  date: string
  description: string
  category: string
  type: 'Income' | 'Expense'
  amount: number
  balance: number
  reference: string
  payee?: string
}

export default function OfficeAccountPage() {
  const [transactions, setTransactions] = useState<OfficeTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  useEffect(() => {
    fetchTransactions()
  }, [])

  async function fetchTransactions() {
    setLoading(true)
    try {
      // Mock data - will be replaced with actual API
      const mockData: OfficeTransaction[] = [
        {
          id: 1,
          date: '2024-01-20',
          description: 'Legal fees transfer from Trust Account',
          category: 'Professional Fees',
          type: 'Income',
          amount: 5000,
          balance: 85000,
          reference: 'TFR-20240120-001'
        },
        {
          id: 2,
          date: '2024-01-19',
          description: 'Staff salary - January 2024',
          category: 'Salary',
          type: 'Expense',
          amount: 25000,
          balance: 80000,
          reference: 'SAL-202401',
          payee: 'Staff Payroll'
        },
        {
          id: 3,
          date: '2024-01-18',
          description: 'Office rental - January 2024',
          category: 'Rent',
          type: 'Expense',
          amount: 5000,
          balance: 105000,
          reference: 'RENT-202401',
          payee: 'Property Management Sdn Bhd'
        },
        {
          id: 4,
          date: '2024-01-17',
          description: 'Utility bills - TNB, Water',
          category: 'Utilities',
          type: 'Expense',
          amount: 1500,
          balance: 110000,
          reference: 'UTL-202401',
          payee: 'Various'
        },
        {
          id: 5,
          date: '2024-01-16',
          description: 'Professional indemnity insurance',
          category: 'Insurance',
          type: 'Expense',
          amount: 3000,
          balance: 111500,
          reference: 'INS-2024',
          payee: 'Insurance Co.'
        },
        {
          id: 6,
          date: '2024-01-15',
          description: 'Consultation fees received',
          category: 'Professional Fees',
          type: 'Income',
          amount: 2000,
          balance: 114500,
          reference: 'CONS-20240115'
        },
      ]
      setTransactions(mockData)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['Professional Fees', 'Salary', 'Rent', 'Utilities', 'Insurance', 'Office Supplies', 'Marketing', 'Others']

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch =
      tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.reference.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  const currentBalance = transactions.length > 0 ? transactions[0].balance : 0
  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0)
  const netIncome = totalIncome - totalExpenses

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Office Account</h1>
          <p className="text-muted-foreground">Firm operational and expense account</p>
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

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <Building2 className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{formatCurrency(currentBalance)}</div>
            <p className="text-xs text-muted-foreground">Available funds</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalIncome)}</div>
            <p className="text-xs text-muted-foreground">This period</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalExpenses)}</div>
            <p className="text-xs text-muted-foreground">This period</p>
          </CardContent>
        </Card>

        <Card className={`border-l-4 ${netIncome >= 0 ? 'border-l-emerald-500' : 'border-l-orange-500'}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Income</CardTitle>
            <DollarSign className={`h-4 w-4 ${netIncome >= 0 ? 'text-emerald-500' : 'text-orange-500'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netIncome >= 0 ? 'text-emerald-600' : 'text-orange-600'}`}>
              {formatCurrency(netIncome)}
            </div>
            <p className="text-xs text-muted-foreground">{netIncome >= 0 ? 'Profit' : 'Loss'}</p>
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
                  placeholder="Search by description or reference..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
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
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Payee</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>{new Date(tx.date).toLocaleDateString()}</TableCell>
                      <TableCell className="max-w-[250px]">
                        <p className="truncate">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">{tx.reference}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{tx.category}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {tx.payee || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={tx.type === 'Income' ? 'default' : 'destructive'}
                        >
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className={`text-right font-medium ${
                        tx.type === 'Income' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {tx.type === 'Income' ? '+' : '-'}{formatCurrency(tx.amount)}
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
              <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No transactions found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
