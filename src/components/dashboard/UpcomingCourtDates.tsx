"use client"

/**
 * Upcoming Court Dates Widget
 * Shows upcoming court dates for the dashboard
 */

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  ChevronRight,
  Gavel,
  Scale,
} from "lucide-react"

interface CourtDate {
  id: number
  fileId: number
  courtName: string
  dateType: string
  scheduledDate: string
  scheduledTime: string | null
  status: string
  priority: string
  venue: string | null
  daysUntil: number
  file: {
    refNumber: string
    fileType: string
  }
  client: {
    name: string
  }
}

interface UpcomingCourtDatesProps {
  limit?: number
  showHeader?: boolean
  className?: string
}

export default function UpcomingCourtDates({
  limit = 5,
  showHeader = true,
  className = "",
}: UpcomingCourtDatesProps) {
  const [courtDates, setCourtDates] = useState<CourtDate[]>([])
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    tomorrow: 0,
    thisWeek: 0,
    highPriority: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchUpcoming() {
      try {
        const res = await fetch(`/api/court-dates/upcoming?days=14&limit=${limit}`)
        const json = await res.json()

        if (json.success && json.data) {
          setCourtDates(json.data.list || [])
          setStats(json.data.stats || {
            total: 0,
            today: 0,
            tomorrow: 0,
            thisWeek: 0,
            highPriority: 0,
          })
        }
      } catch (error) {
        console.error('Error fetching upcoming court dates:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUpcoming()
  }, [limit])

  // Get date type color
  const getDateTypeColor = (dateType: string) => {
    switch (dateType) {
      case 'Mention':
        return 'bg-blue-500 text-white'
      case 'Trial':
        return 'bg-red-500 text-white'
      case 'Hearing':
        return 'bg-purple-500 text-white'
      case 'Case Management':
        return 'bg-amber-500 text-white'
      case 'Mediation':
        return 'bg-green-500 text-white'
      case 'Filing Deadline':
        return 'bg-orange-500 text-white'
      case 'Appeal Deadline':
        return 'bg-rose-500 text-white'
      default:
        return 'bg-slate-500 text-white'
    }
  }

  // Format date
  const formatDate = (dateStr: string, daysUntil: number) => {
    if (daysUntil === 0) return 'Today'
    if (daysUntil === 1) return 'Tomorrow'

    const date = new Date(dateStr)
    return date.toLocaleDateString('en-MY', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
  }

  // Get urgency color
  const getUrgencyColor = (daysUntil: number, priority: string) => {
    if (priority === 'High') return 'border-l-red-500'
    if (daysUntil === 0) return 'border-l-red-500'
    if (daysUntil === 1) return 'border-l-orange-500'
    if (daysUntil <= 3) return 'border-l-yellow-500'
    return 'border-l-blue-500'
  }

  if (loading) {
    return (
      <Card className={className}>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Upcoming Court Dates
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      {showHeader && (
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-red-600" />
              Upcoming Court Dates
            </CardTitle>
            <CardDescription>
              {stats.thisWeek > 0 ? (
                <>
                  {stats.today > 0 && <span className="text-red-600 font-medium">{stats.today} today</span>}
                  {stats.today > 0 && stats.tomorrow > 0 && ' · '}
                  {stats.tomorrow > 0 && <span className="text-orange-600">{stats.tomorrow} tomorrow</span>}
                  {(stats.today > 0 || stats.tomorrow > 0) && ' · '}
                  {stats.thisWeek} this week
                </>
              ) : (
                'No court dates this week'
              )}
            </CardDescription>
          </div>
          <Link href="/dashboard/litigation/court-calendar">
            <Button variant="ghost" size="sm">
              View All
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
      )}

      <CardContent>
        {courtDates.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Gavel className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p>No upcoming court dates</p>
            <Link href="/dashboard/litigation/court-dates/new">
              <Button variant="outline" size="sm" className="mt-3">
                Add Court Date
              </Button>
            </Link>
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-3">
              {courtDates.map((cd) => (
                <Link
                  key={cd.id}
                  href={`/dashboard/litigation/court-dates/${cd.id}`}
                  className="block"
                >
                  <div
                    className={`p-3 rounded-lg border border-l-4 ${getUrgencyColor(cd.daysUntil, cd.priority)} hover:bg-muted/50 transition-colors cursor-pointer`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getDateTypeColor(cd.dateType)} variant="secondary">
                            {cd.dateType}
                          </Badge>
                          {cd.priority === 'High' && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>

                        <p className="font-medium text-sm truncate">
                          {cd.courtName}
                        </p>

                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(cd.scheduledDate, cd.daysUntil)}
                          </span>
                          {cd.scheduledTime && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {cd.scheduledTime.slice(0, 5)}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-muted-foreground mt-1 truncate">
                          {cd.file.refNumber} · {cd.client.name}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`text-sm font-medium ${
                          cd.daysUntil === 0 ? 'text-red-600' :
                          cd.daysUntil === 1 ? 'text-orange-600' :
                          cd.daysUntil <= 3 ? 'text-yellow-600' :
                          'text-muted-foreground'
                        }`}>
                          {cd.daysUntil === 0 ? 'Today' :
                           cd.daysUntil === 1 ? 'Tomorrow' :
                           `${cd.daysUntil}d`}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </ScrollArea>
        )}

        {courtDates.length > 0 && stats.highPriority > 0 && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {stats.highPriority} high priority court date{stats.highPriority !== 1 ? 's' : ''} upcoming
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
