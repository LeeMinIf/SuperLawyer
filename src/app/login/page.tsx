"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"

const demoCredentials = [
  { role: 'SuperAdmin', email: 'superadmin@rubix.com', department: 'All Access', color: '#FF6B6B' },
  { role: 'Admin', email: 'admin@rubix.com', department: 'General', color: '#4ECDC4' },
  { role: 'Partner', email: 'partner@rubix.com', department: 'Managing Partner', color: '#9B59B6' },
  { role: 'Manager', email: 'manager.hr@rubix.com', department: 'HR', color: '#FF6B6B' },
  { role: 'Manager', email: 'manager.marketing@rubix.com', department: 'Marketing', color: '#4ECDC4' },
  { role: 'Manager', email: 'manager.accounts@rubix.com', department: 'Accounts', color: '#FFA07A' },
  { role: 'Manager', email: 'manager.convey@rubix.com', department: 'Conveyancing', color: '#95E1D3' },
  { role: 'Manager', email: 'manager.litigation@rubix.com', department: 'Litigation', color: '#F38181' },
  { role: 'PIC', email: 'pic.hr@rubix.com', department: 'HR', color: '#FF6B6B' },
  { role: 'PIC', email: 'pic.marketing@rubix.com', department: 'Marketing', color: '#4ECDC4' },
  { role: 'PIC', email: 'pic.accounts@rubix.com', department: 'Accounts', color: '#FFA07A' },
  { role: 'PIC', email: 'pic.convey@rubix.com', department: 'Conveyancing', color: '#95E1D3' },
  { role: 'PIC', email: 'pic.litigation@rubix.com', department: 'Litigation', color: '#F38181' },
  { role: 'User', email: 'user.frontdesk@rubix.com', department: 'Front Desk', color: '#B4E7CE' },
]

const DEMO_PASSWORD = 'SuperLawyer@2025!'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const isDevelopment = process.env.NODE_ENV === 'development'

  const handleQuickLogin = (emailToUse: string) => {
    setEmail(emailToUse)
    setPassword(DEMO_PASSWORD)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Invalid email or password")
      } else {
        // Use window.location for reliable redirect in production
        window.location.href = "/dashboard"
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background px-4 py-20">
      {/* Theme Toggle & Home Button - Top Right */}
      <div className="fixed top-4 right-4 z-50 flex items-center space-x-2">
        <div suppressHydrationWarning>
          <Link href="/">
            <Button
              variant="outline"
              size="icon"
              className="transition-all duration-200 hover:scale-110 hover:bg-primary hover:text-primary-foreground hover:border-primary"
            >
              <Home className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <ThemeToggle />
      </div>

      <div className={`w-full mx-auto ${isDevelopment ? 'max-w-6xl' : 'max-w-md'}`}>
        <div className={`grid ${isDevelopment ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'} gap-6 ${isDevelopment ? 'lg:items-start' : ''}`}>
          {/* Login Form */}
          <Card className={`w-full ${isDevelopment ? 'lg:sticky lg:top-8' : ''}`}>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">RBX Super Lawyer System</CardTitle>
          <CardDescription>Multi-Tenant Law Firm Management Platform</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@superlawyer.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                  tabIndex={-1}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                {error}
              </div>
            )}
            <Button
              type="submit"
              className="w-full transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'hsl(var(--foreground))',
                color: 'hsl(var(--background))'
              }}
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>

          {/* Demo Credentials - Right Side */}
          {isDevelopment && (
            <Card className="w-full h-fit">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-bold">Quick Login Testing</CardTitle>
                <CardDescription className="text-xs">
                  Click Login to auto-fill credentials • Password: {DEMO_PASSWORD}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 gap-1.5">
                  {demoCredentials.map((cred, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleQuickLogin(cred.email)}
                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-muted/30 hover:bg-muted transition-all text-left group hover:shadow-sm border border-transparent hover:border-muted-foreground/20"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: cred.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-xs font-semibold text-foreground">
                              {cred.role}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              • {cred.department}
                            </span>
                          </div>
                          <p className="font-mono text-[10px] text-muted-foreground truncate">
                            {cred.email}
                          </p>
                        </div>
                      </div>
                      <div className="text-[10px] font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to login
                      </div>
                    </button>
                  ))}
                </div>

                <p className="text-[10px] text-center text-muted-foreground mt-3 italic">
                  * Development mode only - Hidden in production
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
