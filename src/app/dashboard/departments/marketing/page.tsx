'use client';

import { Megaphone } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function MarketingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Marketing Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Client acquisition, lead generation, and introducer tracking
        </p>
      </div>

      <Card>
        <CardContent className="flex h-96 items-center justify-center">
          <div className="text-center">
            <Megaphone className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">Coming Soon</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Marketing dashboard will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
