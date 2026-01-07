import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
// NextAuth v5 - using auth() instead
import { query } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const reportType = searchParams.get("type") || "all"

    let reportData: any = {}

    // ========================================
    // 1. HEADCOUNT REPORT
    // ========================================
    if (reportType === "all" || reportType === "headcount") {
      // By Department
      const headcountByDept = await query(`
        SELECT
          d.id,
          d.name as departmentName,
          d.color,
          COUNT(e.id) as employeeCount,
          SUM(CASE WHEN e.employmentStatus = 'Permanent' THEN 1 ELSE 0 END) as permanentCount,
          SUM(CASE WHEN e.employmentStatus = 'Probation' THEN 1 ELSE 0 END) as probationCount,
          SUM(CASE WHEN e.employmentStatus = 'Contract' THEN 1 ELSE 0 END) as contractCount
        FROM departments d
        LEFT JOIN users u ON d.id = u.departmentId
        LEFT JOIN employees e ON u.id = e.userId
        WHERE d.companyId = ?
        GROUP BY d.id, d.name, d.color
        ORDER BY employeeCount DESC
      `, [companyId])

      // By Employment Status
      const headcountByStatus = await query(`
        SELECT
          employmentStatus,
          COUNT(*) as count,
          ROUND(AVG(basicSalary), 2) as avgSalary
        FROM employees
        WHERE companyId = ?
        GROUP BY employmentStatus
        ORDER BY count DESC
      `, [companyId])

      // By Job Grade
      const headcountByGrade = await query(`
        SELECT
          jobGrade,
          COUNT(*) as count,
          ROUND(AVG(basicSalary), 2) as avgSalary
        FROM employees
        WHERE companyId = ? AND jobGrade IS NOT NULL
        GROUP BY jobGrade
        ORDER BY count DESC
      `, [companyId])

      // By Gender
      const headcountByGender = await query(`
        SELECT
          gender,
          COUNT(*) as count
        FROM employees
        WHERE companyId = ? AND gender IS NOT NULL
        GROUP BY gender
      `, [companyId])

      reportData.headcount = {
        byDepartment: headcountByDept,
        byStatus: headcountByStatus,
        byGrade: headcountByGrade,
        byGender: headcountByGender
      }
    }

    // ========================================
    // 2. TURNOVER ANALYSIS
    // ========================================
    if (reportType === "all" || reportType === "turnover") {
      const currentYear = new Date().getFullYear()

      // Resignations by month
      const resignationsByMonth = await query(`
        SELECT
          MONTH(updatedAt) as month,
          COUNT(*) as count
        FROM employees
        WHERE companyId = ?
          AND employmentStatus = 'Resigned'
          AND YEAR(updatedAt) = ?
        GROUP BY MONTH(updatedAt)
        ORDER BY month
      `, [companyId, currentYear])

      // Total active vs resigned
      const turnoverSummary = await query(`
        SELECT
          SUM(CASE WHEN employmentStatus IN ('Permanent', 'Probation', 'Contract') THEN 1 ELSE 0 END) as activeCount,
          SUM(CASE WHEN employmentStatus = 'Resigned' THEN 1 ELSE 0 END) as resignedCount,
          SUM(CASE WHEN employmentStatus = 'Terminated' THEN 1 ELSE 0 END) as terminatedCount,
          COUNT(*) as totalCount
        FROM employees
        WHERE companyId = ?
      `, [companyId])

      // Average tenure
      const avgTenure = await query(`
        SELECT
          ROUND(AVG(DATEDIFF(
            CASE
              WHEN employmentStatus IN ('Permanent', 'Probation', 'Contract') THEN CURDATE()
              ELSE updatedAt
            END,
            joinDate
          ) / 365), 2) as avgTenureYears
        FROM employees
        WHERE companyId = ?
      `, [companyId])

      reportData.turnover = {
        resignationsByMonth,
        summary: turnoverSummary[0] || {},
        avgTenureYears: avgTenure[0]?.avgTenureYears || 0
      }
    }

    // ========================================
    // 3. LEAVE UTILIZATION REPORT
    // ========================================
    if (reportType === "all" || reportType === "leave") {
      const currentYear = new Date().getFullYear()

      // Leave balances summary
      const leaveUtilization = await query(`
        SELECT
          lt.name as leaveTypeName,
          lt.color,
          SUM(lb.entitlement) as totalEntitlement,
          SUM(lb.used) as totalUsed,
          SUM(lb.balance) as totalBalance,
          ROUND((SUM(lb.used) / SUM(lb.entitlement) * 100), 2) as utilizationRate
        FROM leave_balances lb
        JOIN leave_types lt ON lb.leaveTypeId = lt.id
        WHERE lb.companyId = ? AND lb.year = ?
        GROUP BY lt.id, lt.name, lt.color
      `, [companyId, currentYear])

      // Leave applications by status
      const leaveApplications = await query(`
        SELECT
          status,
          COUNT(*) as count,
          SUM(totalDays) as totalDays
        FROM leave_applications
        WHERE companyId = ? AND YEAR(applicationDate) = ?
        GROUP BY status
      `, [companyId, currentYear])

      // Top leave takers
      const topLeaveTakers = await query(`
        SELECT
          e.fullName,
          e.employeeNumber,
          d.name as departmentName,
          SUM(la.totalDays) as totalLeaveDays
        FROM leave_applications la
        JOIN employees e ON la.employeeId = e.id
        LEFT JOIN users u ON e.userId = u.id
        LEFT JOIN departments d ON u.departmentId = d.id
        WHERE la.companyId = ?
          AND la.status = 'Approved'
          AND YEAR(la.applicationDate) = ?
        GROUP BY e.id, e.fullName, e.employeeNumber, d.name
        ORDER BY totalLeaveDays DESC
        LIMIT 10
      `, [companyId, currentYear])

      reportData.leave = {
        utilization: leaveUtilization,
        applications: leaveApplications,
        topTakers: topLeaveTakers
      }
    }

    // ========================================
    // 4. ATTENDANCE SUMMARY
    // ========================================
    if (reportType === "all" || reportType === "attendance") {
      const currentMonth = new Date().getMonth() + 1
      const currentYear = new Date().getFullYear()

      // Attendance summary for current month
      const attendanceSummary = await query(`
        SELECT
          SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as presentCount,
          SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absentCount,
          SUM(CASE WHEN status = 'Late' THEN 1 ELSE 0 END) as lateCount,
          SUM(CASE WHEN status = 'Half Day' THEN 1 ELSE 0 END) as halfDayCount,
          COUNT(*) as totalRecords
        FROM attendances
        WHERE companyId = ?
          AND MONTH(date) = ?
          AND YEAR(date) = ?
      `, [companyId, currentMonth, currentYear])

      // Punctuality report - employees with most late arrivals
      const lateArrivals = await query(`
        SELECT
          e.fullName,
          e.employeeNumber,
          d.name as departmentName,
          COUNT(*) as lateCount
        FROM attendances a
        JOIN employees e ON a.employeeId = e.id
        LEFT JOIN users u ON e.userId = u.id
        LEFT JOIN departments d ON u.departmentId = d.id
        WHERE a.companyId = ?
          AND a.status = 'Late'
          AND MONTH(a.date) = ?
          AND YEAR(a.date) = ?
        GROUP BY e.id, e.fullName, e.employeeNumber, d.name
        ORDER BY lateCount DESC
        LIMIT 10
      `, [companyId, currentMonth, currentYear])

      reportData.attendance = {
        summary: attendanceSummary[0] || {},
        lateArrivals
      }
    }

    // ========================================
    // 5. PERFORMANCE DISTRIBUTION
    // ========================================
    if (reportType === "all" || reportType === "performance") {
      // Performance review ratings distribution
      const performanceDistribution = await query(`
        SELECT
          overallRating,
          COUNT(*) as count
        FROM performance_reviews
        WHERE companyId = ?
          AND status = 'Completed'
        GROUP BY overallRating
        ORDER BY overallRating DESC
      `, [companyId])

      // Top performers
      const topPerformers = await query(`
        SELECT
          e.fullName,
          e.employeeNumber,
          d.name as departmentName,
          pr.overallRating,
          pr.reviewDate
        FROM performance_reviews pr
        JOIN employees e ON pr.employeeId = e.id
        LEFT JOIN users u ON e.userId = u.id
        LEFT JOIN departments d ON u.departmentId = d.id
        WHERE pr.companyId = ?
          AND pr.status = 'Completed'
          AND pr.overallRating >= 4
        ORDER BY pr.overallRating DESC, pr.reviewDate DESC
        LIMIT 10
      `, [companyId])

      reportData.performance = {
        distribution: performanceDistribution,
        topPerformers
      }
    }

    // ========================================
    // 6. TRAINING REPORTS
    // ========================================
    if (reportType === "all" || reportType === "training") {
      const currentYear = new Date().getFullYear()

      // Training programs summary
      const trainingSummary = await query(`
        SELECT
          COUNT(DISTINCT tp.id) as totalPrograms,
          COUNT(DISTINCT tpt.employeeId) as totalParticipants,
          SUM(tp.budget) as totalBudget,
          SUM(tp.actualCost) as totalSpent
        FROM training_programs tp
        LEFT JOIN training_participants tpt ON tp.id = tpt.trainingProgramId
        WHERE tp.companyId = ?
          AND YEAR(tp.startDate) = ?
      `, [companyId, currentYear])

      // Training by status
      const trainingByStatus = await query(`
        SELECT
          status,
          COUNT(*) as count
        FROM training_programs
        WHERE companyId = ?
          AND YEAR(startDate) = ?
        GROUP BY status
      `, [companyId, currentYear])

      // Most active trainees
      const activeTrainees = await query(`
        SELECT
          e.fullName,
          e.employeeNumber,
          d.name as departmentName,
          COUNT(tpt.id) as programsAttended
        FROM training_participants tpt
        JOIN employees e ON tpt.employeeId = e.id
        LEFT JOIN users u ON e.userId = u.id
        LEFT JOIN departments d ON u.departmentId = d.id
        JOIN training_programs tp ON tpt.trainingProgramId = tp.id
        WHERE tpt.companyId = ?
          AND YEAR(tp.startDate) = ?
        GROUP BY e.id, e.fullName, e.employeeNumber, d.name
        ORDER BY programsAttended DESC
        LIMIT 10
      `, [companyId, currentYear])

      reportData.training = {
        summary: trainingSummary[0] || {},
        byStatus: trainingByStatus,
        activeTrainees
      }
    }

    // ========================================
    // 7. PAYROLL COST ANALYSIS
    // ========================================
    if (reportType === "all" || reportType === "payroll") {
      // Total payroll by department
      const payrollByDept = await query(`
        SELECT
          d.id,
          d.name as departmentName,
          d.color,
          COUNT(e.id) as employeeCount,
          SUM(e.basicSalary) as totalSalary,
          ROUND(AVG(e.basicSalary), 2) as avgSalary,
          MIN(e.basicSalary) as minSalary,
          MAX(e.basicSalary) as maxSalary
        FROM departments d
        LEFT JOIN users u ON d.id = u.departmentId
        LEFT JOIN employees e ON u.id = e.userId
        WHERE d.companyId = ?
          AND e.employmentStatus IN ('Permanent', 'Probation', 'Contract')
          AND e.basicSalary IS NOT NULL
        GROUP BY d.id, d.name, d.color
        ORDER BY totalSalary DESC
      `, [companyId])

      // Salary distribution by range
      const salaryDistribution = await query(`
        SELECT
          CASE
            WHEN basicSalary < 2000 THEN 'Below RM2,000'
            WHEN basicSalary BETWEEN 2000 AND 3999 THEN 'RM2,000 - RM3,999'
            WHEN basicSalary BETWEEN 4000 AND 5999 THEN 'RM4,000 - RM5,999'
            WHEN basicSalary BETWEEN 6000 AND 7999 THEN 'RM6,000 - RM7,999'
            ELSE 'RM8,000 and above'
          END as salaryRange,
          COUNT(*) as count
        FROM employees
        WHERE companyId = ?
          AND employmentStatus IN ('Permanent', 'Probation', 'Contract')
          AND basicSalary IS NOT NULL
        GROUP BY salaryRange
        ORDER BY MIN(basicSalary)
      `, [companyId])

      // Total payroll summary
      const payrollSummary = await query(`
        SELECT
          COUNT(*) as totalEmployees,
          SUM(basicSalary) as totalMonthlySalary,
          ROUND(AVG(basicSalary), 2) as avgSalary,
          MIN(basicSalary) as minSalary,
          MAX(basicSalary) as maxSalary
        FROM employees
        WHERE companyId = ?
          AND employmentStatus IN ('Permanent', 'Probation', 'Contract')
          AND basicSalary IS NOT NULL
      `, [companyId])

      reportData.payroll = {
        byDepartment: payrollByDept,
        distribution: salaryDistribution,
        summary: payrollSummary[0] || {}
      }
    }

    return NextResponse.json({
      success: true,
      data: reportData
    })

  } catch (error: any) {
    console.error("Error generating HR reports:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate reports" },
      { status: 500 }
    )
  }
}
