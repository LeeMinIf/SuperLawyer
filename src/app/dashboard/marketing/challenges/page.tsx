"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Plus, Search, Trophy, Calendar, Users, Target, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChallengeForm } from "@/components/forms/ChallengeForm"
import type { Challenge } from "@/types/challenge"
import { format } from "date-fns"

export default function ChallengesPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [challenges, setChallenges] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null)
  const [formMode, setFormMode] = useState<"create" | "edit">("create")

  useEffect(() => {
    fetchChallenges()
  }, [])

  const fetchChallenges = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/challenges")
      const data = await res.json()

      if (data.success) {
        setChallenges(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch challenges:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddChallenge = () => {
    setFormMode("create")
    setSelectedChallenge(null)
    setShowModal(true)
  }

  const handleEditChallenge = (challenge: Challenge) => {
    setFormMode("edit")
    setSelectedChallenge(challenge)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedChallenge(null)
  }

  const handleFormSuccess = () => {
    fetchChallenges()
  }

  const handleViewLeaderboard = (challengeId: number) => {
    router.push(`/dashboard/marketing/challenges/${challengeId}/leaderboard`)
  }

  const isAdmin = ["Admin", "SuperAdmin", "Manager"].includes(session?.user?.role as string)

  const getChallengeTypeColor = (type: string) => {
    switch (type) {
      case "Quarterly": return "bg-blue-500"
      case "Monthly": return "bg-green-500"
      case "Travel": return "bg-purple-500"
      case "Custom": return "bg-orange-500"
      default: return "bg-gray-500"
    }
  }

  const getTargetMetricLabel = (metric: string) => {
    switch (metric) {
      case "totalFiles": return "Total Files"
      case "stampingFiles": return "Stamping Files"
      case "revenue": return "Revenue"
      default: return metric
    }
  }

  const activeChallenges = challenges.filter(c => c.isActive)
  const upcomingChallenges = challenges.filter(c => new Date(c.startDate) > new Date())
  const ongoingChallenges = challenges.filter(c =>
    new Date(c.startDate) <= new Date() && new Date(c.endDate) >= new Date() && c.isActive
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Challenges</h1>
          <p className="text-muted-foreground">
            Create and manage marketing challenges to motivate your team
          </p>
        </div>
        {isAdmin && (
          <Button onClick={handleAddChallenge}>
            <Plus className="mr-2 h-4 w-4" />
            Create Challenge
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Challenges</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{challenges.length}</div>
            <p className="text-xs text-muted-foreground">
              {activeChallenges.length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ongoing</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ongoingChallenges.length}</div>
            <p className="text-xs text-muted-foreground">
              Currently running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingChallenges.length}</div>
            <p className="text-xs text-muted-foreground">
              Scheduled challenges
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {challenges.reduce((sum, c) => sum + (c.participantCount || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all challenges
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Challenges Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading challenges...</p>
        </div>
      ) : challenges.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Trophy className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No challenges found</h3>
            <p className="text-muted-foreground">
              Get started by creating your first challenge
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getChallengeTypeColor(challenge.challengeType)}>
                        {challenge.challengeType}
                      </Badge>
                      <Badge variant={challenge.isActive ? "default" : "secondary"}>
                        {challenge.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{challenge.challengeName}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Description */}
                {challenge.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {challenge.description}
                  </p>
                )}

                {/* Dates */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {format(new Date(challenge.startDate), "MMM dd, yyyy")} -{" "}
                      {format(new Date(challenge.endDate), "MMM dd, yyyy")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {getTargetMetricLabel(challenge.targetMetric)}
                      {challenge.targetValue && `: ${challenge.targetValue}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {challenge.participantCount || 0} participants
                    </span>
                  </div>
                </div>

                {/* Prize Details */}
                {challenge.prizeDetails && (
                  <div className="pt-3 border-t">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Prizes:</p>
                    <p className="text-sm line-clamp-2">{challenge.prizeDetails}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="default"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleViewLeaderboard(challenge.id)}
                  >
                    <Trophy className="h-4 w-4 mr-1" />
                    Leaderboard
                  </Button>
                  {isAdmin && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditChallenge(challenge)}
                    >
                      Edit
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Challenge Form Modal */}
      <ChallengeForm
        open={showModal}
        onClose={handleCloseModal}
        onSuccess={handleFormSuccess}
        challenge={selectedChallenge}
        mode={formMode}
      />
    </div>
  )
}
