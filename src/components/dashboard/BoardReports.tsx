"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Calendar, TrendingUp } from "lucide-react"

export function BoardReports() {
  const [generating, setGenerating] = useState<string | null>(null)

  const handleExport = async (reportType: string) => {
    setGenerating(reportType)

    // Simulate report generation
    setTimeout(() => {
      setGenerating(null)
      // In production, this would trigger actual PDF generation
      alert(`${reportType} report generated! (PDF export coming in future implementation)`)
    }, 2000)
  }

  const reports = [
    {
      id: 'executive-summary',
      title: 'Executive Summary',
      description: 'High-level overview of firm performance',
      icon: TrendingUp,
      color: 'text-blue-600'
    },
    {
      id: 'financial-report',
      title: 'Financial Performance Report',
      description: 'Comprehensive revenue and cash flow analysis',
      icon: FileText,
      color: 'text-green-600'
    },
    {
      id: 'risk-assessment',
      title: 'Risk Assessment Report',
      description: 'Compliance alerts and risk mitigation status',
      icon: FileText,
      color: 'text-red-600'
    },
    {
      id: 'department-analysis',
      title: 'Department Performance Analysis',
      description: 'Department-wise metrics and comparisons',
      icon: FileText,
      color: 'text-purple-600'
    },
    {
      id: 'marketing-report',
      title: 'Marketing & Growth Report',
      description: 'Client acquisition and lead conversion metrics',
      icon: FileText,
      color: 'text-orange-600'
    },
    {
      id: 'monthly-dashboard',
      title: 'Monthly Dashboard Export',
      description: 'Complete dashboard snapshot',
      icon: Calendar,
      color: 'text-teal-600'
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Board-Ready Reports</h2>
          <p className="text-muted-foreground">Export comprehensive reports for board meetings</p>
        </div>
        <Badge variant="outline" className="text-xs">
          PDF Export Coming Soon
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => {
          const Icon = report.icon
          const isGenerating = generating === report.id

          return (
            <Card key={report.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <Icon className={`h-8 w-8 ${report.color}`} />
                  {report.id === 'executive-summary' && (
                    <Badge variant="secondary" className="text-xs">Recommended</Badge>
                  )}
                </div>
                <CardTitle className="text-lg mt-2">{report.title}</CardTitle>
                <CardDescription className="text-xs">{report.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => handleExport(report.title)}
                  disabled={isGenerating}
                  className="w-full"
                  variant="outline"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Export Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Export Notes</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>• Reports include data from all departments and file types</p>
          <p>• Exports are timestamped with generation date</p>
          <p>• PDF generation uses Puppeteer (implementation pending)</p>
          <p>• All sensitive data is included (Partner/Admin access required)</p>
        </CardContent>
      </Card>
    </div>
  )
}
