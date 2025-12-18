export interface Agency {
  id: number
  companyId: number
  agencyCode: string
  agencyName: string
  contact?: string | null
  email?: string | null
  address?: string | null
  isActive: boolean
  totalFilesReceived: number
  createdAt: Date | string
  updatedAt: Date | string
}

export interface CreateAgencyInput {
  agencyCode: string
  agencyName: string
  contact?: string
  email?: string
  address?: string
}

export interface UpdateAgencyInput {
  agencyCode?: string
  agencyName?: string
  contact?: string
  email?: string
  address?: string
  isActive?: boolean
}

export interface AgencyWithStats extends Agency {
  filesThisMonth?: number
  filesThisQuarter?: number
  filesThisYear?: number
  revenueTotal?: number
}
