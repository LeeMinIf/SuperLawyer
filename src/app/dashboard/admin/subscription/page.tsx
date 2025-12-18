'use client';

import { Shield } from 'lucide-react';
import { ComingSoon } from '@/components/common/ComingSoon';

export default function SubscriptionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Subscription Management
        </h1>
        <p className="mt-2 text-text-secondary">
          Manage your subscription modules and limits
        </p>
      </div>

      <ComingSoon
        title="Subscription Management"
        description="We're building a flexible subscription system to manage module access, user limits, and billing for your organization."
        icon={<Shield className="h-16 w-16 text-primary/60" />}
        features={[
          'Module activation and deactivation',
          'User and file limit management',
          'Billing and payment history',
          'Upgrade and downgrade plans',
          'Usage statistics and quotas',
          'Automatic renewal settings',
        ]}
      />
    </div>
  );
}
