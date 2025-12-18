export interface Agent {
  id: number
  companyId: number
  agentCode: string
  agentName: string
  contact?: string | null
  email?: string | null
  departmentId?: number | null
  departmentName?: string | null
  departmentColor?: string | null
  isActive: boolean
  totalFilesIntroduced: number
  createdAt: Date | string
  updatedAt: Date | string
}

export interface CreateAgentInput {
  agentCode: string
  agentName: string
  contact?: string
  email?: string
  departmentId?: number
}

export interface UpdateAgentInput {
  agentCode?: string
  agentName?: string
  contact?: string
  email?: string
  departmentId?: number
  isActive?: boolean
}

export interface AgentWithStats extends Agent {
  filesThisMonth?: number
  filesThisQuarter?: number
  filesThisYear?: number
  revenueTotal?: number
  challengeRank?: number
}
