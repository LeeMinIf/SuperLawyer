"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  TrendingUp,
  Users,
  FileText,
  DollarSign,
  Award,
  Calendar,
  ArrowUpDown,
  Star,
  Target,
  BarChart3,
  Download
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AnimatedCounter } from "@/components/ui/animated-counter"

// Types
interface PerformanceStats {
  totalFiles: number
  totalValue: number
  totalAgencies: number
  totalAgents: number
  monthlyFiles: number
  quarterlyFiles: number
  yearlyFiles: number
  conversionRate: number
}

interface AgencyPerformance {
  id: number
  name: string
  code: string
  totalFiles: number
  totalValue: number
  monthlyFiles: number
  quarterlyFiles: number
  rank: number
  isStarred?: boolean
}

interface AgentPerformance {
  id: number
  name: string
  agencyName: string
  totalFiles: number
  totalValue: number
  rank: number
}

interface MonthlyBreakdown {
  month: string
  files: number
  value: number
}

export default function MarketingPerformancePage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<PerformanceStats | null>(null)
  const [agencies, setAgencies] = useState<AgencyPerformance[]>([])
  const [agents, setAgents] = useState<AgentPerformance[]>([])
  const [monthlyData, setMonthlyData] = useState<MonthlyBreakdown[]>([])
  const [sortBy, setSortBy] = useState<"files" | "value" | "name">("files")
  const [selectedYear, setSelectedYear] = useState(2025) // Default to 2025 where we have data

  useEffect(() => {
    fetchPerformanceData()
  }, [selectedYear])

  const fetchPerformanceData = async () => {
    try {
      setLoading(true)

      // Fetch from API
      const res = await fetch(`/api/marketing/performance?year=${selectedYear}`)
      const result = await res.json()

      if (result.success) {
        setStats(result.data.stats)
        setAgencies(result.data.agencies)
        setAgents(result.data.agents)
        setMonthlyData(result.data.monthlyBreakdown)
      } else {
        console.error("Failed to fetch performance data:", result.error)
      }

    } catch (error) {
      console.error("Failed to fetch performance data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSort = (type: "files" | "value" | "name") => {
    setSortBy(type)
    const sorted = [...agencies].sort((a, b) => {
      if (type === "files") return b.totalFiles - a.totalFiles
      if (type === "value") return b.totalValue - a.totalValue
      if (type === "name") return a.name.localeCompare(b.name)
      return 0
    })
    setAgencies(sorted)
  }

  const formatCurrency = (amount: number) => {
    return `RM ${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true,
    })}`
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Badge className="bg-yellow-500 hover:bg-yellow-600">🥇 #1</Badge>
    if (rank === 2) return <Badge className="bg-gray-400 hover:bg-gray-500">🥈 #2</Badge>
    if (rank === 3) return <Badge className="bg-orange-600 hover:bg-orange-700">🥉 #3</Badge>
    return <Badge variant="outline">#{rank}</Badge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading performance data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 bg-white">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Marketing Performance Dashboard
          </h1>
          <p className="text-slate-600 mt-2">
            Track agency & agent performance, file submissions, and revenue metrics
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-4 py-2 border rounded-lg bg-white"
          >
            <option value={2025}>2025</option>
            <option value={2024}>2024</option>
            <option value={2023}>2023</option>
          </select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Overview Stats - Minimal Clean Design */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-slate-700 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Files ({selectedYear})</CardTitle>
            <FileText className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              <AnimatedCounter value={stats?.totalFiles || 0} duration={1500} />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              +<AnimatedCounter value={stats?.monthlyFiles || 0} duration={1200} /> this month
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-slate-700 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Value</CardTitle>
            <DollarSign className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              <AnimatedCounter
                value={stats?.totalValue || 0}
                duration={2000}
                prefix="RM "
                formatNumber={true}
                decimals={2}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Total revenue tracked
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-slate-700 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Active Agencies</CardTitle>
            <Users className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              <AnimatedCounter value={stats?.totalAgencies || 0} duration={1200} />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              <AnimatedCounter value={stats?.totalAgents || 0} duration={1200} /> total agents
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-slate-700 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Quarterly Files</CardTitle>
            <Target className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              <AnimatedCounter value={stats?.quarterlyFiles || 0} duration={1500} />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              This quarter
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Different Views */}
      <Tabs defaultValue="agencies" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="agencies">
            <Users className="h-4 w-4 mr-2" />
            Agencies
          </TabsTrigger>
          <TabsTrigger value="agents">
            <Award className="h-4 w-4 mr-2" />
            Agents
          </TabsTrigger>
          <TabsTrigger value="breakdown">
            <BarChart3 className="h-4 w-4 mr-2" />
            Breakdown
          </TabsTrigger>
        </TabsList>

        {/* Agency Performance Tab */}
        <TabsContent value="agencies" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Agency Performance</h2>
            <div className="flex gap-2">
              <Button
                variant={sortBy === "files" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSort("files")}
              >
                <ArrowUpDown className="h-4 w-4 mr-1" />
                By Files
              </Button>
              <Button
                variant={sortBy === "value" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSort("value")}
              >
                <DollarSign className="h-4 w-4 mr-1" />
                By Value
              </Button>
              <Button
                variant={sortBy === "name" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSort("name")}
              >
                A-Z
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {agencies.map((agency) => (
              <Card
                key={agency.id}
                className={`hover:shadow-lg transition-all ${
                  agency.isStarred ? "border-2 border-yellow-400 shadow-yellow-100" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{agency.name}</CardTitle>
                        {agency.isStarred && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                      </div>
                      <CardDescription className="font-mono text-xs mt-1">
                        {agency.code}
                      </CardDescription>
                    </div>
                    {getRankBadge(agency.rank)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* File Stats */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-sm font-medium text-slate-700">Total Files</span>
                      <span className="text-2xl font-bold text-slate-900">
                        <AnimatedCounter value={agency.totalFiles} duration={1200} />
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-sm font-medium text-slate-700">Total Value</span>
                      <span className="text-lg font-bold text-slate-900">
                        <AnimatedCounter
                          value={agency.totalValue}
                          duration={1500}
                          prefix="RM "
                          formatNumber={true}
                          decimals={2}
                        />
                      </span>
                    </div>
                  </div>

                  {/* Period Breakdown */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t">
                    <div className="text-center">
                      <div className="text-xs text-slate-500">Monthly</div>
                      <div className="text-lg font-bold text-slate-900">
                        <AnimatedCounter value={agency.monthlyFiles} duration={1000} />
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-slate-500">Quarterly</div>
                      <div className="text-lg font-bold text-slate-900">
                        <AnimatedCounter value={agency.quarterlyFiles} duration={1000} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Agent Leaderboard Tab */}
        <TabsContent value="agents" className="space-y-4">
          <h2 className="text-2xl font-bold">Top Performing Agents</h2>

          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {agents.map((agent, index) => (
                  <div
                    key={`${agent.name}-${agent.agencyName}-${index}`}
                    className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 text-center">
                        {getRankBadge(agent.rank)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{agent.name}</h3>
                        <p className="text-sm text-muted-foreground">{agent.agencyName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-sm text-slate-500">Files</div>
                        <div className="text-xl font-bold text-slate-900">
                          <AnimatedCounter value={agent.totalFiles} duration={1200} />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-slate-500">Total Value</div>
                        <div className="text-lg font-bold text-slate-900">
                          <AnimatedCounter
                            value={agent.totalValue}
                            duration={1500}
                            prefix="RM "
                            formatNumber={true}
                            decimals={2}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly/Quarterly Breakdown Tab */}
        <TabsContent value="breakdown" className="space-y-4">
          <h2 className="text-2xl font-bold">Monthly Performance Breakdown</h2>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {monthlyData.map((month) => (
              <Card key={month.month} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {month.month} {selectedYear}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-200">
                    <span className="text-sm text-slate-700">Files</span>
                    <span className="text-xl font-bold text-slate-900">
                      <AnimatedCounter value={month.files} duration={1000} />
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-200">
                    <span className="text-sm text-slate-700">Value</span>
                    <span className="text-lg font-bold text-slate-900">
                      <AnimatedCounter
                        value={month.value}
                        duration={1300}
                        prefix="RM "
                        formatNumber={true}
                        decimals={2}
                      />
                    </span>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="text-xs text-slate-500">Avg per File</div>
                    <div className="text-sm font-semibold text-slate-900">
                      <AnimatedCounter
                        value={Math.round(month.value / (month.files || 1))}
                        duration={1100}
                        prefix="RM "
                        formatNumber={true}
                        decimals={2}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
