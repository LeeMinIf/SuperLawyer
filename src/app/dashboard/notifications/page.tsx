"use client"

import { Bell, Construction } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function NotificationsPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Bell className="h-8 w-8" />
          Notifications
        </h1>
        <p className="text-gray-500 mt-2">Stay updated with your latest notifications</p>
      </div>

      {/* Coming Soon Card */}
      <Card className="border-2 border-dashed">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Construction className="h-20 w-20 text-yellow-500" />
              <Bell className="h-8 w-8 text-blue-500 absolute -top-2 -right-2" />
            </div>
          </div>
          <CardTitle className="text-2xl">Coming Soon!</CardTitle>
          <CardDescription className="text-base">
            The notification center is currently under development
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            We're working hard to bring you a comprehensive notification system that will keep you informed about:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-left">
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">📁 File Updates</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Get notified when files are assigned to you or status changes
              </p>
            </div>

            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">💰 Payment Alerts</h3>
              <p className="text-sm text-green-700 dark:text-green-300">
                Receive updates on payment status and financial transactions
              </p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">📅 Stage Reminders</h3>
              <p className="text-sm text-purple-700 dark:text-purple-300">
                Never miss important deadlines and stage completions
              </p>
            </div>

            <div className="bg-orange-50 dark:bg-orange-950 p-4 rounded-lg">
              <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">👥 Team Updates</h3>
              <p className="text-sm text-orange-700 dark:text-orange-300">
                Stay informed about team activities and assignments
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t">
            <p className="text-sm text-gray-500">
              Thank you for your patience. This feature will be available soon!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
