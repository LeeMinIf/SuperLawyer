"use client"

/**
 * Court Dates List Page for Litigation
 * Table view of all court dates with filters, search, and CRUD operations
 */

import { useState, useEffect } from "react"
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
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Calendar,
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Clock,
  MapPin,
  User,
  FileText,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Scale,
  CalendarDays,
  Gavel,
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
  opposingCounsel: string | null
  opposingParty: string | null
  picId: number | null
  file: {
    refNumber: string
    fileType: string
  }
  client: {
    name: string
  }
  pic: { name: string } | null
  createdAt: string
}

const DATE_TYPES = [
  { value: "all", label: "All Types" },
  { value: "Mention", label: "Mention" },
  { value: "Trial", label: "Trial" },
  { value: "Hearing", label: "Hearing" },
  { value: "Case Management", label: "Case Management" },
  { value: "Mediation", label: "Mediation" },
  { value: "Filing Deadline", label: "Filing Deadline" },
  { value: "Appeal Deadline", label: "Appeal Deadline" },
]

const STATUSES = [
  { value: "all", label: "All Status" },
  { value: "Upcoming", label: "Upcoming" },
  { value: "Completed", label: "Completed" },
  { value: "Postponed", label: "Postponed" },
  { value: "Cancelled", label: "Cancelled" },
  { value: "Adjourned", label: "Adjourned" },
]

export default function CourtDatesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [courtDates, setCourtDates] = useState<CourtDate[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterDateType, setFilterDateType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)
  const itemsPerPage = 20

  // Access control
  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push("/login")
      return
    }

    const userRole = session.user.role
    const userDepartment = session.user.department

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

  // Fetch court dates
  useEffect(() => {
    async function fetchCourtDates() {
      try {
        setLoading(true)

        const params = new URLSearchParams({
          page: currentPage.toString(),
          limit: itemsPerPage.toString(),
        })

        if (search) {
          params.append('search', search)
        }
        if (filterDateType !== 'all') {
          params.append('dateType', filterDateType)
        }
        if (filterStatus !== 'all') {
          params.append('status', filterStatus)
        }

        const res = await fetch(`/api/court-dates?${params}`)
        const json = await res.json()

        if (!res.ok) {
          throw new Error(json.error || 'Failed to fetch court dates')
        }

        if (json.success) {
          setCourtDates(json.data || [])
          setTotalPages(json.pagination?.totalPages || 1)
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
  }, [session, currentPage, search, filterDateType, filterStatus])

  // Handle delete
  const handleDelete = async () => {
    if (!deleteId) return

    try {
      setDeleting(true)
      const res = await fetch(`/api/court-dates/${deleteId}`, {
        method: 'DELETE',
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || 'Failed to delete court date')
      }

      toast.success('Court date deleted successfully')
      setCourtDates(prev => prev.filter(cd => cd.id !== deleteId))
      setDeleteId(null)
    } catch (error: any) {
      console.error('Error deleting court date:', error)
      toast.error(error.message || 'Failed to delete court date')
    } finally {
      setDeleting(false)
    }
  }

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

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'Completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'Postponed':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      case 'Cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'Adjourned':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-300'
    }
  }

  // Get priority indicator
  const getPriorityIcon = (priority: string) => {
    if (priority === 'High') {
      return <AlertCircle className="h-4 w-4 text-red-500" />
    }
    return null
  }

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-MY', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  // Format time
  const formatTime = (timeStr: string | null) => {
    if (!timeStr) return '-'
    return timeStr.slice(0, 5)
  }

  // Calculate days until
  const getDaysUntil = (dateStr: string) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const targetDate = new Date(dateStr)
    targetDate.setHours(0, 0, 0, 0)
    const diff = Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    if (diff === 0) return 'Today'
    if (diff === 1) return 'Tomorrow'
    if (diff < 0) return `${Math.abs(diff)} days ago`
    return `In ${diff} days`
  }

  // Reset filters
  const resetFilters = () => {
    setSearch("")
    setFilterDateType("all")
    setFilterStatus("all")
    setCurrentPage(1)
  }

  if (loading && courtDates.length === 0) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Court Dates</h2>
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
            <Gavel className="h-8 w-8 text-red-600" />
            Court Dates
          </h2>
          <p className="text-muted-foreground">
            Manage all court dates, hearings, trials, and deadlines
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/litigation/court-calendar">
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Calendar View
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

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by case number, court name, file ref..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
                className="pl-10"
              />
            </div>

            <Select value={filterDateType} onValueChange={(v) => { setFilterDateType(v); setCurrentPage(1) }}>
              <SelectTrigger className="w-full md:w-[180px]">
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

            <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v); setCurrentPage(1) }}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map(s => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={resetFilters}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Court Dates Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Court Dates</CardTitle>
          <CardDescription>
            Showing {courtDates.length} court date{courtDates.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {courtDates.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Scale className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No court dates found</p>
              <Link href="/dashboard/litigation/court-dates/new">
                <Button className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Court Date
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date/Time</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Court</TableHead>
                      <TableHead>File/Client</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>PIC</TableHead>
                      <TableHead className="w-[80px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courtDates.map((cd) => (
                      <TableRow key={cd.id} className={cd.priority === 'High' ? 'bg-red-50 dark:bg-red-950/20' : ''}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getPriorityIcon(cd.priority)}
                            <div>
                              <div className="font-medium">{formatDate(cd.scheduledDate)}</div>
                              <div className="text-sm text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTime(cd.scheduledTime)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {getDaysUntil(cd.scheduledDate)}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getDateTypeColor(cd.dateType)}>
                            {cd.dateType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-sm">{cd.courtName}</div>
                            {cd.venue && (
                              <div className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {cd.venue}
                              </div>
                            )}
                            {cd.caseNumber && (
                              <div className="text-xs text-muted-foreground">
                                {cd.caseNumber}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <Link
                              href={`/dashboard/files/${cd.fileId}`}
                              className="text-blue-600 hover:underline text-sm font-medium"
                            >
                              {cd.file.refNumber}
                            </Link>
                            <div className="text-xs text-muted-foreground">
                              {cd.client.name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(cd.status)}>
                            {cd.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {cd.pic ? (
                            <div className="flex items-center gap-1 text-sm">
                              <User className="h-3 w-3 text-muted-foreground" />
                              {cd.pic.name}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/litigation/court-dates/${cd.id}`}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/litigation/court-dates/${cd.id}/edit`}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => setDeleteId(cd.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Court Date</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this court date? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
