"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Star } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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

interface Employee {
  id: number
  fullName: string
  employeeNumber: string
  jobTitle: string
  departmentName: string
}

export default function NewPerformanceReviewPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [formData, setFormData] = useState({
    employeeId: "",
    reviewPeriodStart: "",
    reviewPeriodEnd: "",
    reviewDate: new Date().toISOString().split('T')[0],
    reviewType: "Annual",

    // Ratings (1-5)
    qualityOfWork: 3,
    productivity: 3,
    technicalSkills: 3,
    communication: 3,
    teamwork: 3,
    initiative: 3,
    problemSolving: 3,
    attendance: 3,

    // Comments
    strengths: "",
    areasForImprovement: "",
    goals: "",
    trainingNeeds: "",
    overallComments: "",

    // Recommendations
    recommendedAction: "Maintain Current Position",
    salaryRecommendation: "",

    status: "Draft"
  })

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/hr/employees")
      const data = await res.json()
      if (data.success) {
        setEmployees(data.data || [])
      }
    } catch (error) {
      console.error("Error fetching employees:", error)
    }
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const calculateOverallRating = () => {
    const ratings = [
      formData.qualityOfWork,
      formData.productivity,
      formData.technicalSkills,
      formData.communication,
      formData.teamwork,
      formData.initiative,
      formData.problemSolving,
      formData.attendance,
    ]
    const sum = ratings.reduce((acc, r) => acc + r, 0)
    return (sum / ratings.length).toFixed(2)
  }

  const renderStars = (rating: number, field: string) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleChange(field, star)}
            className="focus:outline-none"
          >
            <Star
              className={`w-6 h-6 ${
                star <= rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-muted-foreground">
          {rating}/5
        </span>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const overallRating = calculateOverallRating()

      const res = await fetch("/api/hr/performance-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          employeeId: parseInt(formData.employeeId),
          overallRating: parseFloat(overallRating),
          salaryRecommendation: formData.salaryRecommendation ? parseFloat(formData.salaryRecommendation) : null,
        }),
      })

      const data = await res.json()

      if (data.success) {
        alert("Performance review created successfully!")
        router.push("/dashboard/hr/reviews")
      } else {
        alert(data.error || "Failed to create review")
      }
    } catch (error) {
      console.error("Error creating review:", error)
      alert("Failed to create review")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">
            Create Performance Review
          </h1>
          <p className="text-muted-foreground">
            Conduct employee performance evaluation
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div className="grid gap-6">
          {/* Review Information */}
          <Card>
            <CardHeader>
              <CardTitle>Review Information</CardTitle>
              <CardDescription>Basic review details</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeId">Employee *</Label>
                  <Select
                    value={formData.employeeId}
                    onValueChange={(val) => handleChange("employeeId", val)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id.toString()}>
                          {emp.fullName} - {emp.employeeNumber} ({emp.jobTitle})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reviewType">Review Type *</Label>
                  <Select
                    value={formData.reviewType}
                    onValueChange={(val) => handleChange("reviewType", val)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Annual">Annual</SelectItem>
                      <SelectItem value="Mid-Year">Mid-Year</SelectItem>
                      <SelectItem value="Probation">Probation</SelectItem>
                      <SelectItem value="Quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reviewPeriodStart">Review Period Start *</Label>
                  <Input
                    id="reviewPeriodStart"
                    type="date"
                    required
                    value={formData.reviewPeriodStart}
                    onChange={(e) => handleChange("reviewPeriodStart", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reviewPeriodEnd">Review Period End *</Label>
                  <Input
                    id="reviewPeriodEnd"
                    type="date"
                    required
                    value={formData.reviewPeriodEnd}
                    onChange={(e) => handleChange("reviewPeriodEnd", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reviewDate">Review Date *</Label>
                  <Input
                    id="reviewDate"
                    type="date"
                    required
                    value={formData.reviewDate}
                    onChange={(e) => handleChange("reviewDate", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Ratings */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Ratings</CardTitle>
              <CardDescription>Rate employee on various criteria (1-5 stars)</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Quality of Work</Label>
                  {renderStars(formData.qualityOfWork, "qualityOfWork")}
                </div>
                <div className="space-y-2">
                  <Label>Productivity</Label>
                  {renderStars(formData.productivity, "productivity")}
                </div>
                <div className="space-y-2">
                  <Label>Technical Skills</Label>
                  {renderStars(formData.technicalSkills, "technicalSkills")}
                </div>
                <div className="space-y-2">
                  <Label>Communication</Label>
                  {renderStars(formData.communication, "communication")}
                </div>
                <div className="space-y-2">
                  <Label>Teamwork</Label>
                  {renderStars(formData.teamwork, "teamwork")}
                </div>
                <div className="space-y-2">
                  <Label>Initiative</Label>
                  {renderStars(formData.initiative, "initiative")}
                </div>
                <div className="space-y-2">
                  <Label>Problem Solving</Label>
                  {renderStars(formData.problemSolving, "problemSolving")}
                </div>
                <div className="space-y-2">
                  <Label>Attendance & Punctuality</Label>
                  {renderStars(formData.attendance, "attendance")}
                </div>
              </div>

              <div className="mt-4 p-4 bg-muted rounded-lg">
                <div className="text-sm font-medium">Overall Rating</div>
                <div className="text-3xl font-bold text-orange-600">
                  {calculateOverallRating()} / 5.00
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments & Feedback */}
          <Card>
            <CardHeader>
              <CardTitle>Comments & Feedback</CardTitle>
              <CardDescription>Detailed performance feedback</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="strengths">Strengths</Label>
                <Textarea
                  id="strengths"
                  placeholder="Key strengths and achievements during review period..."
                  rows={3}
                  value={formData.strengths}
                  onChange={(e) => handleChange("strengths", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="areasForImprovement">Areas for Improvement</Label>
                <Textarea
                  id="areasForImprovement"
                  placeholder="Areas where employee can improve..."
                  rows={3}
                  value={formData.areasForImprovement}
                  onChange={(e) => handleChange("areasForImprovement", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="goals">Goals for Next Period</Label>
                <Textarea
                  id="goals"
                  placeholder="Performance goals and objectives..."
                  rows={3}
                  value={formData.goals}
                  onChange={(e) => handleChange("goals", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="trainingNeeds">Training & Development Needs</Label>
                <Textarea
                  id="trainingNeeds"
                  placeholder="Recommended training programs or skills development..."
                  rows={2}
                  value={formData.trainingNeeds}
                  onChange={(e) => handleChange("trainingNeeds", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="overallComments">Overall Comments</Label>
                <Textarea
                  id="overallComments"
                  placeholder="Additional comments or notes..."
                  rows={3}
                  value={formData.overallComments}
                  onChange={(e) => handleChange("overallComments", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>HR recommendations and actions</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recommendedAction">Recommended Action *</Label>
                  <Select
                    value={formData.recommendedAction}
                    onValueChange={(val) => handleChange("recommendedAction", val)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Promotion">Promotion</SelectItem>
                      <SelectItem value="Salary Increment">Salary Increment</SelectItem>
                      <SelectItem value="Maintain Current Position">Maintain Current Position</SelectItem>
                      <SelectItem value="Performance Improvement Plan">Performance Improvement Plan</SelectItem>
                      <SelectItem value="Transfer">Transfer</SelectItem>
                      <SelectItem value="Termination">Termination</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salaryRecommendation">Salary Recommendation (RM)</Label>
                  <Input
                    id="salaryRecommendation"
                    type="number"
                    step="0.01"
                    placeholder="New salary amount (optional)"
                    value={formData.salaryRecommendation}
                    onChange={(e) => handleChange("salaryRecommendation", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Review Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(val) => handleChange("status", val)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Pending">Pending Review</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.employeeId}>
              {loading ? "Creating..." : "Create Review"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
