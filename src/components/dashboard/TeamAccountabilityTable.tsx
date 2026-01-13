"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { TrendingUp, TrendingDown, Clock, AlertTriangle, CheckCircle2 } from "lucide-react"

interface TeamMember {
  userId: number
  userName: string
  userRole: string
  departmentName: string
  departmentColor: string
  activeFiles: number
  overdueFiles: number
  completedThisMonth: number
  avgResponseTimeHours: number
  performanceScore: number
  lastActivity: string | null
}

export function TeamAccountabilityTable() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchTeamAccountability() {
      try {
        const response = await fetch('/api/stats/partner-team-accountability')
        const result = await response.json()

        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch team accountability')
        }

        setTeamMembers(result.data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTeamAccountability()
  }, [])

  const getPerformanceBadge = (score: number) => {
    if (score >= 90) {
      return { variant: "default" as const, label: "Excellent", icon: CheckCircle2, color: "text-green-600 dark:text-green-400" }
    } else if (score >= 70) {
      return { variant: "secondary" as const, label: "Good", icon: TrendingUp, color: "text-blue-600 dark:text-blue-400" }
    } else if (score >= 50) {
      return { variant: "outline" as const, label: "Fair", icon: Clock, color: "text-yellow-600 dark:text-yellow-400" }
    } else {
      return { variant: "destructive" as const, label: "Needs Improvement", icon: AlertTriangle, color: "text-red-600 dark:text-red-400" }
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Team Accountability View</CardTitle>
          <CardDescription>Loading team member performance...</CardDescription>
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
          <CardTitle>Team Accountability View</CardTitle>
          <CardDescription className="text-red-600">Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Partner/Manager Accountability View</CardTitle>
        <CardDescription>
          Individual performance metrics • {teamMembers.length} team members tracked
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold">Team Member</th>
                <th className="text-center py-3 px-4 font-semibold">Role</th>
                <th className="text-center py-3 px-4 font-semibold">Active Files</th>
                <th className="text-center py-3 px-4 font-semibold">Overdue</th>
                <th className="text-center py-3 px-4 font-semibold">Completed (MTD)</th>
                <th className="text-center py-3 px-4 font-semibold">Avg Response</th>
                <th className="text-center py-3 px-4 font-semibold">Performance</th>
              </tr>
            </thead>
            <tbody>
              {teamMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-muted-foreground">
                    No team member data available
                  </td>
                </tr>
              ) : (
                teamMembers.map((member) => {
                  const performance = getPerformanceBadge(member.performanceScore)
                  const PerformanceIcon = performance.icon

                  return (
                    <tr
                      key={member.userId}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      {/* Team Member with Avatar */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback
                              className="text-xs font-semibold"
                              style={{ backgroundColor: member.departmentColor + '20', color: member.departmentColor }}
                            >
                              {getInitials(member.userName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{member.userName}</p>
                            <p className="text-xs text-muted-foreground">{member.departmentName}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="text-center py-3 px-4">
                        <Badge variant={member.userRole === 'Manager' ? 'default' : 'secondary'}>
                          {member.userRole}
                        </Badge>
                      </td>

                      {/* Active Files */}
                      <td className="text-center py-3 px-4">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {member.activeFiles}
                        </span>
                      </td>

                      {/* Overdue Files */}
                      <td className="text-center py-3 px-4">
                        {member.overdueFiles > 0 ? (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {member.overdueFiles}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>

                      {/* Completed This Month */}
                      <td className="text-center py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <span className="font-semibold text-green-600 dark:text-green-400">
                            {member.completedThisMonth}
                          </span>
                          {member.completedThisMonth > 0 && (
                            <CheckCircle2 className="h-3 w-3 text-green-600 dark:text-green-400" />
                          )}
                        </div>
                      </td>

                      {/* Avg Response Time */}
                      <td className="text-center py-3 px-4">
                        <Badge
                          variant={
                            member.avgResponseTimeHours <= 24
                              ? "default"
                              : member.avgResponseTimeHours <= 72
                              ? "secondary"
                              : "outline"
                          }
                          className="gap-1"
                        >
                          <Clock className="h-3 w-3" />
                          {member.avgResponseTimeHours}h
                        </Badge>
                      </td>

                      {/* Performance Score */}
                      <td className="text-center py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <span className={`font-bold text-lg ${performance.color}`}>
                            {member.performanceScore}%
                          </span>
                          <Badge variant={performance.variant} className="gap-1">
                            <PerformanceIcon className="h-3 w-3" />
                            {performance.label}
                          </Badge>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Performance Distribution Summary */}
        {teamMembers.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm font-semibold mb-3">Performance Distribution</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {teamMembers.filter(m => m.performanceScore >= 90).length}
                </p>
                <p className="text-xs text-muted-foreground">Excellent (90%+)</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {teamMembers.filter(m => m.performanceScore >= 70 && m.performanceScore < 90).length}
                </p>
                <p className="text-xs text-muted-foreground">Good (70-89%)</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                  {teamMembers.filter(m => m.performanceScore >= 50 && m.performanceScore < 70).length}
                </p>
                <p className="text-xs text-muted-foreground">Fair (50-69%)</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {teamMembers.filter(m => m.performanceScore < 50).length}
                </p>
                <p className="text-xs text-muted-foreground">Needs Improvement (&lt;50%)</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
