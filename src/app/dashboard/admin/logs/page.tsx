'use client';

import { FileText } from 'lucide-react';
import { ComingSoon } from '@/components/common/ComingSoon';

export default function ActivityLogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Activity Logs
        </h1>
        <p className="mt-2 text-text-secondary">
          Track user actions and system events
        </p>
      </div>

      <ComingSoon
        title="Activity Logs"
        description="We're implementing a comprehensive audit trail system to track all user actions, system events, and data changes for compliance and security."
        icon={<FileText className="h-16 w-16 text-primary/60" />}
        features={[
          'Real-time user activity tracking',
          'File and data modification history',
          'Login and authentication logs',
          'System event monitoring',
          'Advanced search and filtering',
          'Export logs for compliance',
        ]}
      />
    </div>
  );
}
