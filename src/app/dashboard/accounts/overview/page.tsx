import { auth } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { query, queryOne } from "@/lib/db"
import { formatCurrency } from "@/lib/utils"
import {
  DollarSign,
  CreditCard,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Receipt,
  Wallet,
  Building2
} from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { AnimatedNumber, AnimatedCurrency, AnimatedPercentage } from "@/components/ui/animated-number"

export default async function AccountsOverviewPage() {
  const session = await auth()

  if (!session?.user?.companyId) {
    return <div>Error: No company associated with user</div>
  }

  const companyId = Number(session.user.companyId)
  const userRole = session.user.role
  const userDepartment = session.user.department

  // Get current month/year for queries
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const firstDayOfMonth = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`
  const lastDayOfMonth = new Date(currentYear, currentMonth, 0).toISOString().split('T')[0]

  // Fetch dashboard statistics
  const [
    totalRevenueResult,
    monthlyRevenueResult,
    outstandingResult,
    pendingRequestsResult,
    pendingQuotationsResult,
    pendingInvoicesResult,
    collectedThisMonthResult,
    recentPayments,
    paymentsByStatus
  ] = await Promise.all([
    // Total revenue (all time)
    queryOne<{ total: number | null }>(`
      SELECT SUM(financials.paidToDate) as total
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
    `, [companyId]),

    // Monthly revenue
    queryOne<{ total: number | null }>(`
      SELECT SUM(financials.paidToDate) as total
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
        AND files.createdAt >= ?
        AND files.createdAt <= ?
    `, [companyId, firstDayOfMonth, lastDayOfMonth]),

    // Outstanding payments
    queryOne<{ total: number | null }>(`
      SELECT SUM(financials.balanceUnpaid) as total
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
    `, [companyId]),

    // Pending payment requests count (placeholder - will need payment_requests table)
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
        AND files.fileStatus = 'Active'
    `, [companyId]),

    // Pending quotations (files without quotation)
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
        AND (financials.totalQuotation IS NULL OR financials.totalQuotation = 0)
    `, [companyId]),

    // Pending invoices (has quotation but balance > 0)
    queryOne<{ count: number }>(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
        AND financials.totalQuotation > 0
        AND financials.balanceUnpaid > 0
    `, [companyId]),

    // Collected this month
    queryOne<{ total: number | null }>(`
      SELECT SUM(financials.paidToDate) as total
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
        AND files.updatedAt >= ?
    `, [companyId, firstDayOfMonth]),

    // Recent payment activities (latest 5 files with payments)
    query<any>(`
      SELECT
        files.id,
        files.refNumber,
        files.fileType,
        clients.name as clientName,
        financials.paidToDate,
        financials.balanceUnpaid,
        financials.totalQuotation,
        files.updatedAt
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
        AND financials.paidToDate > 0
      ORDER BY files.updatedAt DESC
      LIMIT 5
    `, [companyId]),

    // Payment status distribution
    query<any>(`
      SELECT
        financials.statusPayment,
        COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials ON financials.fileId = files.id
      WHERE clients.companyId = ?
        AND files.deletedAt IS NULL
        AND clients.deletedAt IS NULL
      GROUP BY financials.statusPayment
      ORDER BY count DESC
    `, [companyId])
  ])

  // Extract values with defaults
  const totalRevenue = Number(totalRevenueResult?.total) || 0
  const monthlyRevenue = Number(monthlyRevenueResult?.total) || 0
  const outstanding = Number(outstandingResult?.total) || 0
  const pendingRequests = Number(pendingRequestsResult?.count) || 0
  const pendingQuotations = Number(pendingQuotationsResult?.count) || 0
  const pendingInvoices = Number(pendingInvoicesResult?.count) || 0
  const collectedThisMonth = Number(collectedThisMonthResult?.total) || 0

  // Calculate collection rate
  const totalBilled = totalRevenue + outstanding
  const collectionRate = totalBilled > 0 ? (totalRevenue / totalBilled) * 100 : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accounts Dashboard</h1>
          <p className="text-muted-foreground">
            {userRole === 'Manager' ? 'Department financial overview and management' : 'Financial processing and tracking'}
          </p>
        </div>
      </div>

      {/* Main Financial Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-2 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={totalRevenue} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time collected</p>
          </CardContent>
        </Card>

        <Card className="border-2 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={collectedThisMonth} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Collected in {now.toLocaleString('default', { month: 'long' })}</p>
          </CardContent>
        </Card>

        <Card className="border-2 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedCurrency value={outstanding} duration={2000} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Pending collection</p>
          </CardContent>
        </Card>

        <Card className="border-2 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Collection Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              <AnimatedPercentage value={collectionRate} duration={2000} decimals={1} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Payment success rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Action Items */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/dashboard/accounts/payment-requests">
          <Card className="border-2 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Payment Requests</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                <AnimatedNumber value={pendingRequests} duration={1500} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Pending from PIC</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/accounts/quotations">
          <Card className="border-2 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Quotations</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                <AnimatedNumber value={pendingQuotations} duration={1500} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Files need quotation</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/accounts/invoices">
          <Card className="border-2 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Invoices</CardTitle>
              <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                <AnimatedNumber value={pendingInvoices} duration={1500} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting payment</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Quick Access & Recent Payments */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Quick Access */}
        <Card className="border-2 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Quick Access</CardTitle>
            <CardDescription>Frequently used actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/dashboard/accounts/trust-account"
                className="flex items-center space-x-3 p-3 rounded-md border-2 hover:bg-accent hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <Wallet className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                <span className="text-sm font-medium">Trust Account</span>
              </Link>
              <Link
                href="/dashboard/accounts/office-account"
                className="flex items-center space-x-3 p-3 rounded-md border-2 hover:bg-accent hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <Building2 className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                <span className="text-sm font-medium">Office Account</span>
              </Link>
              <Link
                href="/dashboard/accounts/client-ledger"
                className="flex items-center space-x-3 p-3 rounded-md border-2 hover:bg-accent hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <FileText className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                <span className="text-sm font-medium">Client Ledger</span>
              </Link>
              <Link
                href="/dashboard/accounts/cashflow"
                className="flex items-center space-x-3 p-3 rounded-md border-2 hover:bg-accent hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <TrendingUp className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                <span className="text-sm font-medium">Cashflow Report</span>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card className="border-2 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Recent Payments</CardTitle>
            <CardDescription>Latest payment activities</CardDescription>
          </CardHeader>
          <CardContent>
            {recentPayments.length > 0 ? (
              <div className="space-y-2">
                {recentPayments.map((payment: any) => (
                  <Link
                    key={payment.id}
                    href={`/dashboard/files/${payment.id}`}
                    className="flex items-center justify-between p-3 rounded-md border hover:bg-accent hover:shadow-sm transition-all duration-200"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{payment.refNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{payment.clientName}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm font-semibold text-foreground">
                        {formatCurrency(payment.paidToDate || 0)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {payment.balanceUnpaid > 0 ? `Bal: ${formatCurrency(payment.balanceUnpaid)}` : 'Paid'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No recent payments</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment Status Distribution */}
      <Card className="border-2 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Payment Status Distribution</CardTitle>
          <CardDescription>Overview of payment statuses across all files</CardDescription>
        </CardHeader>
        <CardContent>
          {paymentsByStatus.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {paymentsByStatus.map((status: any) => (
                <div
                  key={status.statusPayment || 'Unknown'}
                  className="p-4 rounded-md border-2 bg-card text-center hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
                >
                  <p className="text-2xl font-bold text-foreground">{status.count}</p>
                  <p className="text-sm text-muted-foreground">{status.statusPayment || 'No Status'}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No payment data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
