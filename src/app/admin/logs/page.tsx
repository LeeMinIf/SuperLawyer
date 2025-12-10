'use client';

import { FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function ActivityLogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Activity Logs</h1>
        <p className="mt-2 text-muted-foreground">
          Track user actions and system events
        </p>
      </div>

      <Card>
        <CardContent className="flex h-96 items-center justify-center">
          <div className="text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">Coming Soon</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Activity logging features will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
