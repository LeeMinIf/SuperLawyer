/**
 * CSV Export Page
 * Front Desk CSV export interface
 */

import CSVExporter from '@/components/front-desk/CSVExporter';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { canExportCSV } from '@/lib/front-desk-rbac';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function ExportPage() {
  const session = await auth();

  // Check permission
  if (!canExportCSV(session)) {
    redirect('/dashboard/unauthorized');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/front-desk">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Export Files to CSV</h1>
          <p className="text-muted-foreground">
            Select fields and export files to CSV format
          </p>
        </div>
      </div>

      <CSVExporter />
    </div>
  );
}
