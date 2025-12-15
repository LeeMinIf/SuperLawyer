'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import FrontDeskStatsCard from './FrontDeskStatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FolderOpen, Calendar, Clock, CheckCircle2, Upload, Download, Plus } from 'lucide-react';
import Link from 'next/link';

interface Stats {
  totalFiles: number;
  todayFiles: number;
  pendingReviews: number;
  completedThisWeek: number;
  exportedToday: number;
  importedThisWeek: number;
}

interface RecentFile {
  id: number;
  refNumber: string;
  client: {
    name: string;
  };
  fileType: string;
  fileStatus: string;
}

export default function FrontDeskDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentFiles, setRecentFiles] = useState<RecentFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      // Fetch stats
      const statsResponse = await fetch('/api/front-desk/stats');
      const statsData = await statsResponse.json();

      if (statsData.success) {
        setStats(statsData.data);
      }

      // Fetch recent files
      const filesResponse = await fetch('/api/files?limit=10');
      const filesData = await filesResponse.json();

      if (filesData.success) {
        setRecentFiles(filesData.data.files || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2"></div>
          <div className="h-4 bg-muted rounded w-96"></div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-32 bg-muted rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Front Desk Dashboard</h1>
          <p className="text-muted-foreground">Manage file intake and data entry</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FrontDeskStatsCard
          title="Total Files"
          value={stats?.totalFiles || 0}
          description="All files in system"
          icon={FolderOpen}
          iconColor="text-blue-500"
        />
        <FrontDeskStatsCard
          title="Today's Entries"
          value={stats?.todayFiles || 0}
          description="Files created today"
          icon={Calendar}
          iconColor="text-green-500"
        />
        <FrontDeskStatsCard
          title="Pending Reviews"
          value={stats?.pendingReviews || 0}
          description="Awaiting review"
          icon={Clock}
          iconColor="text-orange-500"
        />
        <FrontDeskStatsCard
          title="Completed This Week"
          value={stats?.completedThisWeek || 0}
          description="Files completed"
          icon={CheckCircle2}
          iconColor="text-emerald-500"
        />
        <FrontDeskStatsCard
          title="Exported Today"
          value={stats?.exportedToday || 0}
          description="CSV exports"
          icon={Download}
          iconColor="text-purple-500"
        />
        <FrontDeskStatsCard
          title="Imported This Week"
          value={stats?.importedThisWeek || 0}
          description="CSV imports"
          icon={Upload}
          iconColor="text-cyan-500"
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks for Front Desk</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/dashboard/front-desk-intake">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              New File Intake
            </Button>
          </Link>
          <Link href="/dashboard/front-desk/import">
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
          </Link>
          <Link href="/dashboard/front-desk/export">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </Link>
          <Link href="/dashboard/files">
            <Button variant="outline">
              <FolderOpen className="w-4 h-4 mr-2" />
              View All Files
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Recent Files */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Files</CardTitle>
          <CardDescription>Last 10 files in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {recentFiles.length > 0 ? (
            <div className="space-y-3">
              {recentFiles.map((file) => (
                <Link
                  key={file.id}
                  href={`/dashboard/files/${file.id}`}
                  className="block p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {file.refNumber}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {file.client.name}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs bg-muted px-2 py-1 rounded text-foreground">
                        {file.fileType}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        file.fileStatus === 'Active' ? 'bg-green-100 text-green-800' :
                        file.fileStatus === 'Completed' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {file.fileStatus}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No files available</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
