# Frontend Structure - Super Lawyer System

Complete frontend architecture with Next.js 14 App Router, React Server Components, and shadcn/ui.

---

## 📁 Directory Structure

```
src/
├── app/
│   ├── (auth)/                    # Auth routes (login, register)
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/               # Protected dashboard routes
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── files/
│   │   │   ├── page.tsx           # Files list
│   │   │   ├── new/
│   │   │   │   └── page.tsx       # Create file
│   │   │   └── [id]/
│   │   │       ├── page.tsx       # View file
│   │   │       └── edit/
│   │   │           └── page.tsx   # Edit file
│   │   ├── clients/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── properties/
│   │   │   └── page.tsx
│   │   ├── financial/
│   │   │   └── page.tsx
│   │   ├── stages/
│   │   │   └── page.tsx
│   │   ├── import/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── api/                       # API routes
│   │   └── [...]/route.ts
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Landing page
├── components/
│   ├── ui/                        # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   └── ...
│   ├── layout/                    # Layout components
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── MobileNav.tsx
│   ├── files/                     # File-specific components
│   │   ├── FileList.tsx
│   │   ├── FileCard.tsx
│   │   ├── FileForm.tsx
│   │   └── FileStages.tsx
│   ├── clients/                   # Client components
│   │   ├── ClientList.tsx
│   │   └── ClientForm.tsx
│   └── shared/                    # Shared components
│       ├── DataTable.tsx
│       ├── SearchBar.tsx
│       ├── Pagination.tsx
│       └── StatusBadge.tsx
├── lib/
│   ├── auth.ts                    # NextAuth config
│   ├── prisma.ts                  # Prisma client
│   └── utils.ts                   # Utility functions
├── hooks/
│   ├── useFiles.ts
│   ├── useClients.ts
│   └── useDebounce.ts
└── types/
    └── index.ts
```

---

## 🎨 Layout Components

### Root Layout
**File**: `src/app/layout.tsx`

```typescript
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Super Lawyer System",
  description: "Integrated law firm management system",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
```

---

### Auth Layout
**File**: `src/app/(auth)/layout.tsx`

```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-md px-4">
        {children}
      </div>
    </div>
  )
}
```

---

### Dashboard Layout
**File**: `src/app/(dashboard)/layout.tsx`

```typescript
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Sidebar from "@/components/layout/Sidebar"
import Header from "@/components/layout/Header"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar - Hidden on mobile */}
      <Sidebar user={session.user} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={session.user} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
```

---

### Sidebar Component
**File**: `src/components/layout/Sidebar.tsx`

```typescript
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  FileText,
  Users,
  Building,
  DollarSign,
  ListChecks,
  Upload,
  Settings,
  LogOut
} from "lucide-react"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  user: {
    name?: string | null
    email?: string | null
    department?: string
    role?: string
  }
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Files', href: '/files', icon: FileText },
    { name: 'Clients', href: '/clients', icon: Users },
    { name: 'Properties', href: '/properties', icon: Building },
    { name: 'Financial', href: '/financial', icon: DollarSign },
    { name: 'Stages', href: '/stages', icon: ListChecks },
    { name: 'Import', href: '/import', icon: Upload },
    { name: 'Settings', href: '/settings', icon: Settings },
  ]

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">Super Lawyer</h1>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-gray-200">
        <p className="text-sm font-medium text-gray-900">{user.name}</p>
        <p className="text-xs text-gray-500">{user.department}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="ghost"
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => signOut({ callbackUrl: '/login' })}
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </Button>
      </div>
    </aside>
  )
}
```

---

### Header Component
**File**: `src/components/layout/Header.tsx`

```typescript
"use client"

import { Menu, Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import MobileNav from "./MobileNav"

interface HeaderProps {
  user: {
    name?: string | null
    department?: string
  }
}

export default function Header({ user }: HeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6">
      {/* Mobile Menu */}
      <div className="flex items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <MobileNav user={user} />
          </SheetContent>
        </Sheet>

        {/* Logo on mobile */}
        <h1 className="text-lg font-bold md:hidden">Super Lawyer</h1>
      </div>

      {/* Search Bar (Desktop) */}
      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="search"
            placeholder="Search files, clients..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
        </Button>
      </div>
    </header>
  )
}
```

---

### Mobile Navigation
**File**: `src/components/layout/MobileNav.tsx`

