'use client';

import { Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SubscriptionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Subscription Management</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your subscription modules and limits
        </p>
      </div>

      <Card>
        <CardContent className="flex h-96 items-center justify-center">
          <div className="text-center">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">Coming Soon</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Subscription management features will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
