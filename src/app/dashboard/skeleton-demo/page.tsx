"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DashboardStatsSkeleton,
  TableRowSkeleton,
  ListCardSkeleton,
  FormSkeleton,
  DetailPageSkeleton,
  DashboardChartSkeleton,
  PageLoadingSkeleton
} from "@/components/common/LoadingSkeletons"

export default function SkeletonDemoPage() {
  const [activeDemo, setActiveDemo] = useState<string>("stats")

  const demos = [
    { id: "stats", label: "Dashboard Stats", component: <DashboardStatsSkeleton /> },
    { id: "table", label: "Table Rows", component: <div className="border rounded-lg overflow-hidden"><table className="w-full"><tbody><TableRowSkeleton rows={5} /></tbody></table></div> },
    { id: "list", label: "List Cards", component: <ListCardSkeleton items={5} /> },
    { id: "form", label: "Form", component: <FormSkeleton /> },
    { id: "detail", label: "Detail Page", component: <DetailPageSkeleton /> },
    { id: "chart", label: "Dashboard Chart", component: <DashboardChartSkeleton /> },
    { id: "fullpage", label: "Full Page Loading", component: <PageLoadingSkeleton /> },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold">Skeleton Animation Demo</h1>
        <p className="text-gray-500">Preview all loading skeleton components</p>
      </div>

      {/* Demo Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select Skeleton Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {demos.map((demo) => (
              <Button
                key={demo.id}
                variant={activeDemo === demo.id ? "default" : "outline"}
                onClick={() => setActiveDemo(demo.id)}
              >
                {demo.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Demo Display */}
      <Card>
        <CardHeader>
          <CardTitle>{demos.find(d => d.id === activeDemo)?.label} Skeleton</CardTitle>
        </CardHeader>
        <CardContent>
          {demos.find(d => d.id === activeDemo)?.component}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Example</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
            <code>{getCodeExample(activeDemo)}</code>
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}

function getCodeExample(demoId: string): string {
  const examples: Record<string, string> = {
    stats: `// In your page or component
import { DashboardStatsSkeleton } from "@/components/common/LoadingSkeletons"

// Show while loading
<DashboardStatsSkeleton />`,

    table: `// In your table component
import { TableRowSkeleton } from "@/components/common/LoadingSkeletons"

<table>
  <tbody>
    <TableRowSkeleton rows={10} />
  </tbody>
</table>`,

    list: `// In your list component
import { ListCardSkeleton } from "@/components/common/LoadingSkeletons"

<ListCardSkeleton items={5} />`,

    form: `// In your form component
import { FormSkeleton } from "@/components/common/LoadingSkeletons"

<FormSkeleton />`,

    detail: `// In your detail page
import { DetailPageSkeleton } from "@/components/common/LoadingSkeletons"

<DetailPageSkeleton />`,

    chart: `// In your dashboard
import { DashboardChartSkeleton } from "@/components/common/LoadingSkeletons"

<DashboardChartSkeleton />`,

    fullpage: `// In your loading.tsx file
import { PageLoadingSkeleton } from "@/components/common/LoadingSkeletons"

export default function Loading() {
  return <PageLoadingSkeleton />
}`
  }

  return examples[demoId] || "// Select a demo to see code example"
}
