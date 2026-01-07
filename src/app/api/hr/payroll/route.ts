import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/payroll - Get salary components
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const employeeId = searchParams.get("employeeId")
    const activeOnly = searchParams.get("activeOnly") === "true"

    let whereClause = "sc.companyId = ?"
    const params: any[] = [companyId]

    if (employeeId) {
      whereClause += " AND sc.employeeId = ?"
      params.push(parseInt(employeeId))
    }

    if (activeOnly) {
      whereClause += " AND sc.isActive = TRUE"
    }

    const salaries = await query(
      `SELECT
        sc.id,
        sc.employeeId,
        sc.effectiveDate,
        sc.endDate,
        sc.basicSalary,
        sc.housingAllowance,
        sc.transportAllowance,
        sc.mealAllowance,
        sc.phoneAllowance,
        sc.otherAllowances,
        sc.allowancesRemarks,
        sc.grossSalary,
        sc.epfEmployee,
        sc.epfEmployer,
        sc.socsoEmployee,
        sc.socsoEmployer,
        sc.eisEmployee,
        sc.eisEmployer,
        sc.incomeTax,
        sc.loanDeduction,
        sc.otherDeductions,
        sc.deductionsRemarks,
        sc.netSalary,
        sc.isActive,

        -- Employee details
        e.fullName as employeeName,
        e.employeeNumber,
        e.jobTitle,
        e.jobGrade,
        u.email as employeeEmail,
        d.name as departmentName

      FROM salary_components sc
      INNER JOIN employees e ON sc.employeeId = e.id
      INNER JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE ${whereClause}
      ORDER BY sc.effectiveDate DESC`,
      params
    )

    // Get summary statistics
    const summary = await query(
      `SELECT
        COUNT(DISTINCT sc.employeeId) as totalEmployees,
        AVG(sc.basicSalary) as avgBasicSalary,
        AVG(sc.grossSalary) as avgGrossSalary,
        AVG(sc.netSalary) as avgNetSalary,
        SUM(sc.grossSalary) as totalGrossSalary,
        SUM(sc.netSalary) as totalNetSalary,
        SUM(sc.epfEmployer) as totalEPFEmployer,
        SUM(sc.socsoEmployer) as totalSOCSOEmployer
      FROM salary_components sc
      WHERE ${whereClause} AND sc.isActive = TRUE`,
      params
    )

    // Convert numeric fields to numbers (MySQL returns them as strings)
    const transformedSalaries = salaries.map((s: any) => ({
      ...s,
      basicSalary: parseFloat(s.basicSalary) || 0,
      housingAllowance: parseFloat(s.housingAllowance) || 0,
      transportAllowance: parseFloat(s.transportAllowance) || 0,
      mealAllowance: parseFloat(s.mealAllowance) || 0,
      phoneAllowance: parseFloat(s.phoneAllowance) || 0,
      otherAllowances: parseFloat(s.otherAllowances) || 0,
      grossSalary: parseFloat(s.grossSalary) || 0,
      epfEmployee: parseFloat(s.epfEmployee) || 0,
      epfEmployer: parseFloat(s.epfEmployer) || 0,
      socsoEmployee: parseFloat(s.socsoEmployee) || 0,
      socsoEmployer: parseFloat(s.socsoEmployer) || 0,
      eisEmployee: parseFloat(s.eisEmployee) || 0,
      eisEmployer: parseFloat(s.eisEmployer) || 0,
      incomeTax: parseFloat(s.incomeTax) || 0,
      loanDeduction: parseFloat(s.loanDeduction) || 0,
      otherDeductions: parseFloat(s.otherDeductions) || 0,
      netSalary: parseFloat(s.netSalary) || 0,
    }))

    const transformedSummary = summary[0] ? {
      totalEmployees: parseInt(summary[0].totalEmployees) || 0,
      avgBasicSalary: parseFloat(summary[0].avgBasicSalary) || 0,
      avgGrossSalary: parseFloat(summary[0].avgGrossSalary) || 0,
      avgNetSalary: parseFloat(summary[0].avgNetSalary) || 0,
      totalGrossSalary: parseFloat(summary[0].totalGrossSalary) || 0,
      totalNetSalary: parseFloat(summary[0].totalNetSalary) || 0,
      totalEPFEmployer: parseFloat(summary[0].totalEPFEmployer) || 0,
      totalSOCSOEmployer: parseFloat(summary[0].totalSOCSOEmployer) || 0,
    } : {}

    return NextResponse.json({
      success: true,
      data: {
        salaries: transformedSalaries,
        summary: transformedSummary
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/payroll error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch payroll data" },
      { status: 500 }
    )
  }
}
