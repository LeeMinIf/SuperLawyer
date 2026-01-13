/**
 * Partner Risk & Compliance Page
 * Risk monitoring and compliance alerts for Managing Partners
 *
 * Features:
 * - Overdue files tracking
 * - High-value at-risk cases
 * - Aged receivables alerts
 * - Compliance monitoring
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { RiskComplianceMonitor } from "@/components/dashboard/RiskComplianceMonitor"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function PartnerRiskPage() {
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
          <h1 className="text-3xl font-bold text-foreground">Risk & Compliance Monitor</h1>
          <p className="text-muted-foreground">
            Track overdue files, high-value risks, and compliance alerts
          </p>
        </div>
      </div>

      {/* Risk Compliance Monitor Component */}
      <RiskComplianceMonitor />
    </div>
  )
}
