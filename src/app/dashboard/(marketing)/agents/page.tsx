"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Plus, Search, Users, Mail, Phone, Briefcase, TrendingUp, Award } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AgentForm } from "@/components/forms/AgentForm"
import type { Agent } from "@/types/agent"

export default function AgentsPage() {
  const { data: session } = useSession()
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [formMode, setFormMode] = useState<"create" | "edit">("create")

  useEffect(() => {
    fetchAgents()
  }, [])

  const fetchAgents = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) params.append("search", search)

      const res = await fetch(`/api/agents?${params}`)
      const data = await res.json()

      if (data.success) {
        setAgents(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch agents:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchAgents()
  }

  const handleAddAgent = () => {
    setFormMode("create")
    setSelectedAgent(null)
    setShowModal(true)
  }

  const handleEditAgent = (agent: Agent) => {
    setFormMode("edit")
    setSelectedAgent(agent)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedAgent(null)
  }

  const handleFormSuccess = () => {
    fetchAgents()
  }

  const isAdmin = ["Admin", "SuperAdmin"].includes(session?.user?.role as string)

  // Group agents by department
  const agentsByDepartment = agents.reduce((acc, agent) => {
    const dept = agent.departmentName || "Unassigned"
    if (!acc[dept]) acc[dept] = []
    acc[dept].push(agent)
    return acc
  }, {} as Record<string, Agent[]>)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agents</h1>
          <p className="text-muted-foreground">
            Manage internal staff/introducers and track their performance
          </p>
        </div>
        {isAdmin && (
          <Button onClick={handleAddAgent}>
            <Plus className="mr-2 h-4 w-4" />
            Add Agent
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.length}</div>
            <p className="text-xs text-muted-foreground">
              {agents.filter(a => a.isActive).length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files Introduced</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.reduce((sum, a) => sum + a.totalFilesIntroduced, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              All time introductions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.length > 0 ? agents[0]?.agentName?.substring(0, 12) : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">
              {agents.length > 0 ? `${agents[0]?.totalFilesIntroduced} files` : "No data"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.length > 0
                ? Math.round(agents.reduce((sum, a) => sum + a.totalFilesIntroduced, 0) / agents.length)
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Files per agent
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search agents..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch}>Search</Button>
      </div>

      {/* Agents Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading agents...</p>
        </div>
      ) : agents.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No agents found</h3>
            <p className="text-muted-foreground">
              {search ? "Try a different search term" : "Get started by adding your first agent"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(agentsByDepartment).map(([department, deptAgents]) => (
            <div key={department}>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                {department}
                <Badge variant="secondary">{deptAgents.length}</Badge>
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {deptAgents.map((agent) => (
                  <Card key={agent.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{agent.agentName}</CardTitle>
                          <CardDescription className="font-mono text-xs mt-1">
                            {agent.agentCode}
                          </CardDescription>
                        </div>
                        <Badge variant={agent.isActive ? "default" : "secondary"}>
                          {agent.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {/* Department Badge */}
                      {agent.departmentName && (
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: agent.departmentColor || undefined,
                            color: agent.departmentColor || undefined
                          }}
                        >
                          {agent.departmentName}
                        </Badge>
                      )}

                      {/* Contact Info */}
                      <div className="space-y-2 text-sm">
                        {agent.contact && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            <span>{agent.contact}</span>
                          </div>
                        )}
                        {agent.email && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            <span className="truncate">{agent.email}</span>
                          </div>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="pt-3 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Files Introduced</span>
                          <span className="text-2xl font-bold text-teal-600">
                            {agent.totalFilesIntroduced}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      {isAdmin && (
                        <div className="flex gap-2 pt-2">
                          <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEditAgent(agent)}>
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" className="flex-1">
                            View Details
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Agent Form Modal */}
      <AgentForm
        open={showModal}
        onClose={handleCloseModal}
        onSuccess={handleFormSuccess}
        agent={selectedAgent}
        mode={formMode}
      />
    </div>
  )
}