```typescript
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  FileText,
  Users,
  Building,
  DollarSign,
  ListChecks,
  Upload,
  Settings,
  LogOut
} from "lucide-react"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

interface MobileNavProps {
  user: {
    name?: string | null
    department?: string
  }
}

export default function MobileNav({ user }: MobileNavProps) {
  const pathname = usePathname()

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Files', href: '/files', icon: FileText },
    { name: 'Clients', href: '/clients', icon: Users },
    { name: 'Properties', href: '/properties', icon: Building },
    { name: 'Financial', href: '/financial', icon: DollarSign },
    { name: 'Stages', href: '/stages', icon: ListChecks },
    { name: 'Import', href: '/import', icon: Upload },
    { name: 'Settings', href: '/settings', icon: Settings },
  ]

  return (
    <div className="flex flex-col h-full">
      {/* User Info */}
      <div className="px-6 py-4 border-b border-gray-200">
        <p className="text-sm font-medium text-gray-900">{user.name}</p>
        <p className="text-xs text-gray-500">{user.department}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="ghost"
          className="w-full justify-start text-red-600 hover:text-red-700"
          onClick={() => signOut({ callbackUrl: '/login' })}
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </Button>
      </div>
    </div>
  )
}
```

---

## 📄 Page Components

### Login Page
**File**: `src/app/(auth)/login/page.tsx`

```typescript
"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError("Invalid email or password")
      setLoading(false)
    } else {
      router.push("/dashboard")
      router.refresh()
    }
  }

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">
          Super Lawyer System
        </CardTitle>
        <CardDescription className="text-center">
          Enter your credentials to access your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign In
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center">
        <p className="text-xs text-gray-500">
          Contact your administrator for access
        </p>
      </CardFooter>
    </Card>
  )
}
```

---

### Dashboard Page
**File**: `src/app/(dashboard)/dashboard/page.tsx`

```typescript
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Users, DollarSign, CheckCircle, Clock, AlertCircle } from "lucide-react"

export default async function DashboardPage() {
  const session = await auth()
  const department = session?.user?.department

  // Build where clause based on department
  let whereClause: any = {}
  if (department === "POT/POC") {
    whereClause.fileType = { in: ["POT", "POC"] }
  } else if (department === "Litigation") {
    whereClause.fileType = "Litigation"
  }

  // Fetch metrics
  const [totalFiles, activeFiles, completedFiles, totalClients, totalRevenue] = await Promise.all([
    prisma.file.count({ where: whereClause }),
    prisma.file.count({ where: { ...whereClause, fileStatus: "Active" } }),
    prisma.file.count({ where: { ...whereClause, fileStatus: "Completed" } }),
    prisma.client.count(),
    prisma.financial.aggregate({
      _sum: { totalQuotation: true },
    }),
  ])

  // Recent files
  const recentFiles = await prisma.file.findMany({
    where: whereClause,
    include: {
      client: true,
      property: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 5
  })

  const stats = [
    {
      title: "Total Files",
      value: totalFiles,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Active Files",
      value: activeFiles,
      icon: Clock,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Completed",
      value: completedFiles,
      icon: CheckCircle,
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    {
      title: "Total Clients",
      value: totalClients,
      icon: Users,
      color: "text-orange-600",
      bgColor: "bg-orange-50"
    },
    {
      title: "Total Revenue",
      value: `RM ${totalRevenue._sum.totalQuotation?.toLocaleString() || 0}`,
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50"
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          {department} Dashboard
        </h1>
        <p className="text-gray-600 mt-1">
          Welcome back, {session?.user?.name}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Files */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Files</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentFiles.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No files found</p>
            ) : (
              recentFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{file.refNumber}</p>
                    <p className="text-sm text-gray-600">{file.client.name}</p>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center gap-4">
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                      {file.fileType}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(file.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

---

### Files List Page
**File**: `src/app/(dashboard)/files/page.tsx`

```typescript
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Eye } from "lucide-react"

