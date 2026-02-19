"use client"

/**
 * New Court Date Form Page
 * Create a new court date for a litigation file
 */

import { useState, useEffect, Suspense } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ArrowLeft,
  Save,
  Calendar,
  Scale,
  Clock,
  User,
  FileText,
  Search,
} from "lucide-react"
import { toast } from "sonner"

interface LitigationFile {
  id: number
  refNumber: string
  fileType: string
  client: {
    name: string
  }
}

interface PIC {
  id: number
  name: string
}

const DATE_TYPES = [
  { value: "Mention", label: "Mention (Sebutan)" },
  { value: "Trial", label: "Trial (Perbicaraan)" },
  { value: "Hearing", label: "Hearing (Pendengaran)" },
  { value: "Case Management", label: "Case Management" },
  { value: "Mediation", label: "Mediation (Pengantaraan)" },
  { value: "Filing Deadline", label: "Filing Deadline" },
  { value: "Appeal Deadline", label: "Appeal Deadline" },
  { value: "Submission Deadline", label: "Submission Deadline" },
  { value: "Limitation Period", label: "Limitation Period" },
]

const COURT_TYPES = [
  { value: "High Court", label: "High Court (Mahkamah Tinggi)" },
  { value: "Sessions Court", label: "Sessions Court (Mahkamah Sesyen)" },
  { value: "Magistrate Court", label: "Magistrate Court (Mahkamah Majistret)" },
  { value: "Court of Appeal", label: "Court of Appeal (Mahkamah Rayuan)" },
  { value: "Federal Court", label: "Federal Court (Mahkamah Persekutuan)" },
  { value: "Syariah", label: "Syariah Court (Mahkamah Syariah)" },
  { value: "Industrial Court", label: "Industrial Court (Mahkamah Perusahaan)" },
]

const PRIORITIES = [
  { value: "High", label: "High Priority" },
  { value: "Normal", label: "Normal" },
  { value: "Low", label: "Low Priority" },
]

function NewCourtDateContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedFileId = searchParams.get('fileId')

  const [loading, setLoading] = useState(false)
  const [searchingFiles, setSearchingFiles] = useState(false)
  const [files, setFiles] = useState<LitigationFile[]>([])
  const [pics, setPics] = useState<PIC[]>([])
  const [fileSearch, setFileSearch] = useState("")

  // Form state
  const [formData, setFormData] = useState({
    fileId: preselectedFileId || "",
    caseNumber: "",
    courtName: "",
    courtType: "",
    dateType: "",
    scheduledDate: "",
    scheduledTime: "",
    endDate: "",
    status: "Upcoming",
    priority: "Normal",
    description: "",
    venue: "",
    judgeName: "",
    opposingCounsel: "",
    opposingParty: "",
    reminderDays: "7",
    picId: "",
  })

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

  // Fetch litigation files
  useEffect(() => {
    async function fetchFiles() {
      try {
        setSearchingFiles(true)
        const params = new URLSearchParams({
          fileType: 'Litigation',
          limit: '50',
        })
        if (fileSearch) {
          params.append('search', fileSearch)
        }

        console.log('[Court Date] Fetching files with params:', params.toString())
        const res = await fetch(`/api/files?${params}`)
        const json = await res.json()
        console.log('[Court Date] Files response:', json)

        if (json.success) {
          setFiles(json.data || [])
        } else {
          console.error('[Court Date] Failed to fetch files:', json.error)
        }
      } catch (error) {
        console.error('Error fetching files:', error)
      } finally {
        setSearchingFiles(false)
      }
    }

    if (session?.user) {
      fetchFiles()
    }
  }, [session, fileSearch])

  // Fetch PICs
  useEffect(() => {
    async function fetchPics() {
      try {
        const res = await fetch('/api/litigation/pics')
        const json = await res.json()

        if (json.success) {
          setPics(json.data || [])
        }
      } catch (error) {
        console.error('Error fetching PICs:', error)
      }
    }

    if (session?.user) {
      fetchPics()
    }
  }, [session])

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.fileId) {
      toast.error('Please select a file')
      return
    }

    if (!formData.courtName) {
      toast.error('Please enter court name')
      return
    }

    if (!formData.dateType) {
      toast.error('Please select date type')
      return
    }

    if (!formData.scheduledDate) {
      toast.error('Please select scheduled date')
      return
    }

    try {
      setLoading(true)

      const res = await fetch('/api/court-dates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileId: parseInt(formData.fileId),
          caseNumber: formData.caseNumber || null,
          courtName: formData.courtName,
          courtType: formData.courtType || null,
          dateType: formData.dateType,
          scheduledDate: formData.scheduledDate,
          scheduledTime: formData.scheduledTime || null,
          endDate: formData.endDate || null,
          status: formData.status,
          priority: formData.priority,
          description: formData.description || null,
          venue: formData.venue || null,
          judgeName: formData.judgeName || null,
          opposingCounsel: formData.opposingCounsel || null,
          opposingParty: formData.opposingParty || null,
          reminderDays: parseInt(formData.reminderDays) || 7,
          picId: formData.picId ? parseInt(formData.picId) : null,
        }),
      })

      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || 'Failed to create court date')
      }

      toast.success('Court date created successfully')
      router.push('/dashboard/litigation/court-dates')
    } catch (error: any) {
      console.error('Error creating court date:', error)
      toast.error(error.message || 'Failed to create court date')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/litigation/court-dates">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Scale className="h-8 w-8 text-red-600" />
            New Court Date
          </h2>
          <p className="text-muted-foreground">
            Add a new court date, hearing, or deadline
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 md:grid-cols-2">
          {/* File Selection */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Select Litigation File
              </CardTitle>
              <CardDescription>
                Choose the litigation file for this court date
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search files by ref number or client name..."
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="grid gap-2 max-h-[200px] overflow-y-auto">
                {searchingFiles ? (
                  <div className="text-center py-4 text-muted-foreground">
                    Searching...
                  </div>
                ) : files.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    No litigation files found
                  </div>
                ) : (
                  files.map((file) => (
                    <div
                      key={file.id}
                      onClick={() => setFormData(prev => ({ ...prev, fileId: file.id.toString() }))}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        formData.fileId === file.id.toString()
                          ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {formData.fileId === file.id.toString() && (
                            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                          <div>
                            <span className="font-medium">
                              {file.refNumber}
                            </span>
                            <span className="text-muted-foreground ml-2">- {file.client?.name || 'N/A'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{file.fileType}</span>
                          {formData.fileId === file.id.toString() && (
                            <span className="text-xs font-medium text-foreground">Selected</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Court Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5" />
                Court Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="courtName">Court Name *</Label>
                <Input
                  id="courtName"
                  placeholder="e.g., Mahkamah Tinggi Shah Alam"
                  value={formData.courtName}
                  onChange={(e) => setFormData(prev => ({ ...prev, courtName: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="courtType">Court Type</Label>
                <Select
                  value={formData.courtType}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, courtType: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select court type" />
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

              <div className="space-y-2">
                <Label htmlFor="caseNumber">Case Number</Label>
                <Input
                  id="caseNumber"
                  placeholder="e.g., WA-22NCvC-123-2024"
                  value={formData.caseNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, caseNumber: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="venue">Venue / Court Room</Label>
                <Input
                  id="venue"
                  placeholder="e.g., Court Room 5"
                  value={formData.venue}
                  onChange={(e) => setFormData(prev => ({ ...prev, venue: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="judgeName">Judge Name</Label>
                <Input
                  id="judgeName"
                  placeholder="Name of presiding judge"
                  value={formData.judgeName}
                  onChange={(e) => setFormData(prev => ({ ...prev, judgeName: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Date & Time */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Date & Time
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dateType">Date Type *</Label>
                <Select
                  value={formData.dateType}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, dateType: v }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select date type" />
                  </SelectTrigger>
                  <SelectContent>
                    {DATE_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledDate">Scheduled Date *</Label>
                <Input
                  id="scheduledDate"
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduledDate: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledTime">Time</Label>
                <Input
                  id="scheduledTime"
                  type="time"
                  value={formData.scheduledTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduledTime: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">End Date (for multi-day trials)</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, priority: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map(p => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reminderDays">Reminder (days before)</Label>
                <Input
                  id="reminderDays"
                  type="number"
                  min="1"
                  max="30"
                  value={formData.reminderDays}
                  onChange={(e) => setFormData(prev => ({ ...prev, reminderDays: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Opposing Party */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Opposing Party Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="opposingParty">Opposing Party</Label>
                <Input
                  id="opposingParty"
                  placeholder="Name of opposing party"
                  value={formData.opposingParty}
                  onChange={(e) => setFormData(prev => ({ ...prev, opposingParty: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="opposingCounsel">Opposing Counsel</Label>
                <Input
                  id="opposingCounsel"
                  placeholder="Name of opposing lawyer"
                  value={formData.opposingCounsel}
                  onChange={(e) => setFormData(prev => ({ ...prev, opposingCounsel: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="picId">Assign PIC</Label>
                <Select
                  value={formData.picId}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, picId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select PIC" />
                  </SelectTrigger>
                  <SelectContent>
                    {pics.map(pic => (
                      <SelectItem key={pic.id} value={pic.id.toString()}>
                        {pic.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Additional details about this court date..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={6}
              />
            </CardContent>
          </Card>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4 mt-6">
          <Link href="/dashboard/litigation/court-dates">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Creating...' : 'Create Court Date'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default function NewCourtDatePage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewCourtDateContent />
    </Suspense>
  )
}
