"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, DollarSign, Users, Clock, TrendingDown } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface RiskData {
  summary: {
    totalOverdueFiles: number
    totalAgedReceivables: number
    totalAgedAmount: number
    stalledFiles: number
  }
  overdueFiles: Array<{
    fileId: number
    refNumber: string
    fileType: string
    clientName: string
    picName: string
    departmentName: string
    overdueStagesCount: number
    oldestDueDate: string | null
    daysOverdue: number
    riskLevel: string
  }>
  highValueRisk: Array<{
    fileId: number
    refNumber: string
    fileType: string
    clientName: string
    totalQuotation: number
    balanceUnpaid: number
    daysSinceUpdate: number
    riskLevel: string
  }>
  overloadedPICs: Array<{
    userId: number
    picName: string
    departmentName: string
    activeFiles: number
    overdueStages: number
    avgResponseTime: number
    workloadLevel: string
  }>
  agedReceivables: Array<{
    fileId: number
    refNumber: string
    fileType: string
    clientName: string
    balanceUnpaid: number
    daysOutstanding: number
    riskLevel: string
  }>
}

const getRiskBadgeVariant = (level: string) => {
  switch (level) {
    case 'Critical': return 'destructive'
    case 'High': return 'destructive'
    case 'Medium': return 'secondary'
    default: return 'outline'
  }
}

