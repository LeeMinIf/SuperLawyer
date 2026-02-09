"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { TrendingUp, Users, Target, Award } from "lucide-react"

interface MarketingData {
  clientAcquisition: Array<{
    month: string
    newClients: number
    newFiles: number
  }>
  fileSource: Array<{
    source: string
    fileCount: number
    clientCount: number
  }>
  topIntroducers: Array<{
    introducerName: string
    filesIntroduced: number
    clientsIntroduced: number
    totalRevenue: number
  }>
  conversionMetrics: {
    activeFiles: number
    completedFiles: number
    cancelledFiles: number
    totalFiles: number
    completionRate: number
    cancellationRate: number
  }
  fileTypeDistribution: Array<{
    fileType: string
    fileCount: number
    clientCount: number
    totalRevenue: number
  }>
  growthMetrics: {
    currentMonthFiles: number
    lastMonthFiles: number
    fileGrowthRate: number
    currentMonthClients: number
    lastMonthClients: number
    clientGrowthRate: number
  }
}

export function MarketingGrowthSummary() {
  const [marketingData, setMarketingData] = useState<MarketingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMarketingData() {
      try {
        const response = await fetch('/api/stats/partner-marketing-summary')
        const result = await response.json()

        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch marketing data')
        }

        setMarketingData(result.data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMarketingData()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Marketing & Growth Summary</CardTitle>
          <CardDescription>Loading marketing metrics...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error || !marketingData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Marketing & Growth Summary</CardTitle>
          <CardDescription className="text-red-600">Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Marketing & Growth Summary</h2>
        <p className="text-muted-foreground">Client acquisition and lead generation performance</p>
      </div>

      {/* Growth KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              File Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {marketingData.growthMetrics.fileGrowthRate > 0 ? '+' : ''}{marketingData.growthMetrics.fileGrowthRate}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {marketingData.growthMetrics.currentMonthFiles} files this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              Client Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {marketingData.growthMetrics.clientGrowthRate > 0 ? '+' : ''}{marketingData.growthMetrics.clientGrowthRate}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {marketingData.growthMetrics.currentMonthClients} clients this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Target className="h-4 w-4 text-purple-600" />
              Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {marketingData.conversionMetrics.completionRate}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {marketingData.conversionMetrics.completedFiles} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Award className="h-4 w-4 text-yellow-600" />
              Top Introducers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {marketingData.topIntroducers.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Active introducers</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Client Acquisition Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Client Acquisition Trend</CardTitle>
            <CardDescription>Last 6 months new clients and files</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={marketingData.clientAcquisition}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#F3F4F6' }}
                />
                <Line type="monotone" dataKey="newClients" stroke="#3B82F6" strokeWidth={2} name="New Clients" />
                <Line type="monotone" dataKey="newFiles" stroke="#10B981" strokeWidth={2} name="New Files" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* File Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>File Type Distribution</CardTitle>
            <CardDescription>Market demand by file type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={marketingData.fileTypeDistribution.slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="fileType" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#F3F4F6' }}
                />
                <Bar dataKey="fileCount" fill="#3B82F6" radius={[8, 8, 0, 0]} name="File Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Introducers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Introducers Performance</CardTitle>
          <CardDescription>Leading referral sources and their contribution</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Introducer</th>
                  <th className="text-center py-3 px-4">Files Introduced</th>
                  <th className="text-center py-3 px-4">Clients</th>
                  <th className="text-right py-3 px-4">Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {marketingData.topIntroducers.slice(0, 5).map((introducer, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{index + 1}</Badge>
                        <span className="font-medium">{introducer.introducerName}</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4 font-semibold text-blue-600 dark:text-blue-400">
                      {introducer.filesIntroduced}
                    </td>
                    <td className="text-center py-3 px-4">{introducer.clientsIntroduced}</td>
                    <td className="text-right py-3 px-4 font-semibold text-green-600 dark:text-green-400">
                      RM {introducer.totalRevenue.toLocaleString('en-MY')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
