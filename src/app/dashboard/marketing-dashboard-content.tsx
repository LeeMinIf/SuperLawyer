"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AnimatedCounter } from "@/components/ui/animated-counter"
import { Input } from "@/components/ui/input"
import {
  Building2,
  Users2,
  TrendingUp,
  Star,
  Search,
  Trophy,
  Calendar
} from "lucide-react"

interface MarketingDashboardProps {
  year?: number
}

export default function MarketingDashboardContent({ year = 2025 }: MarketingDashboardProps) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [agencySearch, setAgencySearch] = useState("")
  const [agentSearch, setAgentSearch] = useState("")
  const [monthSearch, setMonthSearch] = useState("")
  const [sortAgencies, setSortAgencies] = useState("starred")

  useEffect(() => {
    fetchData()
  }, [year])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/marketing/performance?year=${year}`)
      const result = await res.json()
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error("Failed to fetch marketing data:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return `RM ${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Badge className="bg-yellow-500">🥇 #1</Badge>
    if (rank === 2) return <Badge className="bg-gray-400">🥈 #2</Badge>
    if (rank === 3) return <Badge className="bg-orange-600">🥉 #3</Badge>
    return <Badge variant="outline">#{rank}</Badge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading marketing dashboard...</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return <div>No data available</div>
  }

  // Calculate quarterly data
  const quarters = [
    { name: "Q1", value: data.quarterlyData?.Q1 || 0 },
    { name: "Q2", value: data.quarterlyData?.Q2 || 0 },
    { name: "Q3", value: data.quarterlyData?.Q3 || 0 },
    { name: "Q4", value: data.quarterlyData?.Q4 || 0 },
  ]

  // Filter agencies
  const filteredAgencies = (data.agencies || [])
    .filter((agency: any) =>
      agency.name.toLowerCase().includes(agencySearch.toLowerCase()) ||
      agency.code.toLowerCase().includes(agencySearch.toLowerCase())
    )
    .sort((a: any, b: any) => {
      if (sortAgencies === "starred") return (b.isStarred ? 1 : 0) - (a.isStarred ? 1 : 0)
      if (sortAgencies === "files") return b.totalFiles - a.totalFiles
      if (sortAgencies === "value") return b.totalValue - a.totalValue
      return 0
    })

  // Filter agents
  const filteredAgents = (data.agents || []).filter((agent: any) =>
    agent.name.toLowerCase().includes(agentSearch.toLowerCase()) ||
    agent.agencyName.toLowerCase().includes(agentSearch.toLowerCase())
  )

  // Filter monthly data
  const filteredMonthly = (data.monthlyBreakdown || []).filter((month: any) =>
    month.month.toLowerCase().includes(monthSearch.toLowerCase())
  )

  // Calculate totals for monthly collection
  const totalFiles = filteredMonthly.reduce((sum: number, m: any) => sum + m.files, 0)
  const totalSales = filteredMonthly.reduce((sum: number, m: any) => sum + m.purchasePrice, 0)
  const totalLegalFees = filteredMonthly.reduce((sum: number, m: any) => sum + m.legalFees, 0)

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">All Agencies Overview</h1>
        <p className="text-gray-600 mt-1">Welcome, Admin!</p>
      </div>

      {/* Total Performance Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-8 text-white shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Total Performance ({year})</h2>
        <div className="flex justify-between items-center">
          <div>
            <div className="text-5xl font-bold mb-2">
              <AnimatedCounter value={data.stats?.totalFiles || 0} duration={1500} />
            </div>
            <p className="text-blue-100">Total File(s) This Year</p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold mb-2">
              <AnimatedCounter
                value={data.stats?.totalValue || 0}
                prefix="RM "
                decimals={2}
                formatNumber={true}
                duration={2000}
              />
            </div>
            <p className="text-blue-100">Total Values This Year</p>
          </div>
        </div>
      </div>

      {/* Quarterly Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Quarterly Analysis (All Agencies)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-6">
            {quarters.map((quarter) => (
              <div key={quarter.name} className="text-center bg-gray-50 p-6 rounded-lg">
                <div className="text-sm text-gray-500 mb-2">{quarter.name}</div>
                <div className="text-4xl font-bold text-gray-900">
                  <AnimatedCounter value={quarter.value} duration={1200} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Leaderboards */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Leaderboard (Current Year)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Top 5 Agency */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Top 5 Agency Quarterly Performance</h3>
              <div className="space-y-2">
                {(data.agencies || []).slice(0, 5).map((agency: any, index: number) => (
                  <div key={agency.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getRankBadge(index + 1)}
                      <span className="font-medium">{agency.name}</span>
                    </div>
                    <span className="font-bold">{agency.totalFiles} files</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top 5 Monthly Performer */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Top 5 Monthly Performer</h3>
              <div className="space-y-2">
                {(data.agents || []).slice(0, 5).map((agent: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getRankBadge(index + 1)}
                      <div>
                        <div className="font-medium">{agent.name}</div>
                        <div className="text-xs text-gray-500">{agent.agencyName}</div>
                      </div>
                    </div>
                    <span className="font-bold">{agent.totalFiles} files</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Agent Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Agent Leaderboard (Current Year)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Search by agent or agency name..."
              value={agentSearch}
              onChange={(e) => setAgentSearch(e.target.value)}
              className="max-w-md"
            />
          </div>
          {filteredAgents.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No agent data available.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredAgents.map((agent: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="flex items-center gap-4">
                    {getRankBadge(agent.rank || index + 1)}
                    <div>
                      <div className="font-semibold">{agent.name}</div>
                      <div className="text-sm text-gray-500">{agent.agencyName}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{agent.totalFiles} files</div>
                    <div className="text-sm text-gray-600">{formatCurrency(agent.totalValue)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly Files Collection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Monthly Files Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Search by month name..."
              value={monthSearch}
              onChange={(e) => setMonthSearch(e.target.value)}
              className="max-w-md"
            />
          </div>

          {/* Summary Cards */}
          <div className="grid md:grid-cols-3 gap-4 mb-6 bg-blue-50 p-6 rounded-lg">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Total Files</div>
              <div className="text-3xl font-bold text-blue-600">
                <AnimatedCounter value={totalFiles} duration={1200} />
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Total Purchases Price</div>
              <div className="text-2xl font-bold text-green-600">
                <AnimatedCounter
                  value={totalSales}
                  prefix="RM "
                  decimals={2}
                  formatNumber={true}
                  duration={1500}
                />
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Total Legal Fees</div>
              <div className="text-2xl font-bold text-purple-600">
                <AnimatedCounter
                  value={totalLegalFees}
                  prefix="RM "
                  decimals={2}
                  formatNumber={true}
                  duration={1500}
                />
              </div>
            </div>
          </div>

          {/* Monthly Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">MONTH</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700">FILES</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">SALES</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">LEGAL FEES</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredMonthly.map((month: any, index: number) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{month.month}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-semibold text-blue-600">{month.files}</span>
                    </td>
                    <td className="px-4 py-3 text-right text-green-600 font-semibold">
                      {formatCurrency(month.purchasePrice || 0)}
                    </td>
                    <td className="px-4 py-3 text-right text-purple-600 font-semibold">
                      {formatCurrency(month.legalFees || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Challenges Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Travel Challenge */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Travel Challenge (Stamping Charges)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data.challenges?.travel || []).slice(0, 5).map((item: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.type}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-purple-600">{formatCurrency(item.amount)}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Merdeka Challenge */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Merdeka Challenge {year} Winners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data.challenges?.merdeka || []).slice(0, 5).map((item: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.agency}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-red-600">{formatCurrency(item.totalValue)}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Individual Agency Performance */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Individual Agency Performance</CardTitle>
            <select
              value={sortAgencies}
              onChange={(e) => setSortAgencies(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            >
              <option value="starred">Starred First</option>
              <option value="files">By Files</option>
              <option value="value">By Value</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Search by agency name..."
              value={agencySearch}
              onChange={(e) => setAgencySearch(e.target.value)}
              className="max-w-md"
            />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgencies.map((agency: any) => (
              <Card key={agency.id} className={agency.isStarred ? "border-2 border-yellow-400" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-lg">{agency.name}</h3>
                        {agency.isStarred && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                      </div>
                      <p className="text-xs text-gray-500 font-mono mt-1">{agency.code}</p>
                    </div>
                    {getRankBadge(agency.rank)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium">File(s)</span>
                      <span className="text-2xl font-bold text-blue-600">
                        <AnimatedCounter value={agency.totalFiles} duration={1000} />
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium">Total Values</span>
                      <span className="text-sm font-bold text-green-600">
                        <AnimatedCounter
                          value={agency.totalValue}
                          prefix="RM "
                          decimals={2}
                          formatNumber={true}
                          duration={1200}
                        />
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
