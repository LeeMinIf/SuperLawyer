"use client"

/**
 * Court Calendar Page for Litigation
 * Calendar view of all court dates, hearings, trials, and deadlines
 */

import { useState, useEffect, useMemo } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  User,
  FileText,
  AlertCircle,
  Plus,
  Gavel,
  Scale,
  CalendarDays,
} from "lucide-react"
import { toast } from "sonner"

interface CourtDate {
  id: number
  fileId: number
  caseNumber: string | null
  courtName: string
  courtType: string | null
  dateType: string
  scheduledDate: string
  scheduledTime: string | null
  status: string
  priority: string
  venue: string | null
  judgeName: string | null
  description: string | null
  daysUntil?: number
  file: {
    refNumber: string
    fileType: string
  }
  client: {
    name: string
  }
  pic: { name: string } | null
}

interface CalendarDay {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  courtDates: CourtDate[]
}

const DATE_TYPES = [
  { value: "all", label: "All Types" },
  { value: "Mention", label: "Mention (Sebutan)" },
  { value: "Trial", label: "Trial (Perbicaraan)" },
  { value: "Hearing", label: "Hearing (Pendengaran)" },
  { value: "Case Management", label: "Case Management" },
  { value: "Mediation", label: "Mediation" },
  { value: "Filing Deadline", label: "Filing Deadline" },
  { value: "Appeal Deadline", label: "Appeal Deadline" },
]

const COURT_TYPES = [
  { value: "all", label: "All Courts" },
  { value: "High Court", label: "High Court" },
  { value: "Sessions Court", label: "Sessions Court" },
  { value: "Magistrate Court", label: "Magistrate Court" },
  { value: "Court of Appeal", label: "Court of Appeal" },
  { value: "Federal Court", label: "Federal Court" },
  { value: "Syariah", label: "Syariah Court" },
  { value: "Industrial Court", label: "Industrial Court" },
]