export default async function FilesPage({
  searchParams,
}: {
  searchParams: { page?: string; search?: string }
}) {
  const session = await auth()
  const department = session?.user?.department

  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const search = searchParams.search || ''

  // Build where clause
  let whereClause: any = {}
  if (department === "POT/POC") {
    whereClause.fileType = { in: ["POT", "POC"] }
  } else if (department === "Litigation") {
    whereClause.fileType = "Litigation"
  }

  if (search) {
    whereClause.OR = [
      { refNumber: { contains: search } },
      { pic: { contains: search } },
      { client: { name: { contains: search } } }
    ]
  }

  const [files, total] = await Promise.all([
    prisma.file.findMany({
      where: whereClause,
      include: {
        client: true,
        property: true,
        financial: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.file.count({ where: whereClause })
  ])

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Files</h1>
          <p className="text-gray-600 mt-1">{total} total files</p>
        </div>
        <Button asChild>
          <Link href="/files/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            New File
          </Link>
        </Button>
      </div>

      {/* Files Grid */}
      <div className="grid grid-cols-1 gap-4">
        {files.map((file) => (
          <Card key={file.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-lg">{file.refNumber}</h3>
                    <Badge variant="outline">{file.fileType}</Badge>
                    <Badge variant={file.fileStatus === 'Active' ? 'default' : 'secondary'}>
                      {file.fileStatus}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Client:</span> {file.client.name}
                    </div>
                    <div>
                      <span className="font-medium">PIC:</span> {file.pic || 'Unassigned'}
                    </div>
                    <div>
                      <span className="font-medium">Property:</span>{' '}
                      {file.property.propertyAddress?.substring(0, 40) || 'N/A'}
                    </div>
                    <div>
                      <span className="font-medium">Balance:</span>{' '}
                      RM {file.financial.balanceUnpaid?.toLocaleString() || '0'}
                    </div>
                  </div>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/files/${file.id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Button
              key={p}
              variant={p === page ? "default" : "outline"}
              size="sm"
              asChild
            >
              <Link href={`/files?page=${p}`}>{p}</Link>
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

## 🔧 Utility Components

### Status Badge
**File**: `src/components/shared/StatusBadge.tsx`

```typescript
import { Badge } from "@/components/ui/badge"

interface StatusBadgeProps {
  status: string
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const variants: Record<string, { variant: any; className: string }> = {
    Active: { variant: "default", className: "bg-green-500" },
    Completed: { variant: "default", className: "bg-blue-500" },
    Pending: { variant: "secondary", className: "" },
    Closed: { variant: "outline", className: "" },
  }

  const config = variants[status] || variants.Pending

  return (
    <Badge variant={config.variant} className={config.className}>
      {status}
    </Badge>
  )
}
```

---

## 📱 Mobile Responsiveness

### Tailwind Breakpoints Used
```css
sm:  640px   /* Small tablets */
md:  768px   /* Tablets */
lg:  1024px  /* Small laptops */
xl:  1280px  /* Desktops */
2xl: 1536px  /* Large screens */
```

### Mobile-First Patterns
```typescript
// Hidden on mobile, visible on desktop
className="hidden md:block"

// Stacked on mobile, row on desktop
className="flex flex-col md:flex-row"

// Full width on mobile, limited on desktop
className="w-full md:w-auto"

// Different padding on mobile vs desktop
className="p-4 md:p-6 lg:p-8"
```

---

## 🎨 Styling Conventions

### Color Palette
```typescript
// Primary: Blue
bg-blue-50, text-blue-600, border-blue-200

// Success: Green
bg-green-50, text-green-600

// Warning: Orange
bg-orange-50, text-orange-600

// Error: Red
bg-red-50, text-red-600

// Neutral: Gray
bg-gray-50, text-gray-600, border-gray-200
```

### Typography
```typescript
// Headings
text-3xl font-bold  // Main page title
text-2xl font-bold  // Section title
text-xl font-semibold // Card title

// Body
text-sm  // Small text
text-base // Default text
text-gray-600 // Muted text
```

---

## 🔄 Data Fetching Patterns

### Server Components (Default)
```typescript
// Fetch data directly in component
export default async function Page() {
  const data = await prisma.file.findMany()
  return <div>{/* Render data */}</div>
}
```

### Client Components
```typescript
"use client"

import { useEffect, useState } from "react"

export default function ClientComponent() {
  const [data, setData] = useState([])

  useEffect(() => {
    fetch('/api/files')
      .then(res => res.json())
      .then(setData)
  }, [])

  return <div>{/* Render data */}</div>
}
```

---

## 📝 Form Patterns

See the complete form implementation in the next section using React Hook Form + Zod.

---

**Next Steps:**
- Authentication setup: [06-Authentication.md](06-Authentication.md)
- Excel import: [07-Excel-Import.md](07-Excel-Import.md)
- Deployment: [09-Deployment.md](09-Deployment.md)
