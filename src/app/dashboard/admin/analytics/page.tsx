'use client';

import { BarChart3 } from 'lucide-react';
import { ComingSoon } from '@/components/common/ComingSoon';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Analytics & Reports
        </h1>
        <p className="mt-2 text-text-secondary">
          View system usage and performance metrics
        </p>
      </div>

      <ComingSoon
        title="Analytics Dashboard"
        description="We're developing a powerful analytics system to help you track performance, user activity, and business insights in real-time."
        icon={<BarChart3 className="h-16 w-16 text-primary/60" />}
        features={[
          'Real-time file processing metrics',
          'User activity and productivity tracking',
          'Department performance analytics',
          'Revenue and financial reports',
          'Custom report builder',
          'Data export and visualization',
        ]}
      />
    </div>
  );
}
