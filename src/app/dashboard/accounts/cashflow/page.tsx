'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  RefreshCw,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Calendar
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface CashflowEntry {
  id: number
  date: string
  description: string
  type: 'Inflow' | 'Outflow'
  category: string
  amount: number
  balance: number
  account: 'Trust Account' | 'Office Account'
}

interface MonthlySummary {
  month: string
  inflow: number
  outflow: number
  net: number
}

export default function CashflowPage() {
  const [entries, setEntries] = useState<CashflowEntry[]>([])
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString())
  const [selectedMonth, setSelectedMonth] = useState<string>('all')
  const [selectedAccount, setSelectedAccount] = useState<string>('all')

  useEffect(() => {
    fetchCashflowData()
  }, [selectedYear, selectedMonth])

  async function fetchCashflowData() {
    setLoading(true)
    try {
      // Mock data - will be replaced with actual API
      const mockEntries: CashflowEntry[] = [
        {
          id: 1,
          date: '2024-01-20',
          description: 'Payment received - Ahmad bin Abdullah (SPA-2024-001)',
          type: 'Inflow',
          category: 'Client Payment',
          amount: 2000,
          balance: 52000,
          account: 'Trust Account'
        },
        {
          id: 2,
          date: '2024-01-19',
          description: 'Payment received - Tan Wei Ming (LOAN-2024-015)',
          type: 'Inflow',
          category: 'Client Payment',
          amount: 3339,
          balance: 50000,
          account: 'Trust Account'
        },
        {
          id: 3,
          date: '2024-01-18',
          description: 'Stamp duty payment - SPA-2024-001',
          type: 'Outflow',
          category: 'Disbursement',
          amount: 1500,
          balance: 46661,
          account: 'Trust Account'
        },
        {
          id: 4,
          date: '2024-01-18',
          description: 'Legal fees transfer - January 2024',
          type: 'Inflow',
          category: 'Fee Transfer',
          amount: 5000,
          balance: 25000,
          account: 'Office Account'
        },
        {
          id: 5,
          date: '2024-01-17',
          description: 'Staff salary payment',
          type: 'Outflow',
          category: 'Salary',
          amount: 15000,
          balance: 20000,
          account: 'Office Account'
        },
        {
          id: 6,
          date: '2024-01-15',
          description: 'Court filing fees - LIT-2024-002',
          type: 'Outflow',
          category: 'Disbursement',
          amount: 500,
          balance: 35000,
          account: 'Office Account'
        },
      ]

      const mockMonthlySummary: MonthlySummary[] = [
        { month: 'January 2024', inflow: 45000, outflow: 32000, net: 13000 },
        { month: 'December 2023', inflow: 52000, outflow: 38000, net: 14000 },
        { month: 'November 2023', inflow: 48000, outflow: 35000, net: 13000 },
        { month: 'October 2023', inflow: 55000, outflow: 40000, net: 15000 },
        { month: 'September 2023', inflow: 42000, outflow: 30000, net: 12000 },
        { month: 'August 2023', inflow: 50000, outflow: 36000, net: 14000 },
      ]

      setEntries(mockEntries)
      setMonthlySummary(mockMonthlySummary)
    } catch (error) {
      console.error('Error fetching cashflow data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredEntries = entries.filter(entry => {
    const matchesAccount = selectedAccount === 'all' || entry.account === selectedAccount
    return matchesAccount
  })

  const totalInflow = filteredEntries.filter(e => e.type === 'Inflow').reduce((sum, e) => sum + e.amount, 0)
  const totalOutflow = filteredEntries.filter(e => e.type === 'Outflow').reduce((sum, e) => sum + e.amount, 0)
  const netCashflow = totalInflow - totalOutflow

  const years = ['2024', '2023', '2022']
  const months = [
    { value: 'all', label: 'All Months' },
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Cashflow Report</h1>
          <p className="text-muted-foreground">Track money in and out of firm accounts</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchCashflowData} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inflow</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalInflow)}</div>
            <p className="text-xs text-muted-foreground">Money received</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outflow</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalOutflow)}</div>
            <p className="text-xs text-muted-foreground">Money spent</p>
          </CardContent>
        </Card>

        <Card className={`border-l-4 ${netCashflow >= 0 ? 'border-l-emerald-500' : 'border-l-orange-500'}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Cashflow</CardTitle>
            {netCashflow >= 0 ? <TrendingUp className="h-4 w-4 text-emerald-500" /> : <TrendingDown className="h-4 w-4 text-orange-500" />}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netCashflow >= 0 ? 'text-emerald-600' : 'text-orange-600'}`}>
              {formatCurrency(netCashflow)}
            </div>
            <p className="text-xs text-muted-foreground">{netCashflow >= 0 ? 'Positive balance' : 'Negative balance'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-full md:w-[150px]">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {years.map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                {months.map(month => (
                  <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedAccount} onValueChange={setSelectedAccount}>
              <SelectTrigger className="w-full md:w-[180px]">
                <DollarSign className="w-4 h-4 mr-2" />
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

      {/* Monthly Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Summary</CardTitle>
          <CardDescription>Cashflow trends over recent months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Inflow</TableHead>
                  <TableHead className="text-right">Outflow</TableHead>
                  <TableHead className="text-right">Net</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlySummary.map((summary) => (
                  <TableRow key={summary.month}>
                    <TableCell className="font-medium">{summary.month}</TableCell>
                    <TableCell className="text-right text-green-600">{formatCurrency(summary.inflow)}</TableCell>
                    <TableCell className="text-right text-red-600">{formatCurrency(summary.outflow)}</TableCell>
                    <TableCell className={`text-right font-semibold ${summary.net >= 0 ? 'text-emerald-600' : 'text-orange-600'}`}>
                      {formatCurrency(summary.net)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Details */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction Details</CardTitle>
          <CardDescription>
            {filteredEntries.length} transaction(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredEntries.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
                      <TableCell className="max-w-[300px]">
                        <p className="truncate">{entry.description}</p>
                      </TableCell>
                      <TableCell>{entry.category}</TableCell>
                      <TableCell>{entry.account}</TableCell>
                      <TableCell className={`text-right font-medium ${entry.type === 'Inflow' ? 'text-green-600' : 'text-red-600'}`}>
                        {entry.type === 'Inflow' ? '+' : '-'}{formatCurrency(entry.amount)}
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(entry.balance)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No transactions found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
