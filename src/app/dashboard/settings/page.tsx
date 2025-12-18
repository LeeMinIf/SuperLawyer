'use client';

import { Settings } from 'lucide-react';
import { ComingSoon } from '@/components/common/ComingSoon';

export default function UserSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Settings
        </h1>
        <p className="mt-2 text-text-secondary">
          Manage your profile and preferences
        </p>
      </div>

      <ComingSoon
        title="User Settings"
        description="We're building a comprehensive settings page where you can customize your profile, notifications, and personal preferences."
        icon={<Settings className="h-16 w-16 text-primary/60" />}
        features={[
          'Profile information and avatar',
          'Email and notification preferences',
          'Password change and security',
          'Theme and display settings',
          'Language and timezone',
          'Activity history and sessions',
        ]}
      />
    </div>
  );
}
