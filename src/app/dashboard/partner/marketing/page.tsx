/**
 * Partner Marketing & Growth Page
 * Marketing metrics and growth analysis for Managing Partners
 *
 * Features:
 * - Lead source tracking
 * - Introducer performance
 * - File source analysis
 * - Conversion rates
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { MarketingGrowthSummary } from "@/components/dashboard/MarketingGrowthSummary"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function PartnerMarketingPage() {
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
          <h1 className="text-3xl font-bold text-foreground">Marketing & Growth Summary</h1>
          <p className="text-muted-foreground">
            Track lead sources, introducers, and conversion performance
          </p>
        </div>
      </div>

      {/* Marketing Growth Summary Component */}
      <MarketingGrowthSummary />
    </div>
  )
}
