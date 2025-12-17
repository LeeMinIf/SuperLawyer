'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LawFirmsTable } from '@/components/settings/LawFirmsTable';
import { BranchesTable } from '@/components/settings/BranchesTable';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-2 text-muted-foreground">
          Manage law firms, branches, and application preferences
        </p>
      </div>

      <Tabs defaultValue="law-firms" className="space-y-6">
        <TabsList>
          <TabsTrigger value="law-firms">Law Firms</TabsTrigger>
          <TabsTrigger value="branches">Branches</TabsTrigger>
        </TabsList>

        <TabsContent value="law-firms" className="space-y-4">
          <LawFirmsTable />
        </TabsContent>

        <TabsContent value="branches" className="space-y-4">
          <BranchesTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}
