/**
 * Partner Board Reports Page
 * Executive summaries and downloadable reports for Managing Partners
 *
 * Features:
 * - Board-ready executive summaries
 * - Downloadable PDF/Excel reports
 * - Historical performance data
 * - KPI trend analysis
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { BoardReports } from "@/components/dashboard/BoardReports"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function PartnerReportsPage() {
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

      {/* Board Reports Component */}
      <BoardReports />
    </div>
  )
}
