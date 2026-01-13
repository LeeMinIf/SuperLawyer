"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react"

interface DepartmentPerformance {
  departmentId: number
  departmentName: string
  departmentColor: string
  activeFiles: number
  completedThisMonth: number
  filesAtRisk: number
  avgTAT: number
  revenueThisMonth: number
  outstandingFees: number
  completionRate: number
}

export function DepartmentPerformanceTable() {
  const [departments, setDepartments] = useState<DepartmentPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDepartmentPerformance() {
      try {
        const response = await fetch('/api/stats/partner-department-performance')
        const result = await response.json()

        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch department performance')
        }

        setDepartments(result.data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDepartmentPerformance()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Department Performance Snapshot</CardTitle>
          <CardDescription>Loading department metrics...</CardDescription>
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
          <CardTitle>Department Performance Snapshot</CardTitle>
          <CardDescription className="text-red-600">Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Department Performance Snapshot</CardTitle>
        <CardDescription>
          Real-time metrics across all departments • {departments.length} departments
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold">Department</th>
                <th className="text-center py-3 px-4 font-semibold">Active Files</th>
                <th className="text-center py-3 px-4 font-semibold">Completed (MTD)</th>
                <th className="text-center py-3 px-4 font-semibold">At Risk</th>
                <th className="text-center py-3 px-4 font-semibold">Avg TAT</th>
                <th className="text-right py-3 px-4 font-semibold">Revenue (MTD)</th>
                <th className="text-right py-3 px-4 font-semibold">Outstanding</th>
                <th className="text-center py-3 px-4 font-semibold">Completion %</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-muted-foreground">
                    No department data available
                  </td>
                </tr>
              ) : (
                departments.map((dept) => (
                  <tr
                    key={dept.departmentId}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    {/* Department Name with Color Indicator */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: dept.departmentColor }}
                        />
                        <span className="font-medium">{dept.departmentName}</span>
                      </div>
                    </td>

                    {/* Active Files */}
                    <td className="text-center py-3 px-4">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {dept.activeFiles}
                      </span>
                    </td>

                    {/* Completed This Month */}
                    <td className="text-center py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <span className="font-semibold text-green-600 dark:text-green-400">
                          {dept.completedThisMonth}
                        </span>
                        {dept.completedThisMonth > 0 && (
                          <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
                        )}
                      </div>
                    </td>

                    {/* Files At Risk */}
                    <td className="text-center py-3 px-4">
                      {dept.filesAtRisk > 0 ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {dept.filesAtRisk}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">0</span>
                      )}
                    </td>

                    {/* Avg TAT */}
                    <td className="text-center py-3 px-4">
                      <Badge
                        variant={dept.avgTAT <= 30 ? "default" : dept.avgTAT <= 60 ? "secondary" : "outline"}
                      >
                        {dept.avgTAT} days
                      </Badge>
                    </td>

                    {/* Revenue This Month */}
                    <td className="text-right py-3 px-4">
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        RM {dept.revenueThisMonth.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>

                    {/* Outstanding Fees */}
                    <td className="text-right py-3 px-4">
                      <span className={dept.outstandingFees > 0 ? "font-semibold text-orange-600 dark:text-orange-400" : "text-muted-foreground"}>
                        RM {dept.outstandingFees.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>

                    {/* Completion Rate */}
                    <td className="text-center py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <span
                          className={`font-semibold ${
                            dept.completionRate >= 80
                              ? "text-green-600 dark:text-green-400"
                              : dept.completionRate >= 50
                              ? "text-yellow-600 dark:text-yellow-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {dept.completionRate}%
                        </span>
                        {dept.completionRate >= 80 ? (
                          <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
                        ) : dept.completionRate < 50 ? (
                          <TrendingDown className="h-3 w-3 text-red-600 dark:text-red-400" />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Summary Stats */}
        {departments.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Total Active Files</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {departments.reduce((sum, dept) => sum + dept.activeFiles, 0)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Completed (MTD)</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {departments.reduce((sum, dept) => sum + dept.completedThisMonth, 0)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Revenue (MTD)</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                RM {departments.reduce((sum, dept) => sum + dept.revenueThisMonth, 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Outstanding</p>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                RM {departments.reduce((sum, dept) => sum + dept.outstandingFees, 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
