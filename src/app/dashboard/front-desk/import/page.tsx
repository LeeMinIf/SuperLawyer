/**
 * CSV Import Page
 * Front Desk CSV import interface
 */

import CSVImporter from '@/components/front-desk/CSVImporter';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { canImportCSV } from '@/lib/front-desk-rbac';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function ImportPage() {
  const session = await auth();

  // Check permission
  if (!canImportCSV(session)) {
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
          <h1 className="text-3xl font-bold">Import Files from CSV</h1>
          <p className="text-muted-foreground">
            Upload and validate CSV files for bulk import
          </p>
        </div>
      </div>

      <CSVImporter />
    </div>
  );
}
