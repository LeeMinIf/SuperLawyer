import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/marketing/performance
 * Fetch marketing performance data (agencies, agents, files)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const year = searchParams.get("year") || new Date().getFullYear().toString()

    // Get overall stats
    const statsQuery = `
      SELECT
        COUNT(DISTINCT f.id) as totalFiles,
        COALESCE(SUM(CASE
          WHEN f.fileType = 'LOAN' THEN p.loanAmount
          WHEN f.fileType = 'SPA' THEN p.purchasePrice
          ELSE fin.totalQuotation
        END), 0) as totalValue,
        COUNT(DISTINCT f.agencyBank) as totalAgencies,
        COUNT(DISTINCT f.agentBanker) as totalAgents
      FROM files f
      LEFT JOIN financials fin ON f.financialId = fin.id
      LEFT JOIN properties p ON f.propertyId = p.id
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
    `
    const stats = await query(statsQuery, [companyId, year])

    // Get monthly files count for current year
    const monthlyQuery = `
      SELECT
        MONTH(f.dof) as monthNum,
        COUNT(f.id) as monthlyFiles
      FROM files f
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
        AND MONTH(f.dof) = MONTH(CURRENT_DATE)
      GROUP BY MONTH(f.dof)
    `
    const monthlyData = await query(monthlyQuery, [companyId, year])

    // Get quarterly files count
    const quarterlyQuery = `
      SELECT COUNT(f.id) as quarterlyFiles
      FROM files f
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
        AND QUARTER(f.dof) = QUARTER(CURRENT_DATE)
    `
    const quarterlyData = await query(quarterlyQuery, [companyId, year])

    // Get agency performance (match by agencyId field)
    const agenciesQuery = `
      SELECT
        a.id,
        a.agencyName as name,
        a.agencyCode as code,
        COUNT(f.id) as totalFiles,
        COALESCE(SUM(CASE
          WHEN f.fileType = 'LOAN' THEN p.loanAmount
          WHEN f.fileType = 'SPA' THEN p.purchasePrice
          ELSE fin.totalQuotation
        END), 0) as totalValue,
        COUNT(CASE WHEN MONTH(f.dof) = MONTH(CURRENT_DATE) THEN 1 END) as monthlyFiles,
        COUNT(CASE WHEN QUARTER(f.dof) = QUARTER(CURRENT_DATE) THEN 1 END) as quarterlyFiles
      FROM agencies a
      LEFT JOIN files f ON f.agencyId = a.id AND f.companyId = ? AND YEAR(f.dof) = ?
      LEFT JOIN financials fin ON f.financialId = fin.id
      LEFT JOIN properties p ON f.propertyId = p.id
      WHERE a.companyId = ? AND a.isActive = 1
      GROUP BY a.id, a.agencyName, a.agencyCode
      HAVING totalFiles > 0
      ORDER BY totalFiles DESC
    `
    const agencies = await query(agenciesQuery, [companyId, year, companyId])

    // Add rank to agencies
    const rankedAgencies = agencies.map((agency: any, index: number) => ({
      ...agency,
      rank: index + 1
    }))

    // Get agent performance (top 20) - using agentBanker from files
    const agentsQuery = `
      SELECT
        f.agentBanker as name,
        f.agencyBank as agencyName,
        COUNT(f.id) as totalFiles,
        COALESCE(SUM(CASE
          WHEN f.fileType = 'LOAN' THEN p.loanAmount
          WHEN f.fileType = 'SPA' THEN p.purchasePrice
          ELSE fin.totalQuotation
        END), 0) as totalValue
      FROM files f
      LEFT JOIN financials fin ON f.financialId = fin.id
      LEFT JOIN properties p ON f.propertyId = p.id
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
        AND f.agentBanker IS NOT NULL
        AND f.agentBanker != ''
      GROUP BY f.agentBanker, f.agencyBank
      ORDER BY totalFiles DESC
      LIMIT 20
    `
    const agents = await query(agentsQuery, [companyId, year])

    // Add rank to agents
    const rankedAgents = agents.map((agent: any, index: number) => ({
      ...agent,
      rank: index + 1
    }))

    // Get monthly breakdown for the year with purchase price and legal fees
    const monthlyBreakdownQuery = `
      SELECT
        MONTH(f.dof) as monthNum,
        DATE_FORMAT(f.dof, '%M') as month,
        COUNT(f.id) as files,
        COALESCE(SUM(p.purchasePrice), 0) as purchasePrice,
        COALESCE(SUM(fin.legalFees), 0) as legalFees,
        COALESCE(SUM(CASE
          WHEN f.fileType = 'LOAN' THEN p.loanAmount
          WHEN f.fileType = 'SPA' THEN p.purchasePrice
          ELSE fin.totalQuotation
        END), 0) as value
      FROM files f
      LEFT JOIN financials fin ON f.financialId = fin.id
      LEFT JOIN properties p ON f.propertyId = p.id
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
      GROUP BY MONTH(f.dof), DATE_FORMAT(f.dof, '%M')
      ORDER BY MONTH(f.dof)
    `
    const monthlyBreakdown = await query(monthlyBreakdownQuery, [companyId, year])

    // Get quarterly breakdown
    const quarterlyBreakdownQuery = `
      SELECT
        QUARTER(f.dof) as quarter,
        COUNT(f.id) as files
      FROM files f
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
      GROUP BY QUARTER(f.dof)
      ORDER BY QUARTER(f.dof)
    `
    const quarterlyBreakdown = await query(quarterlyBreakdownQuery, [companyId, year])

    // Transform quarterly data to object
    const quarterlyData_obj: any = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 }
    quarterlyBreakdown.forEach((q: any) => {
      quarterlyData_obj[`Q${q.quarter}`] = q.files
    })

    // Get travel challenge data (top stamping charges)
    const travelChallengeQuery = `
      SELECT
        f.agentBanker as name,
        a.agencyName as type,
        COALESCE(SUM(fin.stampDuty), 0) as amount
      FROM files f
      LEFT JOIN financials fin ON f.financialId = fin.id
      LEFT JOIN agencies a ON f.agencyId = a.id
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
        AND f.agentBanker IS NOT NULL
        AND fin.stampDuty > 0
      GROUP BY f.agentBanker, a.agencyName
      ORDER BY amount DESC
      LIMIT 10
    `
    const travelChallenge = await query(travelChallengeQuery, [companyId, year])

    // Get Merdeka Challenge winners (top by total value)
    const merdekaChallengeQuery = `
      SELECT
        f.agentBanker as name,
        f.agencyBank as agency,
        COALESCE(SUM(CASE
          WHEN f.fileType = 'LOAN' THEN p.loanAmount
          WHEN f.fileType = 'SPA' THEN p.purchasePrice
          ELSE fin.totalQuotation
        END), 0) as totalValue
      FROM files f
      LEFT JOIN financials fin ON f.financialId = fin.id
      LEFT JOIN properties p ON f.propertyId = p.id
      WHERE f.companyId = ?
        AND YEAR(f.dof) = ?
        AND f.agentBanker IS NOT NULL
      GROUP BY f.agentBanker, f.agencyBank
      ORDER BY totalValue DESC
      LIMIT 10
    `
    const merdekaChallenge = await query(merdekaChallengeQuery, [companyId, year])

    // Compile response
    const response = {
      stats: {
        totalFiles: stats[0]?.totalFiles || 0,
        totalValue: parseFloat(stats[0]?.totalValue || 0),
        totalAgencies: stats[0]?.totalAgencies || 0,
        totalAgents: stats[0]?.totalAgents || 0,
        monthlyFiles: monthlyData[0]?.monthlyFiles || 0,
        quarterlyFiles: quarterlyData[0]?.quarterlyFiles || 0,
        yearlyFiles: stats[0]?.totalFiles || 0,
        conversionRate: 0
      },
      agencies: rankedAgencies,
      agents: rankedAgents,
      monthlyBreakdown,
      quarterlyData: quarterlyData_obj,
      challenges: {
        travel: travelChallenge,
        merdeka: merdekaChallenge
      }
    }

    return NextResponse.json({ success: true, data: response })

  } catch (error: any) {
    console.error("Marketing performance API error:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
