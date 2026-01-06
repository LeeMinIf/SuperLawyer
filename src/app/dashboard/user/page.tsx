"use client";

import { FileText, CheckSquare, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { AnimatedNumber } from "@/components/ui/animated-number";

export default function UserDashboard() {
  // Mock data - will be replaced with real data later
  const stats = {
    myFiles: 15,
    completedTasks: 8,
    pendingTasks: 7,
    thisWeekCompleted: 3,
  };

  const myRecentFiles = [
    { id: 1, refNumber: "SPA-2024-001", client: "Ahmad bin Ali", status: "In Progress", type: "SPA" },
    { id: 2, refNumber: "LOAN-2024-005", client: "Siti Nurhaliza", status: "Pending", type: "LOAN" },
    { id: 3, refNumber: "POT-2024-012", client: "Lee Chong Wei", status: "Completed", type: "POT" },
  ];

  const myTasks = [
    { id: 1, title: "Prepare SPA documents for Ahmad bin Ali", dueDate: "Today", priority: "High" },
    { id: 2, title: "Follow up with bank for LOAN-2024-005", dueDate: "Tomorrow", priority: "Medium" },
    { id: 3, title: "Update file status for POT-2024-012", dueDate: "This Week", priority: "Low" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome back! Here's your workload overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Files</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={stats.myFiles} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Assigned to me
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckSquare className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={stats.completedTasks} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Tasks completed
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
              <AnimatedNumber value={stats.pendingTasks} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Tasks pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedNumber value={stats.thisWeekCompleted} duration={2000} />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Completed this week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/user/my-files">
              <FileText className="mb-2 h-6 w-6" />
              <div className="text-left">
                <div className="font-semibold">My Files</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  View files assigned to me
                </div>
              </div>
            </Link>
          </Button>

          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/user/tasks">
              <CheckSquare className="mb-2 h-6 w-6" />
              <div className="text-left">
                <div className="font-semibold">My Tasks</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  View and manage tasks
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* My Recent Files */}
        <Card>
          <CardHeader>
            <CardTitle>My Recent Files</CardTitle>
            <CardDescription>Files you're currently working on</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myRecentFiles.map((file) => (
                <div key={file.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{file.refNumber}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{file.client}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{file.type}</Badge>
                    <Badge
                      variant={
                        file.status === "Completed"
                          ? "default"
                          : file.status === "In Progress"
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {file.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            <Button asChild variant="link" className="mt-4 w-full">
              <Link href="/dashboard/user/my-files">View all my files →</Link>
            </Button>
          </CardContent>
        </Card>

        {/* My Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>My Tasks</CardTitle>
            <CardDescription>Upcoming tasks and deadlines</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3 border-b pb-3 last:border-0">
                  <div className="mt-1 h-4 w-4 rounded-full border-2 border-gray-300" />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{task.title}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600 dark:text-gray-400">{task.dueDate}</span>
                      <Badge
                        variant={
                          task.priority === "High"
                            ? "destructive"
                            : task.priority === "Medium"
                            ? "secondary"
                            : "outline"
                        }
                        className="text-xs"
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button asChild variant="link" className="mt-4 w-full">
              <Link href="/dashboard/user/tasks">View all tasks →</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
