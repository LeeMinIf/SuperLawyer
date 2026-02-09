"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts"
import { TrendingUp, DollarSign, AlertCircle, CheckCircle2 } from "lucide-react"

interface FinancialData {
  monthlyRevenue: Array<{
    month: string
    revenue: number
    quoted: number
    unpaid: number
  }>
  revenueByDepartment: Array<{
    departmentName: string
    departmentColor: string
    revenue: number
    totalQuoted: number
    fileCount: number
  }>
  paymentStatus: Array<{
    status: string
    count: number
    totalPaid: number
    totalUnpaid: number
  }>
  cashFlowAgeing: Array<{
    ageRange: string
    count: number
    outstanding: number
  }>
  revenueByFileType: Array<{
    fileType: string
    fileCount: number
    revenue: number
    avgRevenue: number
  }>
  collectionEfficiency: {
    fullyPaidCount: number
    totalInvoices: number
    totalCollected: number
    totalInvoiced: number
    collectionRate: number
    fullyPaidRate: number
  }
}

const COLORS = {
  primary: '#3B82F6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#9B59B6',
  teal: '#14B8A6',
  pink: '#EC4899'
}

const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#9B59B6', '#14B8A6', '#EC4899', '#6B7280']

export function FinancialControlPanel() {
  const [financialData, setFinancialData] = useState<FinancialData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchFinancialData() {
      try {
        const response = await fetch('/api/stats/partner-financial-breakdown')
        const result = await response.json()

        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch financial data')
        }

        setFinancialData(result.data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchFinancialData()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Financial Control Panel</CardTitle>
          <CardDescription>Loading financial metrics...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Financial Control Panel</CardTitle>
          <CardDescription className="text-red-600">Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!financialData) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Financial Control Panel</h2>
          <p className="text-muted-foreground">Comprehensive revenue and cash flow analysis</p>
        </div>
      </div>

      {/* Collection Efficiency KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {financialData.collectionEfficiency.collectionRate}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              RM {financialData.collectionEfficiency.totalCollected.toLocaleString('en-MY')} collected
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Fully Paid Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {financialData.collectionEfficiency.fullyPaidRate}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {financialData.collectionEfficiency.fullyPaidCount} / {financialData.collectionEfficiency.totalInvoices} invoices
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              RM {financialData.collectionEfficiency.totalInvoiced.toLocaleString('en-MY')}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              RM {(financialData.collectionEfficiency.totalInvoiced - financialData.collectionEfficiency.totalCollected).toLocaleString('en-MY')}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Pending collection</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Monthly Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Monthly Revenue Trend
            </CardTitle>
            <CardDescription>Last 6 months revenue vs quoted amounts</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={financialData.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F3F4F6'
                  }}
                  formatter={(value: number) => `RM ${value.toLocaleString('en-MY')}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke={COLORS.success}
                  strokeWidth={2}
                  name="Revenue Collected"
                  dot={{ fill: COLORS.success }}
                />
                <Line
                  type="monotone"
                  dataKey="quoted"
                  stroke={COLORS.primary}
                  strokeWidth={2}
                  name="Total Quoted"
                  dot={{ fill: COLORS.primary }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue by Department */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Revenue by Department
            </CardTitle>
            <CardDescription>Department contribution to total revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={financialData.revenueByDepartment}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="departmentName" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F3F4F6'
                  }}
                  formatter={(value: number) => `RM ${value.toLocaleString('en-MY')}`}
                />
                <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]}>
                  {financialData.revenueByDepartment.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.departmentColor || PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Payment Status Distribution
            </CardTitle>
            <CardDescription>Current payment status across all files</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={financialData.paymentStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ status, count }) => `${status}: ${count}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                  nameKey="status"
                >
                  {financialData.paymentStatus.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.status === 'Paid' ? COLORS.success : entry.status === 'Partial' ? COLORS.warning : COLORS.danger}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F3F4F6'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cash Flow Ageing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              Cash Flow Ageing Analysis
            </CardTitle>
            <CardDescription>Outstanding payments by age bracket</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={financialData.cashFlowAgeing} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis type="number" stroke="#9CA3AF" fontSize={12} />
                <YAxis dataKey="ageRange" type="category" stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F3F4F6'
                  }}
                  formatter={(value: number) => `RM ${value.toLocaleString('en-MY')}`}
                />
                <Bar dataKey="outstanding" name="Outstanding Amount" radius={[0, 8, 8, 0]}>
                  {financialData.cashFlowAgeing.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.ageRange === '0-30 days'
                          ? COLORS.success
                          : entry.ageRange === '31-60 days'
                          ? COLORS.warning
                          : COLORS.danger
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Revenue by File Type Table */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue by File Type</CardTitle>
          <CardDescription>Top revenue-generating case types</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-semibold">File Type</th>
                  <th className="text-center py-3 px-4 font-semibold">File Count</th>
                  <th className="text-right py-3 px-4 font-semibold">Total Revenue</th>
                  <th className="text-right py-3 px-4 font-semibold">Avg Revenue</th>
                  <th className="text-center py-3 px-4 font-semibold">% of Total</th>
                </tr>
              </thead>
              <tbody>
                {financialData.revenueByFileType.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-muted-foreground">
                      No file type data available
                    </td>
                  </tr>
                ) : (
                  financialData.revenueByFileType.map((fileType, index) => {
                    const totalRevenue = financialData.revenueByFileType.reduce((sum, ft) => sum + ft.revenue, 0)
                    const percentage = totalRevenue > 0 ? ((fileType.revenue / totalRevenue) * 100).toFixed(1) : '0.0'

                    return (
                      <tr
                        key={index}
                        className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <Badge variant="outline">{fileType.fileType}</Badge>
                        </td>
                        <td className="text-center py-3 px-4 font-semibold text-blue-600 dark:text-blue-400">
                          {fileType.fileCount}
                        </td>
                        <td className="text-right py-3 px-4 font-semibold text-green-600 dark:text-green-400">
                          RM {fileType.revenue.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="text-right py-3 px-4 text-muted-foreground">
                          RM {fileType.avgRevenue.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="text-center py-3 px-4">
                          <span className="font-semibold">{percentage}%</span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
