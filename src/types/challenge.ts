export interface Challenge {
  id: number
  companyId: number
  challengeName: string
  challengeType: "Quarterly" | "Monthly" | "Custom" | "Travel"
  description?: string | null
  startDate: Date | string
  endDate: Date | string
  targetMetric: "totalFiles" | "stampingFiles" | "revenue"
  targetValue?: number | null
  prizeDetails?: string | null
  isActive: boolean
  createdAt: Date | string
  updatedAt: Date | string
}

export interface CreateChallengeInput {
  challengeName: string
  challengeType: "Quarterly" | "Monthly" | "Custom" | "Travel"
  description?: string
  startDate: string
  endDate: string
  targetMetric: "totalFiles" | "stampingFiles" | "revenue"
  targetValue?: number
  prizeDetails?: string
}

export interface UpdateChallengeInput {
  challengeName?: string
  challengeType?: "Quarterly" | "Monthly" | "Custom" | "Travel"
  description?: string
  startDate?: string
  endDate?: string
  targetMetric?: "totalFiles" | "stampingFiles" | "revenue"
  targetValue?: number
  prizeDetails?: string
  isActive?: boolean
}

export interface ChallengeParticipant {
  id: number
  challengeId: number
  participantType: "agency" | "agent"
  agencyId?: number | null
  agentId?: number | null
  agencyName?: string
  agentName?: string
  createdAt: Date | string
}

export interface ChallengeResult {
  id: number
  challengeId: number
  participantType: "agency" | "agent"
  agencyId?: number | null
  agentId?: number | null
  participantName?: string
  totalFiles: number
  completedFiles: number
  stampingFiles: number
  totalRevenue: number
  ranking: number
  score: number
  lastUpdated: Date | string
}

export interface ChallengeWithStats extends Challenge {
  participantCount?: number
  topPerformer?: string
  progress?: number
}
