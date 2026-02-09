/**
 * Managing Partner Dashboard
 * READ-ONLY firm-wide overview for strategic decision-making
 *
 * Features:
 * - Firm Health KPIs (8 cards)
 * - No operational controls (view-only)
 * - Mobile-responsive layout
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AnimatedNumber, AnimatedCurrency, AnimatedPercentage } from "@/components/ui/animated-number"
import { DepartmentPerformanceTable } from "@/components/dashboard/DepartmentPerformanceTable"
import { TeamAccountabilityTable } from "@/components/dashboard/TeamAccountabilityTable"
import {
  TrendingUp,
  FileWarning,
  DollarSign,
  AlertCircle,
  PieChart,
  CheckCircle2,
  Clock,
  ArrowUp,
  ArrowDown
} from "lucide-react"

export default async function PartnerDashboardPage() {
  const session = await auth()

  // Authorization check - Partner role only
  if (session?.user?.role !== 'Partner') {
    redirect('/dashboard')
  }

  // Fetch firm health data from API
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const response = await fetch(`${baseUrl}/api/stats/partner`, {
    cache: 'no-store',
    headers: {
      Cookie: `next-auth.session-token=${session}` // Pass session for auth
    }
  })

  let firmHealth = {
    totalActiveFiles: 0,
    filesAtRisk: 0,
    monthlyRevenue: 0,
    outstandingFees: 0,
    cashFlow: {
      days_0_30: 0,
      days_31_60: 0,
      days_61_90: 0,
      days_90_plus: 0
    },
    completionRate: 0,
    avgTAT: 0,
    trend: {
      revenue: "+0%",
      files: "+0%",
      tat: "0 days"
    }
  }

  let lastUpdated = new Date().toISOString()

  if (response.ok) {
    const data = await response.json()
    if (data.success) {
      firmHealth = data.data.firmHealth
      lastUpdated = data.data.lastUpdated
    }
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Firm Health Overview</h1>
          <p className="text-muted-foreground">
            Strategic dashboard for {session.user.name} • Last updated:{" "}
            {new Date(lastUpdated).toLocaleTimeString('en-MY', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            })}
          </p>
        </div>
      </div>

      {/* KPI Cards - 8 Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Active Files */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Files</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedNumber value={firmHealth.totalActiveFiles} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <span className="text-blue-500">{firmHealth.trend.files}</span> vs last month
            </p>
          </CardContent>
        </Card>

        {/* Card 2: Files at Risk */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Files at Risk</CardTitle>
            <FileWarning className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedNumber value={firmHealth.filesAtRisk} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {firmHealth.filesAtRisk > 0 ? (
                <span className="text-orange-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Overdue or stalled
                </span>
              ) : (
                <span className="text-green-500">All files on track</span>
              )}
            </p>
          </CardContent>
        </Card>

        {/* Card 3: Monthly Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={firmHealth.monthlyRevenue} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <ArrowUp className="h-3 w-3 text-green-500" />
              <span className="text-green-500">{firmHealth.trend.revenue}</span> this month
            </p>
          </CardContent>
        </Card>

        {/* Card 4: Outstanding Fees */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={firmHealth.outstandingFees} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total unpaid fees
            </p>
          </CardContent>
        </Card>

        {/* Card 5: Cash Flow (0-30 days) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Outstanding</CardTitle>
            <PieChart className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={firmHealth.cashFlow.days_0_30} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              0-30 days ageing
            </p>
          </CardContent>
        </Card>

        {/* Card 6: Cash Flow (31-60 days) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Medium Ageing</CardTitle>
            <PieChart className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={firmHealth.cashFlow.days_31_60} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              31-60 days ageing
            </p>
          </CardContent>
        </Card>

        {/* Card 7: Completion Rate */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedPercentage value={firmHealth.completionRate} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Firm-wide success rate
            </p>
          </CardContent>
        </Card>

        {/* Card 8: Average TAT */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Turnaround</CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedNumber value={firmHealth.avgTAT} duration={2000} />
              <span className="text-sm text-muted-foreground ml-1">days</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {firmHealth.avgTAT <= 30 ? (
                <span className="text-green-500 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Within SLA
                </span>
              ) : (
                <span className="text-orange-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {firmHealth.trend.tat}
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Department Performance Snapshot */}
      <DepartmentPerformanceTable />

      {/* Partner/Manager Accountability View */}
      <TeamAccountabilityTable />
    </div>
  )
}
