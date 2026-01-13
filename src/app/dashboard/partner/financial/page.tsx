/**
 * Partner Financial Analysis Page
 * Detailed financial metrics and trends for Managing Partners
 *
 * Features:
 * - Revenue trends (monthly breakdown)
 * - Payment status analysis
 * - Cash flow aging
 * - Collection efficiency metrics
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { FinancialControlPanel } from "@/components/dashboard/FinancialControlPanel"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function PartnerFinancialPage() {
  const session = await auth()

  // Authorization check - Partner role only
  if (session?.user?.role !== 'Partner') {
    redirect('/dashboard')
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      {/* Page Header with Back Button */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/partner"
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="text-sm">Back to Dashboard</span>
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Financial Analysis</h1>
          <p className="text-muted-foreground">
            Comprehensive financial metrics and revenue analysis
          </p>
        </div>
      </div>

      {/* Financial Control Panel Component */}
      <FinancialControlPanel />
    </div>
  )
}
