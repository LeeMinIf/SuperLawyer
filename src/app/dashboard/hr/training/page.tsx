"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BookOpen, Users, Award, DollarSign, Calendar, Clock, TrendingUp, Star, CheckCircle2 } from "lucide-react"

interface TrainingProgram {
  id: number
  programName: string
  programCode: string
  description: string
  trainingProvider: string
  startDate: string
  endDate: string
  duration: number
  location: string
  costPerPerson: number
  totalBudget: number
  maxParticipants: number
  currentEnrollment: number
  status: string
  category: string
  enrolledCount: number
  completedCount: number
  certificatesIssued: number
  avgAssessmentScore: number | null
  avgFeedbackRating: number | null
}

export default function TrainingManagementPage() {
  const { data: session } = useSession()
  const [programs, setPrograms] = useState<TrainingProgram[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    fetchTrainingData()
  }, [statusFilter])

  const fetchTrainingData = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      if (statusFilter !== "all") {
        params.set("status", statusFilter)
      }

      const res = await fetch(`/api/hr/training?${params}`)
      const data = await res.json()

      if (data.success) {
        setPrograms(data.data || [])
      }
    } catch (error) {
      console.error("Error fetching training data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string }> = {
      Planned: { color: "bg-blue-100 text-blue-800" },
      Ongoing: { color: "bg-green-100 text-green-800" },
      Completed: { color: "bg-purple-100 text-purple-800" },
      Cancelled: { color: "bg-red-100 text-red-800" },
    }

    const config = variants[status] || { color: "bg-gray-100 text-gray-800" }

    return <Badge className={config.color}>{status}</Badge>
  }

  const getCategoryBadge = (category: string) => {
    const variants: Record<string, { color: string }> = {
      Technical: { color: "bg-indigo-100 text-indigo-800" },
      Soft_Skills: { color: "bg-pink-100 text-pink-800" },
      Compliance: { color: "bg-orange-100 text-orange-800" },
      Leadership: { color: "bg-yellow-100 text-yellow-800" },
      Product: { color: "bg-teal-100 text-teal-800" },
    }

    const config = variants[category] || { color: "bg-gray-100 text-gray-800" }
    const displayName = category.replace("_", " ")

    return <Badge className={config.color}>{displayName}</Badge>
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-MY", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-MY", {
      style: "currency",
      currency: "MYR",
    }).format(amount)
  }

  const renderStars = (rating: number | null) => {
    if (!rating) return <span className="text-gray-400 text-sm">No ratings yet</span>

    return (
      <div className="flex gap-0.5 items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-200 text-gray-200"
            }`}
          />
        ))}
        <span className="ml-1 text-sm font-medium">{rating.toFixed(1)}</span>
      </div>
    )
  }

  const getEnrollmentPercentage = (current: number, max: number) => {
    return Math.round((current / max) * 100)
  }

  const getCompletionRate = (completed: number, enrolled: number) => {
    if (enrolled === 0) return 0
    return Math.round((completed / enrolled) * 100)
  }

  const getTotalBudgetSpent = () => {
    return programs.reduce((sum, p) => sum + p.totalBudget, 0)
  }

  const getTotalParticipants = () => {
    return programs.reduce((sum, p) => sum + p.currentEnrollment, 0)
  }

  const getAverageCompletionRate = () => {
    const rates = programs
      .filter(p => p.enrolledCount > 0)
      .map(p => getCompletionRate(p.completedCount, p.enrolledCount))

    if (rates.length === 0) return 0
    return Math.round(rates.reduce((sum, rate) => sum + rate, 0) / rates.length)
  }

  const getCertificatesIssued = () => {
    return programs.reduce((sum, p) => sum + p.certificatesIssued, 0)
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading training programs...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Training Management</h1>
        <p className="text-gray-600 mt-1">Manage employee training programs and track progress</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Programs</CardDescription>
            <CardTitle className="text-3xl">{programs.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <BookOpen className="w-4 h-4 mr-1" />
              All training programs
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Participants</CardDescription>
            <CardTitle className="text-3xl text-blue-600">{getTotalParticipants()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-blue-600">
              <Users className="w-4 h-4 mr-1" />
              Enrolled employees
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Certificates Issued</CardDescription>
            <CardTitle className="text-3xl text-green-600">{getCertificatesIssued()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-green-600">
              <Award className="w-4 h-4 mr-1" />
              Completed trainings
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Budget</CardDescription>
            <CardTitle className="text-3xl text-purple-600">
              {formatCurrency(getTotalBudgetSpent())}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-purple-600">
              <DollarSign className="w-4 h-4 mr-1" />
              Training investment
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Filters */}
      <div className="flex gap-2">
        <Button
          variant={statusFilter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("all")}
        >
          All ({programs.length})
        </Button>
        <Button
          variant={statusFilter === "Planned" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("Planned")}
        >
          Planned ({programs.filter((p) => p.status === "Planned").length})
        </Button>
        <Button
          variant={statusFilter === "Ongoing" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("Ongoing")}
        >
          Ongoing ({programs.filter((p) => p.status === "Ongoing").length})
        </Button>
        <Button
          variant={statusFilter === "Completed" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("Completed")}
        >
          Completed ({programs.filter((p) => p.status === "Completed").length})
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Programs</TabsTrigger>
          <TabsTrigger value="details">Program Details</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* All Programs Tab */}
        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Training Programs</CardTitle>
              <CardDescription>{programs.length} program(s) found</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Program</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Participants</TableHead>
                    <TableHead>Completion</TableHead>
                    <TableHead>Budget</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {programs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                        No training programs found
                      </TableCell>
                    </TableRow>
                  ) : (
                    programs.map((program) => (
                      <TableRow key={program.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{program.programName}</div>
                            <div className="text-sm text-gray-500">{program.programCode}</div>
                          </div>
                        </TableCell>
                        <TableCell>{program.trainingProvider}</TableCell>
                        <TableCell>{getCategoryBadge(program.category)}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-gray-400" />
                              {formatDate(program.startDate)}
                            </div>
                            <div className="text-gray-500">to {formatDate(program.endDate)}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-400" />
                            {program.duration}h
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm font-medium">
                              {program.currentEnrollment} / {program.maxParticipants}
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full"
                                  style={{
                                    width: `${getEnrollmentPercentage(
                                      program.currentEnrollment,
                                      program.maxParticipants
                                    )}%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs text-gray-600 w-10">
                                {getEnrollmentPercentage(
                                  program.currentEnrollment,
                                  program.maxParticipants
                                )}%
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm font-medium">
                              {program.completedCount} / {program.enrolledCount}
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-green-500 h-2 rounded-full"
                                  style={{
                                    width: `${getCompletionRate(
                                      program.completedCount,
                                      program.enrolledCount
                                    )}%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs text-gray-600 w-10">
                                {getCompletionRate(program.completedCount, program.enrolledCount)}%
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(program.totalBudget)}
                        </TableCell>
                        <TableCell>{getStatusBadge(program.status)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-4">
          {programs.map((program) => (
            <Card key={program.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{program.programName}</CardTitle>
                    <CardDescription>{program.programCode} - {program.trainingProvider}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {getCategoryBadge(program.category)}
                    {getStatusBadge(program.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-700">{program.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Start Date</div>
                    <div className="font-medium">{formatDate(program.startDate)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">End Date</div>
                    <div className="font-medium">{formatDate(program.endDate)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Duration</div>
                    <div className="font-medium">{program.duration} hours</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Location</div>
                    <div className="font-medium">{program.location}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Enrolled</div>
                    <div className="text-2xl font-bold text-blue-600">{program.enrolledCount}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Completed</div>
                    <div className="text-2xl font-bold text-green-600">{program.completedCount}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Certificates</div>
                    <div className="text-2xl font-bold text-purple-600">{program.certificatesIssued}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Cost Per Person</div>
                    <div className="text-lg font-bold">{formatCurrency(program.costPerPerson)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <div className="text-sm text-gray-600 mb-2">Average Assessment Score</div>
                    {program.avgAssessmentScore ? (
                      <div className="flex items-center gap-2">
                        <div className="text-2xl font-bold">{program.avgAssessmentScore.toFixed(1)}%</div>
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                    ) : (
                      <span className="text-gray-400">No scores yet</span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-2">Feedback Rating</div>
                    {renderStars(program.avgFeedbackRating)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Overall Performance</CardTitle>
                <CardDescription>Training program effectiveness metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-8 h-8 text-green-600" />
                    <div>
                      <div className="text-sm text-gray-600">Avg Completion Rate</div>
                      <div className="text-2xl font-bold text-green-600">
                        {getAverageCompletionRate()}%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Users className="w-8 h-8 text-blue-600" />
                    <div>
                      <div className="text-sm text-gray-600">Total Participants</div>
                      <div className="text-2xl font-bold text-blue-600">
                        {getTotalParticipants()}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Award className="w-8 h-8 text-purple-600" />
                    <div>
                      <div className="text-sm text-gray-600">Certificates Issued</div>
                      <div className="text-2xl font-bold text-purple-600">
                        {getCertificatesIssued()}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-8 h-8 text-orange-600" />
                    <div>
                      <div className="text-sm text-gray-600">Total Investment</div>
                      <div className="text-2xl font-bold text-orange-600">
                        {formatCurrency(getTotalBudgetSpent())}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Program Status Breakdown</CardTitle>
                <CardDescription>Current status of all programs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {["Planned", "Ongoing", "Completed", "Cancelled"].map((status) => {
                  const count = programs.filter((p) => p.status === status).length
                  const percentage = programs.length > 0 ? (count / programs.length) * 100 : 0

                  return (
                    <div key={status} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          {getStatusBadge(status)}
                          <span className="text-sm font-medium">{count} programs</span>
                        </div>
                        <span className="text-sm text-gray-600">{percentage.toFixed(0)}%</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            status === "Completed"
                              ? "bg-purple-500"
                              : status === "Ongoing"
                              ? "bg-green-500"
                              : status === "Planned"
                              ? "bg-blue-500"
                              : "bg-red-500"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
