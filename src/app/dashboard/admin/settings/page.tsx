'use client';

import { Settings } from 'lucide-react';
import { ComingSoon } from '@/components/common/ComingSoon';

export default function SystemSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          System Settings
        </h1>
        <p className="mt-2 text-text-secondary">
          Configure system-wide settings and preferences
        </p>
      </div>

      <ComingSoon
        title="System Settings"
        description="We're building a comprehensive settings panel to configure your system preferences, security options, and default behaviors."
        icon={<Settings className="h-16 w-16 text-primary/60" />}
        features={[
          'General system preferences',
          'Security and authentication settings',
          'Email and notification templates',
          'Default values and automations',
          'Integration configurations',
          'Backup and restore options',
        ]}
      />
    </div>
  );
}
