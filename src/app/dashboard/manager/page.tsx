"use client";

import { Users, FileText, TrendingUp, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AnimatedNumber } from "@/components/ui/animated-number";

export default function ManagerDashboard() {
  // Mock data - will be replaced with real data later
  const stats = {
    teamMembers: 8,
    activeFiles: 24,
    completedThisMonth: 12,
    pendingApprovals: 5,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manager Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your team and monitor performance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={stats.teamMembers} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Active team members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Files</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={stats.activeFiles} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Files in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={stats.completedThisMonth} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={stats.pendingApprovals} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Awaiting approval
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common manager tasks</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/manager/team">
              <Users className="mb-2 h-6 w-6" />
              <div className="text-left">
                <div className="font-semibold">Manage Team</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  View and manage team members
                </div>
              </div>
            </Link>
          </Button>

          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/manager/reports">
              <FileText className="mb-2 h-6 w-6" />
              <div className="text-left">
                <div className="font-semibold">View Reports</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Team performance reports
                </div>
              </div>
            </Link>
          </Button>

          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/files">
              <FileText className="mb-2 h-6 w-6" />
              <div className="text-left">
                <div className="font-semibold">All Files</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Browse all case files
                </div>
              </div>
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Team Activity</CardTitle>
          <CardDescription>Latest updates from your team</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <div className="flex-1">
                <p className="text-sm font-medium">John Doe completed File #SPA-2024-001</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-2 w-2 rounded-full bg-blue-500" />
              <div className="flex-1">
                <p className="text-sm font-medium">Jane Smith updated File #LOAN-2024-005</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">4 hours ago</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-2 w-2 rounded-full bg-orange-500" />
              <div className="flex-1">
                <p className="text-sm font-medium">Mike Johnson requested approval for File #POT-2024-012</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">1 day ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
