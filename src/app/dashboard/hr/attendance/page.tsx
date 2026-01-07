"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarDays, Clock, Users, CheckCircle2, XCircle, AlertCircle, MapPin } from "lucide-react"

interface AttendanceRecord {
  id: number
  employeeId: number
  employeeName: string
  employeeNumber: string
  employeeEmail: string
  departmentName: string
  departmentColor: string
  attendanceDate: string
  clockIn: string
  clockOut: string | null
  workHours: number | null
  status: string
  lateMinutes: number
  earlyLeaveMinutes: number | null
  clockInLocation: string | null
  clockOutLocation: string | null
  remarks: string | null
}

interface AttendanceSummary {
  totalRecords: number
  uniqueEmployees: number
  totalDays: number
  presentCount: number
  lateCount: number
  absentCount: number
  avgWorkHours: number
  totalLateMinutes: number
}

export default function AttendanceTrackingPage() {
  const { data: session } = useSession()
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [summary, setSummary] = useState<AttendanceSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    fetchAttendanceData()
  }, [dateRange])

  const fetchAttendanceData = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      })

      const res = await fetch(`/api/hr/attendance?${params}`)
      const data = await res.json()

      if (data.success) {
        setRecords(data.data.records || [])
        setSummary(data.data.summary || null)
      }
    } catch (error) {
      console.error("Error fetching attendance data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      Present: { color: "bg-green-100 text-green-800", icon: CheckCircle2 },
      Late: { color: "bg-orange-100 text-orange-800", icon: AlertCircle },
      Absent: { color: "bg-red-100 text-red-800", icon: XCircle },
      "Half-day": { color: "bg-blue-100 text-blue-800", icon: Clock },
    }

    const config = variants[status] || { color: "bg-gray-100 text-gray-800", icon: Clock }
    const Icon = config.icon

    return (
      <Badge className={config.color}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-MY", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const formatTime = (dateTimeString: string) => {
    return new Date(dateTimeString).toLocaleTimeString("en-MY", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  const formatWorkHours = (hours: number | null) => {
    if (hours === null) return "-"
    const h = Math.floor(hours)
    const m = Math.round((hours - h) * 60)
    return `${h}h ${m}m`
  }

  const getAttendanceRate = () => {
    if (!summary || summary.totalRecords === 0) return 0
    return ((summary.presentCount + summary.lateCount) / summary.totalRecords * 100).toFixed(1)
  }

  const getPunctualityRate = () => {
    if (!summary || summary.totalRecords === 0) return 0
    return (summary.presentCount / summary.totalRecords * 100).toFixed(1)
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading attendance data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Attendance Tracking</h1>
          <p className="text-gray-600 mt-1">Monitor employee attendance and work hours</p>
        </div>

        {/* Date Range Filter */}
        <div className="flex gap-2 items-center">
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
            className="px-3 py-2 border rounded-md"
          />
          <span className="text-gray-500">to</span>
          <input
            type="date"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
            className="px-3 py-2 border rounded-md"
          />
          <Button onClick={fetchAttendanceData} size="sm">
            Apply
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Records</CardDescription>
            <CardTitle className="text-3xl">{summary?.totalRecords || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <CalendarDays className="w-4 h-4 mr-1" />
              {summary?.uniqueEmployees || 0} employees, {summary?.totalDays || 0} days
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Present</CardDescription>
            <CardTitle className="text-3xl text-green-600">{summary?.presentCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Punctuality Rate</span>
                <span className="font-medium text-green-600">{getPunctualityRate()}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${getPunctualityRate()}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Late Arrivals</CardDescription>
            <CardTitle className="text-3xl text-orange-600">{summary?.lateCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-orange-600">
              <AlertCircle className="w-4 h-4 mr-1" />
              {summary?.totalLateMinutes || 0} total minutes late
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Work Hours</CardDescription>
            <CardTitle className="text-3xl">{summary?.avgWorkHours?.toFixed(1) || "0.0"}h</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Attendance Rate</span>
                <span className="font-medium text-blue-600">{getAttendanceRate()}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${getAttendanceRate()}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Status Breakdown</CardTitle>
          <CardDescription>Distribution of attendance statuses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
              <div>
                <div className="text-2xl font-bold text-green-600">{summary?.presentCount || 0}</div>
                <div className="text-sm text-gray-600">Present</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <AlertCircle className="w-8 h-8 text-orange-600" />
              <div>
                <div className="text-2xl font-bold text-orange-600">{summary?.lateCount || 0}</div>
                <div className="text-sm text-gray-600">Late</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <XCircle className="w-8 h-8 text-red-600" />
              <div>
                <div className="text-2xl font-bold text-red-600">{summary?.absentCount || 0}</div>
                <div className="text-sm text-gray-600">Absent</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <div className="text-2xl font-bold text-blue-600">{summary?.uniqueEmployees || 0}</div>
                <div className="text-sm text-gray-600">Employees</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>
            {records.length} record(s) found ({formatDate(dateRange.startDate)} - {formatDate(dateRange.endDate)})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Work Hours</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Late</TableHead>
                <TableHead>Location</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                    No attendance records found for this period
                  </TableCell>
                </TableRow>
              ) : (
                records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {formatDate(record.attendanceDate)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{record.employeeName}</div>
                        <div className="text-sm text-gray-500">{record.employeeNumber}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {record.departmentName ? (
                        <Badge
                          variant="outline"
                          style={{
                            backgroundColor: record.departmentColor + "20",
                            borderColor: record.departmentColor,
                            color: record.departmentColor,
                          }}
                        >
                          {record.departmentName}
                        </Badge>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        {formatTime(record.clockIn)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {record.clockOut ? (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400" />
                          {formatTime(record.clockOut)}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">Not clocked out</span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatWorkHours(record.workHours)}
                    </TableCell>
                    <TableCell>{getStatusBadge(record.status)}</TableCell>
                    <TableCell>
                      {record.lateMinutes > 0 ? (
                        <span className="text-orange-600 font-medium">
                          +{record.lateMinutes} min
                        </span>
                      ) : (
                        <span className="text-green-600">On time</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {record.clockInLocation ? (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <MapPin className="w-3 h-3" />
                          <span className="max-w-[150px] truncate" title={record.clockInLocation}>
                            {record.clockInLocation}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
