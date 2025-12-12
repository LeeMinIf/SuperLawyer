import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ThemeToggle } from '@/components/theme-toggle'
import { FileSearch, LogIn, Shield, Clock, Users, TrendingUp } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background" suppressHydrationWarning>
      {/* Header */}
      <header className="bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">AH</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">RBX Super Lawyer</h1>
                <p className="text-sm text-muted-foreground">Multi-Tenant Law Firm SaaS</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-3">
              <ThemeToggle />
              <div suppressHydrationWarning>
                <Link href="/login">
                  <Button
                    variant="outline"
                    className="flex items-center space-x-2 transition-all duration-200 hover:scale-105 hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-lg"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Staff Login</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Welcome to Super Lawyer System
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Complete law firm management solution for case tracking, client management, and financial oversight
          </p>
        </div>

        {/* Main Action Cards */}
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-16">
          {/* Track Your File Card */}
          <div suppressHydrationWarning>
            <Link href="/track">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-500">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileSearch className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">Track Your File</CardTitle>
                  <CardDescription className="text-base">
                    Check your case progress in real-time
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Enter your reference number to view detailed progress, timeline, and payment status of your case
                  </p>
                  <Button className="w-full" size="lg">
                    <FileSearch className="mr-2 h-5 w-5" />
                    Track Now
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Staff Login Card */}
          <div suppressHydrationWarning>
            <Link href="/login">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-green-500">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">Staff Dashboard</CardTitle>
                  <CardDescription className="text-base">
                    Access the internal management system
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Login to manage files, clients, financials, and track case progress across all departments
                  </p>
                  <Button className="w-full bg-green-600 hover:bg-green-700" size="lg">
                    <LogIn className="mr-2 h-5 w-5" />
                    Staff Login
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-6xl mx-auto">
          <h3 className="text-2xl font-bold text-center text-foreground mb-8">
            System Features
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <Clock className="h-10 w-10 text-blue-500 mb-2" />
                <CardTitle>Real-Time Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Monitor case progress through every stage with detailed timeline and status updates
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-10 w-10 text-green-500 mb-2" />
                <CardTitle>Client Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Centralized client database with complete case history and documentation
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-purple-500 mb-2" />
                <CardTitle>Financial Oversight</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Track quotations, payments, and outstanding balances with comprehensive reports
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-muted-foreground">
            <p className="mb-2">
              Developed by <span className="font-semibold text-foreground">RUBIX TECHNOLOGY (M) SDN. BHD.</span>
            </p>
            <p className="text-sm">
              © {new Date().getFullYear()} RBX Super Lawyer System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
