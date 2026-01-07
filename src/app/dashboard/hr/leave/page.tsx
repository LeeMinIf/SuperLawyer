"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarDays, Clock, Users, CheckCircle2, XCircle, AlertCircle } from "lucide-react"

interface LeaveApplication {
  id: number
  employeeId: number
  employeeName: string
  employeeNumber: string
  employeeEmail: string
  departmentName: string
  leaveTypeId: number
  leaveTypeName: string
  startDate: string
  endDate: string
  totalDays: number
  reason: string
  status: string
  applicationDate: string
  approvedBy?: string
  approvedDate?: string
  rejectionReason?: string
}

interface LeaveBalance {
  id: number
  employeeId: number
  employeeName: string
  employeeNumber: string
  departmentName: string
  leaveTypeId: number
  leaveTypeName: string
  year: number
  entitlement: number
  used: number
  balance: number
}

interface LeaveType {
  id: number
  name: string
  code: string
  description: string
  defaultDays: number
  isPaid: boolean
  requiresApproval: boolean
  maxConsecutiveDays: number
  color: string
}

interface SummaryData {
  totalApplications: number
  pendingCount: number
  approvedCount: number
  rejectedCount: number
  avgDaysPerApplication: number
}

export default function LeaveManagementPage() {
  const { data: session } = useSession()
  const [applications, setApplications] = useState<LeaveApplication[]>([])
  const [balances, setBalances] = useState<LeaveBalance[]>([])
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([])
  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("applications")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    fetchLeaveData()
  }, [])

  const fetchLeaveData = async () => {
    try {
      setLoading(true)

      // Fetch applications
      const appsRes = await fetch("/api/hr/leave/applications")
      const appsData = await appsRes.json()

      if (appsData.success) {
        setApplications(appsData.data.applications || [])
        setSummary(appsData.data.summary || null)
      }

      // Fetch balances
      const balRes = await fetch("/api/hr/leave/balances")
      const balData = await balRes.json()

      if (balData.success) {
        setBalances(balData.data || [])
      }

      // Fetch leave types
      const typesRes = await fetch("/api/hr/leave/types")
      const typesData = await typesRes.json()

      if (typesData.success) {
        setLeaveTypes(typesData.data || [])
      }
    } catch (error) {
      console.error("Error fetching leave data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      Pending: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
      Approved: { color: "bg-green-100 text-green-800", icon: CheckCircle2 },
      Rejected: { color: "bg-red-100 text-red-800", icon: XCircle },
    }

    const config = variants[status] || { color: "bg-gray-100 text-gray-800", icon: AlertCircle }
    const Icon = config.icon

    return (
      <Badge className={config.color}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    )
  }

  const filteredApplications = applications.filter((app) => {
    if (statusFilter === "all") return true
    return app.status === statusFilter
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-MY", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const getBalanceColor = (balance: number, entitlement: number) => {
    const percentage = (balance / entitlement) * 100
    if (percentage >= 70) return "text-green-600"
    if (percentage >= 30) return "text-orange-600"
    return "text-red-600"
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading leave data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Leave Management</h1>
        <p className="text-gray-600 mt-1">Manage employee leave applications and balances</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Applications</CardDescription>
            <CardTitle className="text-3xl">{summary?.totalApplications || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <CalendarDays className="w-4 h-4 mr-1" />
              All time
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending</CardDescription>
            <CardTitle className="text-3xl text-yellow-600">{summary?.pendingCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-yellow-600">
              <Clock className="w-4 h-4 mr-1" />
              Awaiting approval
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Approved</CardDescription>
            <CardTitle className="text-3xl text-green-600">{summary?.approvedCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-green-600">
              <CheckCircle2 className="w-4 h-4 mr-1" />
              Approved
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Rejected</CardDescription>
            <CardTitle className="text-3xl text-red-600">{summary?.rejectedCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-red-600">
              <XCircle className="w-4 h-4 mr-1" />
              Rejected
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Days</CardDescription>
            <CardTitle className="text-3xl">{summary?.avgDaysPerApplication?.toFixed(1) || "0.0"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <CalendarDays className="w-4 h-4 mr-1" />
              Per application
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="balances">Leave Balances</TabsTrigger>
          <TabsTrigger value="types">Leave Types</TabsTrigger>
        </TabsList>

        {/* Applications Tab */}
        <TabsContent value="applications" className="space-y-4">
          {/* Status Filters */}
          <div className="flex gap-2">
            <Button
              variant={statusFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("all")}
            >
              All ({applications.length})
            </Button>
            <Button
              variant={statusFilter === "Pending" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("Pending")}
            >
              Pending ({applications.filter((a) => a.status === "Pending").length})
            </Button>
            <Button
              variant={statusFilter === "Approved" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("Approved")}
            >
              Approved ({applications.filter((a) => a.status === "Approved").length})
            </Button>
            <Button
              variant={statusFilter === "Rejected" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("Rejected")}
            >
              Rejected ({applications.filter((a) => a.status === "Rejected").length})
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Leave Applications</CardTitle>
              <CardDescription>
                {filteredApplications.length} application(s) found
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Application Date</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Approver</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                        No applications found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredApplications.map((app) => (
                      <TableRow key={app.id}>
                        <TableCell className="font-medium">
                          {formatDate(app.applicationDate)}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{app.employeeName}</div>
                            <div className="text-sm text-gray-500">{app.employeeNumber}</div>
                          </div>
                        </TableCell>
                        <TableCell>{app.departmentName || "-"}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{app.leaveTypeName}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{formatDate(app.startDate)}</div>
                            <div className="text-gray-500">to {formatDate(app.endDate)}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{app.totalDays} days</TableCell>
                        <TableCell className="max-w-[200px] truncate">{app.reason}</TableCell>
                        <TableCell>{getStatusBadge(app.status)}</TableCell>
                        <TableCell>
                          {app.approvedBy ? (
                            <div className="text-sm">
                              <div>{app.approvedBy}</div>
                              {app.approvedDate && (
                                <div className="text-gray-500">{formatDate(app.approvedDate)}</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Balances Tab */}
        <TabsContent value="balances" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Leave Balances (2025)</CardTitle>
              <CardDescription>
                {balances.length} employee leave balance(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Entitlement</TableHead>
                    <TableHead>Used</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Utilization</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {balances.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                        No leave balances found
                      </TableCell>
                    </TableRow>
                  ) : (
                    balances.map((bal) => {
                      const utilizationPct = (bal.used / bal.entitlement) * 100
                      return (
                        <TableRow key={bal.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{bal.employeeName}</div>
                              <div className="text-sm text-gray-500">{bal.employeeNumber}</div>
                            </div>
                          </TableCell>
                          <TableCell>{bal.departmentName || "-"}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{bal.leaveTypeName}</Badge>
                          </TableCell>
                          <TableCell className="font-medium">{bal.entitlement} days</TableCell>
                          <TableCell>{bal.used} days</TableCell>
                          <TableCell className={`font-bold ${getBalanceColor(bal.balance, bal.entitlement)}`}>
                            {bal.balance} days
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    utilizationPct >= 80
                                      ? "bg-red-500"
                                      : utilizationPct >= 50
                                      ? "bg-orange-500"
                                      : "bg-green-500"
                                  }`}
                                  style={{ width: `${Math.min(utilizationPct, 100)}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-600 w-12">
                                {utilizationPct.toFixed(0)}%
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leave Types Tab */}
        <TabsContent value="types" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Leave Types</CardTitle>
              <CardDescription>
                {leaveTypes.length} leave type(s) configured
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {leaveTypes.map((type) => (
                  <Card key={type.id} className="border-2">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{type.name}</CardTitle>
                        <Badge
                          variant="outline"
                          style={{
                            backgroundColor: type.color + "20",
                            borderColor: type.color,
                            color: type.color,
                          }}
                        >
                          {type.code}
                        </Badge>
                      </div>
                      <CardDescription>{type.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Default Days:</span>
                        <span className="font-medium">{type.defaultDays} days</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Max Consecutive:</span>
                        <span className="font-medium">{type.maxConsecutiveDays || "Unlimited"}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Paid:</span>
                        <Badge variant={type.isPaid ? "default" : "secondary"}>
                          {type.isPaid ? "Yes" : "No"}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Requires Approval:</span>
                        <Badge variant={type.requiresApproval ? "default" : "secondary"}>
                          {type.requiresApproval ? "Yes" : "No"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