export default function CourtCalendarPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [courtDates, setCourtDates] = useState<CourtDate[]>([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [filterDateType, setFilterDateType] = useState("all")
  const [filterCourtType, setFilterCourtType] = useState("all")
  const [selectedCourtDate, setSelectedCourtDate] = useState<CourtDate | null>(null)

  // Access control
  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push("/login")
      return
    }

    const userRole = session.user.role
    const userDepartment = session.user.department

    // Allow access to litigation users, admins, and managers
    const isAuthorized =
      userRole === 'SuperAdmin' ||
      userRole === 'Admin' ||
      userRole === 'Manager' ||
      userDepartment === 'Litigation'

    if (!isAuthorized) {
      toast.error("Access denied. Litigation users only.")
      router.push("/dashboard")
      return
    }
  }, [session, status, router])

  // Fetch court dates for the current month view
  useEffect(() => {
    async function fetchCourtDates() {
      try {
        setLoading(true)

        // Get first and last day of current month view (including overflow days)
        const year = currentDate.getFullYear()
        const month = currentDate.getMonth()
        const firstDayOfMonth = new Date(year, month, 1)
        const lastDayOfMonth = new Date(year, month + 1, 0)

        // Extend range to include visible days from prev/next month
        const startDate = new Date(firstDayOfMonth)
        startDate.setDate(startDate.getDate() - startDate.getDay())
        const endDate = new Date(lastDayOfMonth)
        endDate.setDate(endDate.getDate() + (6 - endDate.getDay()))

        const params = new URLSearchParams({
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          limit: '200',
        })

        if (filterDateType !== 'all') {
          params.append('dateType', filterDateType)
        }

        const res = await fetch(`/api/court-dates?${params}`)
        const json = await res.json()

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch court dates')
        }

        if (json.success) {
          setCourtDates(json.data || [])
        }
      } catch (error: any) {
        console.error('Error fetching court dates:', error)
        toast.error(error.message || 'Failed to load court dates')
      } finally {
        setLoading(false)
      }
    }

    if (session?.user) {
      fetchCourtDates()
    }
  }, [session, currentDate, filterDateType])

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const days: CalendarDay[] = []

    // Start from the first Sunday before or on the first day of the month
    const startDate = new Date(firstDayOfMonth)
    startDate.setDate(startDate.getDate() - startDate.getDay())

    // End on the last Saturday after or on the last day of the month
    const endDate = new Date(lastDayOfMonth)
    endDate.setDate(endDate.getDate() + (6 - endDate.getDay()))

    const current = new Date(startDate)
    while (current <= endDate) {
      const dateStr = current.toISOString().split('T')[0]
      const dayCourtDates = courtDates.filter(cd => {
        const cdDate = new Date(cd.scheduledDate).toISOString().split('T')[0]
        return cdDate === dateStr
      })

      // Apply court type filter
      const filteredDates = filterCourtType === 'all'
        ? dayCourtDates
        : dayCourtDates.filter(cd => cd.courtType === filterCourtType)

      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: current.getTime() === today.getTime(),
        courtDates: filteredDates,
      })

      current.setDate(current.getDate() + 1)
    }

    return days
  }, [currentDate, courtDates, filterCourtType])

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

  // Get priority indicator
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'border-l-4 border-l-red-500'
      case 'Normal':
        return 'border-l-4 border-l-blue-500'
      case 'Low':
        return 'border-l-4 border-l-slate-400'
      default:
        return ''
    }
  }

  // Navigate months
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  // Format month/year
  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' })
  }

  // Stats for current view
  const stats = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const upcoming = courtDates.filter(cd => {
      const cdDate = new Date(cd.scheduledDate)
      cdDate.setHours(0, 0, 0, 0)
      return cdDate >= today && cd.status === 'Upcoming'
    })

    const todayDates = courtDates.filter(cd => {
      const cdDate = new Date(cd.scheduledDate).toISOString().split('T')[0]
      return cdDate === today.toISOString().split('T')[0]
    })

    const highPriority = courtDates.filter(cd => cd.priority === 'High' && cd.status === 'Upcoming')

    return {
      total: courtDates.length,
      upcoming: upcoming.length,
      today: todayDates.length,
      highPriority: highPriority.length,
    }
  }, [courtDates])

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Court Calendar</h2>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-muted rounded w-1/3" />
          <div className="h-96 bg-muted rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Scale className="h-8 w-8 text-red-600" />
            Court Calendar
          </h2>
          <p className="text-muted-foreground">
            View and manage all court dates, hearings, and deadlines
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/litigation/court-dates">
            <Button variant="outline">
              <CalendarDays className="h-4 w-4 mr-2" />
              List View
            </Button>
          </Link>
          <Link href="/dashboard/litigation/court-dates/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Court Date
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">court dates</p>
          </CardContent>
        </Card>

        <Card className={stats.today > 0 ? "border-l-4 border-l-blue-500" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.today}</div>
            <p className="text-xs text-muted-foreground">scheduled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Gavel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcoming}</div>
            <p className="text-xs text-muted-foreground">this month</p>
          </CardContent>
        </Card>

        <Card className={stats.highPriority > 0 ? "border-l-4 border-l-red-500" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.highPriority}</div>
            <p className="text-xs text-muted-foreground">requires attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h3 className="text-xl font-semibold min-w-[200px] text-center">
                {formatMonthYear(currentDate)}
              </h3>
              <Button variant="outline" size="icon" onClick={goToNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToToday}>
                Today
              </Button>
            </div>

            <div className="flex gap-2">
              <Select value={filterDateType} onValueChange={setFilterDateType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Date Type" />
                </SelectTrigger>
                <SelectContent>
                  {DATE_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterCourtType} onValueChange={setFilterCourtType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Court Type" />
                </SelectTrigger>
                <SelectContent>
                  {COURT_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="pt-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => (
              <div
                key={index}
                className={`min-h-[120px] border rounded-lg p-2 transition-colors cursor-pointer hover:bg-muted/50 ${
                  day.isCurrentMonth ? 'bg-card' : 'bg-muted/30'
                } ${day.isToday ? 'ring-2 ring-primary' : ''}`}
                onClick={() => setSelectedDate(day.date)}
              >
                <div className={`text-sm font-medium mb-1 ${
                  day.isToday ? 'text-primary font-bold' :
                  day.isCurrentMonth ? 'text-foreground' : 'text-muted-foreground'
                }`}>
                  {day.date.getDate()}
                </div>

                <div className="space-y-1 overflow-y-auto max-h-[80px]">
                  {day.courtDates.slice(0, 3).map(cd => (
                    <Dialog key={cd.id}>
                      <DialogTrigger asChild>
                        <div
                          className={`text-xs p-1 rounded cursor-pointer truncate ${getDateTypeColor(cd.dateType)} ${getPriorityColor(cd.priority)}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedCourtDate(cd)
                          }}
                        >
                          {cd.scheduledTime && (
                            <span className="font-medium">{cd.scheduledTime.slice(0, 5)} </span>
                          )}
                          {cd.dateType}
                        </div>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Gavel className="h-5 w-5" />
                            {cd.dateType}
                          </DialogTitle>
                          <DialogDescription>
                            {new Date(cd.scheduledDate).toLocaleDateString('en-MY', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                            {cd.scheduledTime && ` at ${cd.scheduledTime.slice(0, 5)}`}
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Badge className={getDateTypeColor(cd.dateType)}>
                              {cd.dateType}
                            </Badge>
                            {cd.priority === 'High' && (
                              <Badge variant="destructive">High Priority</Badge>
                            )}
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <Scale className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{cd.courtName}</span>
                            </div>

                            {cd.venue && (
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span>{cd.venue}</span>
                              </div>
                            )}

                            {cd.judgeName && (
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <span>Judge: {cd.judgeName}</span>
                              </div>
                            )}

                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              <Link
                                href={`/dashboard/files/${cd.fileId}`}
                                className="text-blue-600 hover:underline"
                              >
                                {cd.file.refNumber}
                              </Link>
                              <Badge variant="outline">{cd.file.fileType}</Badge>
                            </div>

                            <div className="text-muted-foreground">
                              Client: {cd.client.name}
                            </div>

                            {cd.caseNumber && (
                              <div className="text-muted-foreground">
                                Case No: {cd.caseNumber}
                              </div>
                            )}

                            {cd.description && (
                              <div className="pt-2 border-t">
                                <p className="text-muted-foreground">{cd.description}</p>
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2 pt-4">
                            <Link href={`/dashboard/litigation/court-dates/${cd.id}`} className="flex-1">
                              <Button variant="outline" className="w-full">
                                View Details
                              </Button>
                            </Link>
                            <Link href={`/dashboard/litigation/court-dates/${cd.id}/edit`} className="flex-1">
                              <Button className="w-full">
                                Edit
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  ))}

                  {day.courtDates.length > 3 && (
                    <div className="text-xs text-muted-foreground text-center">
                      +{day.courtDates.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {DATE_TYPES.filter(t => t.value !== 'all').map(type => (
              <Badge key={type.value} className={getDateTypeColor(type.value)}>
                {type.label}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