export function RiskComplianceMonitor() {
  const [riskData, setRiskData] = useState<RiskData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchRiskData() {
      try {
        const response = await fetch('/api/stats/partner-risk-alerts')
        const result = await response.json()

        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch risk data')
        }

        setRiskData(result.data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchRiskData()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Risk & Compliance Monitor</CardTitle>
          <CardDescription>Loading risk alerts...</CardDescription>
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
          <CardTitle>Risk & Compliance Monitor</CardTitle>
          <CardDescription className="text-red-600">Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!riskData) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Risk & Compliance Monitor</h2>
          <p className="text-muted-foreground">Real-time alerts and risk assessment</p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              Overdue Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {riskData.summary.totalOverdueFiles}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Requires immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-orange-600" />
              Aged Receivables
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {riskData.summary.totalAgedReceivables}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              RM {riskData.summary.totalAgedAmount.toLocaleString('en-MY')} outstanding
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-yellow-600" />
              Stalled Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {riskData.summary.stalledFiles}
            </div>
            <p className="text-xs text-muted-foreground mt-1">No activity &gt;30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              Resource Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {riskData.overloadedPICs.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Overloaded PICs</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabbed Risk Details */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Details</CardTitle>
          <CardDescription>Drill-down analysis by risk category</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overdue" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overdue">
                Overdue Files ({riskData.overdueFiles.length})
              </TabsTrigger>
              <TabsTrigger value="highvalue">
                High Value ({riskData.highValueRisk.length})
              </TabsTrigger>
              <TabsTrigger value="resources">
                Resources ({riskData.overloadedPICs.length})
              </TabsTrigger>
              <TabsTrigger value="receivables">
                Receivables ({riskData.agedReceivables.length})
              </TabsTrigger>
            </TabsList>

            {/* Overdue Files Tab */}
            <TabsContent value="overdue" className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-semibold">Ref Number</th>
                      <th className="text-left py-3 px-4 font-semibold">Client</th>
                      <th className="text-center py-3 px-4 font-semibold">PIC</th>
                      <th className="text-center py-3 px-4 font-semibold">Overdue Stages</th>
                      <th className="text-center py-3 px-4 font-semibold">Days Overdue</th>
                      <th className="text-center py-3 px-4 font-semibold">Risk Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riskData.overdueFiles.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-green-600 dark:text-green-400">
                          ✓ No overdue files - All on track!
                        </td>
                      </tr>
                    ) : (
                      riskData.overdueFiles.map((file, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium">{file.refNumber}</p>
                              <p className="text-xs text-muted-foreground">{file.fileType}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">{file.clientName}</td>
                          <td className="text-center py-3 px-4">
                            <div>
                              <p className="text-sm">{file.picName}</p>
                              <p className="text-xs text-muted-foreground">{file.departmentName}</p>
                            </div>
                          </td>
                          <td className="text-center py-3 px-4">
                            <Badge variant="destructive">{file.overdueStagesCount}</Badge>
                          </td>
                          <td className="text-center py-3 px-4 font-semibold text-red-600 dark:text-red-400">
                            {file.daysOverdue} days
                          </td>
                          <td className="text-center py-3 px-4">
                            <Badge variant={getRiskBadgeVariant(file.riskLevel)}>
                              {file.riskLevel}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* High Value Risk Tab */}
            <TabsContent value="highvalue" className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-semibold">Ref Number</th>
                      <th className="text-left py-3 px-4 font-semibold">Client</th>
                      <th className="text-right py-3 px-4 font-semibold">Total Quoted</th>
                      <th className="text-right py-3 px-4 font-semibold">Unpaid</th>
                      <th className="text-center py-3 px-4 font-semibold">Days Since Update</th>
                      <th className="text-center py-3 px-4 font-semibold">Risk Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riskData.highValueRisk.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-green-600 dark:text-green-400">
                          ✓ No high-value files at risk
                        </td>
                      </tr>
                    ) : (
                      riskData.highValueRisk.map((file, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium">{file.refNumber}</p>
                              <p className="text-xs text-muted-foreground">{file.fileType}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">{file.clientName}</td>
                          <td className="text-right py-3 px-4 font-semibold">
                            RM {file.totalQuotation.toLocaleString('en-MY')}
                          </td>
                          <td className="text-right py-3 px-4 font-semibold text-orange-600 dark:text-orange-400">
                            RM {file.balanceUnpaid.toLocaleString('en-MY')}
                          </td>
                          <td className="text-center py-3 px-4">{file.daysSinceUpdate} days</td>
                          <td className="text-center py-3 px-4">
                            <Badge variant={getRiskBadgeVariant(file.riskLevel)}>
                              {file.riskLevel}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Overloaded PICs Tab */}
            <TabsContent value="resources" className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-semibold">PIC Name</th>
                      <th className="text-left py-3 px-4 font-semibold">Department</th>
                      <th className="text-center py-3 px-4 font-semibold">Active Files</th>
                      <th className="text-center py-3 px-4 font-semibold">Overdue Stages</th>
                      <th className="text-center py-3 px-4 font-semibold">Avg Response Time</th>
                      <th className="text-center py-3 px-4 font-semibold">Workload Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riskData.overloadedPICs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-green-600 dark:text-green-400">
                          ✓ All PICs have manageable workload
                        </td>
                      </tr>
                    ) : (
                      riskData.overloadedPICs.map((pic, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 px-4 font-medium">{pic.picName}</td>
                          <td className="py-3 px-4">{pic.departmentName}</td>
                          <td className="text-center py-3 px-4 font-semibold text-blue-600 dark:text-blue-400">
                            {pic.activeFiles}
                          </td>
                          <td className="text-center py-3 px-4">
                            {pic.overdueStages > 0 ? (
                              <Badge variant="destructive">{pic.overdueStages}</Badge>
                            ) : (
                              <span className="text-muted-foreground">0</span>
                            )}
                          </td>
                          <td className="text-center py-3 px-4">{pic.avgResponseTime}h</td>
                          <td className="text-center py-3 px-4">
                            <Badge variant={getRiskBadgeVariant(pic.workloadLevel)}>
                              {pic.workloadLevel}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Aged Receivables Tab */}
            <TabsContent value="receivables" className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-semibold">Ref Number</th>
                      <th className="text-left py-3 px-4 font-semibold">Client</th>
                      <th className="text-right py-3 px-4 font-semibold">Unpaid Amount</th>
                      <th className="text-center py-3 px-4 font-semibold">Days Outstanding</th>
                      <th className="text-center py-3 px-4 font-semibold">Risk Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riskData.agedReceivables.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-green-600 dark:text-green-400">
                          ✓ No aged receivables &gt;60 days
                        </td>
                      </tr>
                    ) : (
                      riskData.agedReceivables.map((file, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium">{file.refNumber}</p>
                              <p className="text-xs text-muted-foreground">{file.fileType}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">{file.clientName}</td>
                          <td className="text-right py-3 px-4 font-semibold text-orange-600 dark:text-orange-400">
                            RM {file.balanceUnpaid.toLocaleString('en-MY')}
                          </td>
                          <td className="text-center py-3 px-4 font-semibold">{file.daysOutstanding} days</td>
                          <td className="text-center py-3 px-4">
                            <Badge variant={getRiskBadgeVariant(file.riskLevel)}>
                              {file.riskLevel}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
