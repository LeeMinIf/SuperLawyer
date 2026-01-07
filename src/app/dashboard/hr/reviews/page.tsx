"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Star, TrendingUp, Award, Users, CheckCircle2, Clock, FileText } from "lucide-react"

interface PerformanceReview {
  id: number
  employeeId: number
  employeeName: string
  employeeNumber: string
  employeeEmail: string
  departmentName: string
  reviewerId: number
  reviewerName: string
  reviewerEmail: string
  reviewPeriod: string
  reviewDate: string
  reviewType: string
  technicalSkillsRating: number
  communicationRating: number
  teamworkRating: number
  initiativeRating: number
  punctualityRating: number
  overallRating: number
  strengths: string
  areasForImprovement: string
  goals: string
  reviewerComments: string
  employeeComments: string | null
  recommendedAction: string | null
  recommendedSalaryIncrement: number | null
  status: string
  acknowledgedAt: string | null
  createdAt: string
}

export default function PerformanceReviewsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [reviews, setReviews] = useState<PerformanceReview[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    fetchReviews()
  }, [statusFilter])

  const fetchReviews = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      if (statusFilter !== "all") {
        params.set("status", statusFilter)
      }

      const res = await fetch(`/api/hr/performance-reviews?${params}`)
      const data = await res.json()

      if (data.success) {
        // Convert overallRating to number (MySQL returns DECIMAL as string)
        const transformedReviews = (data.data || []).map((review: any) => ({
          ...review,
          overallRating: Number(review.overallRating)
        }))
        setReviews(transformedReviews)
      }
    } catch (error) {
      console.error("Error fetching performance reviews:", error)
    } finally {
      setLoading(false)
    }
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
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
      </div>
    )
  }

  const getRatingBadge = (rating: number) => {
    if (rating >= 4.5) return <Badge className="bg-purple-100 text-purple-800">Outstanding</Badge>
    if (rating >= 4.0) return <Badge className="bg-green-100 text-green-800">Exceeds Expectations</Badge>
    if (rating >= 3.0) return <Badge className="bg-blue-100 text-blue-800">Meets Expectations</Badge>
    if (rating >= 2.0) return <Badge className="bg-orange-100 text-orange-800">Below Expectations</Badge>
    return <Badge className="bg-red-100 text-red-800">Poor</Badge>
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      Completed: { color: "bg-green-100 text-green-800", icon: CheckCircle2 },
      Pending: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
      Draft: { color: "bg-gray-100 text-gray-800", icon: FileText },
    }

    const config = variants[status] || { color: "bg-gray-100 text-gray-800", icon: FileText }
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

  const getAverageRating = () => {
    if (reviews.length === 0) return 0
    const sum = reviews.reduce((acc, r) => acc + r.overallRating, 0)
    return (sum / reviews.length).toFixed(2)
  }

  const getHighPerformersCount = () => {
    return reviews.filter((r) => r.overallRating >= 4.0).length
  }

  const getNeedsImprovementCount = () => {
    return reviews.filter((r) => r.overallRating < 3.0).length
  }

  const getRatingDistribution = () => {
    const distribution = {
      outstanding: reviews.filter((r) => r.overallRating >= 4.5).length,
      exceeds: reviews.filter((r) => r.overallRating >= 4.0 && r.overallRating < 4.5).length,
      meets: reviews.filter((r) => r.overallRating >= 3.0 && r.overallRating < 4.0).length,
      below: reviews.filter((r) => r.overallRating >= 2.0 && r.overallRating < 3.0).length,
      poor: reviews.filter((r) => r.overallRating < 2.0).length,
    }
    return distribution
  }

  const distribution = getRatingDistribution()

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading performance reviews...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Performance Reviews</h1>
          <p className="text-gray-600 mt-1">Monitor and manage employee performance evaluations</p>
        </div>
        <Button
          className="flex items-center gap-2"
          onClick={() => router.push("/dashboard/hr/reviews/new")}
        >
          <span className="text-2xl">+</span>
          Create Review
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Reviews</CardDescription>
            <CardTitle className="text-3xl">{reviews.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <FileText className="w-4 h-4 mr-1" />
              All time reviews
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average Rating</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {getAverageRating()}
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderStars(Math.round(parseFloat(String(getAverageRating()))))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>High Performers</CardDescription>
            <CardTitle className="text-3xl text-green-600">{getHighPerformersCount()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              4.0+ rating
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Needs Improvement</CardDescription>
            <CardTitle className="text-3xl text-orange-600">{getNeedsImprovementCount()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-orange-600">
              <Award className="w-4 h-4 mr-1" />
              Below 3.0 rating
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Rating Distribution</CardTitle>
          <CardDescription>Breakdown of performance ratings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="flex items-center gap-3 p-4 border rounded-lg bg-purple-50">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-purple-600">{distribution.outstanding}</span>
              </div>
              <div>
                <div className="text-sm font-medium">Outstanding</div>
                <div className="text-xs text-gray-600">4.5 - 5.0</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg bg-green-50">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-green-600">{distribution.exceeds}</span>
              </div>
              <div>
                <div className="text-sm font-medium">Exceeds</div>
                <div className="text-xs text-gray-600">4.0 - 4.4</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg bg-blue-50">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-blue-600">{distribution.meets}</span>
              </div>
              <div>
                <div className="text-sm font-medium">Meets</div>
                <div className="text-xs text-gray-600">3.0 - 3.9</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg bg-orange-50">
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-orange-600">{distribution.below}</span>
              </div>
              <div>
                <div className="text-sm font-medium">Below</div>
                <div className="text-xs text-gray-600">2.0 - 2.9</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg bg-red-50">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-red-600">{distribution.poor}</span>
              </div>
              <div>
                <div className="text-sm font-medium">Poor</div>
                <div className="text-xs text-gray-600">0.0 - 1.9</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Reviews</TabsTrigger>
          <TabsTrigger value="details">Detailed View</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* All Reviews Tab */}
        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Reviews</CardTitle>
              <CardDescription>{reviews.length} review(s) found</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Review Date</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Overall Rating</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Reviewer</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                        No performance reviews found
                      </TableCell>
                    </TableRow>
                  ) : (
                    reviews.map((review) => (
                      <TableRow key={review.id}>
                        <TableCell className="font-medium">
                          {formatDate(review.reviewDate)}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{review.employeeName}</div>
                            <div className="text-sm text-gray-500">{review.employeeNumber}</div>
                          </div>
                        </TableCell>
                        <TableCell>{review.departmentName || "-"}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{review.reviewPeriod}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{review.reviewType}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold">{Number(review.overallRating).toFixed(1)}</span>
                            {renderStars(Number(review.overallRating))}
                          </div>
                        </TableCell>
                        <TableCell>{getRatingBadge(Number(review.overallRating))}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium">{review.reviewerName}</div>
                            <div className="text-gray-500">{review.reviewerEmail}</div>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(review.status)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Detailed View Tab */}
        <TabsContent value="details" className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{review.employeeName} - {review.reviewPeriod}</CardTitle>
                    <CardDescription>
                      Reviewed by {review.reviewerName} on {formatDate(review.reviewDate)}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {getRatingBadge(Number(review.overallRating))}
                    {getStatusBadge(review.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Rating Breakdown */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Technical Skills</div>
                    {renderStars(review.technicalSkillsRating)}
                    <div className="text-lg font-bold mt-1">{review.technicalSkillsRating}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Communication</div>
                    {renderStars(review.communicationRating)}
                    <div className="text-lg font-bold mt-1">{review.communicationRating}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Teamwork</div>
                    {renderStars(review.teamworkRating)}
                    <div className="text-lg font-bold mt-1">{review.teamworkRating}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Initiative</div>
                    {renderStars(review.initiativeRating)}
                    <div className="text-lg font-bold mt-1">{review.initiativeRating}/5</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Punctuality</div>
                    {renderStars(review.punctualityRating)}
                    <div className="text-lg font-bold mt-1">{review.punctualityRating}/5</div>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-3">
                  <div>
                    <div className="font-semibold text-sm mb-1">Strengths:</div>
                    <p className="text-sm text-gray-700">{review.strengths}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-1">Areas for Improvement:</div>
                    <p className="text-sm text-gray-700">{review.areasForImprovement}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-1">Goals:</div>
                    <p className="text-sm text-gray-700">{review.goals}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-1">Reviewer Comments:</div>
                    <p className="text-sm text-gray-700">{review.reviewerComments}</p>
                  </div>
                  {review.employeeComments && (
                    <div>
                      <div className="font-semibold text-sm mb-1">Employee Comments:</div>
                      <p className="text-sm text-gray-700 italic">{review.employeeComments}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recommended Actions</CardTitle>
              <CardDescription>Performance-based recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Overall Rating</TableHead>
                    <TableHead>Recommended Action</TableHead>
                    <TableHead>Salary Increment</TableHead>
                    <TableHead>Review Period</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews
                    .filter((r) => r.recommendedAction)
                    .map((review) => (
                      <TableRow key={review.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{review.employeeName}</div>
                            <div className="text-sm text-gray-500">{review.departmentName}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-bold">{Number(review.overallRating).toFixed(1)}</span>
                            {renderStars(Number(review.overallRating))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{review.recommendedAction}</Badge>
                        </TableCell>
                        <TableCell>
                          {review.recommendedSalaryIncrement ? (
                            <span className="text-green-600 font-medium">
                              +{review.recommendedSalaryIncrement}%
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>{review.reviewPeriod}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
