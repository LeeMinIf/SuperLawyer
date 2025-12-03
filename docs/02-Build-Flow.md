# Build Flow - Super Lawyer System

Complete step-by-step guide to build the Super Lawyer System from scratch to production.

---

## 📋 Overview

This guide covers:
- ✅ Project initialization
- ✅ Database setup
- ✅ Authentication implementation
- ✅ API development
- ✅ Frontend pages
- ✅ Excel import system
- ✅ Testing
- ✅ Deployment

**Estimated Total Time**: 15-20 days for full system

---

# Phase 1: Project Setup (Day 1)

## 1.1 Initialize Next.js Project

```bash
# Create new Next.js project
npx create-next-app@latest super-lawyer

# When prompted, choose:
✔ TypeScript: Yes
✔ ESLint: Yes
✔ Tailwind CSS: Yes
✔ src/ directory: Yes
✔ App Router: Yes
✔ Import alias (@/*): Yes

# Navigate to project
cd super-lawyer
```

## 1.2 Install Core Dependencies

```bash
# Database & ORM
npm install prisma @prisma/client
npm install -D prisma

# Authentication
npm install next-auth@beta
npm install bcryptjs
npm install -D @types/bcryptjs

# Form Handling
npm install react-hook-form zod @hookform/resolvers

# Data Tables
npm install @tanstack/react-table

# Excel Import/Export
npm install xlsx

# Date Utilities
npm install date-fns

# Icons
npm install lucide-react
```

## 1.3 Initialize shadcn/ui

```bash
# Initialize shadcn/ui
npx shadcn-ui@latest init

# When prompted, choose:
✔ Style: Default
✔ Base color: Slate
✔ CSS variables: Yes

# Install commonly used components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add form
npx shadcn-ui@latest add table
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add card
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add select
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add sheet
```

## 1.4 Initialize Prisma

```bash
npx prisma init
```

This creates:
- `prisma/schema.prisma` - Database schema file
- `.env` - Environment variables file

## 1.5 Setup Environment Variables

Edit `.env`:

```env
# Database
DATABASE_URL="mysql://username:password@localhost:3306/super_lawyer"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# App
NODE_ENV="development"
```

Create `.env.example` for version control:

```env
DATABASE_URL="mysql://username:password@localhost:3306/super_lawyer"
NEXTAUTH_SECRET="generate-random-secret"
NEXTAUTH_URL="http://localhost:3000"
```

## 1.6 Update .gitignore

Add to `.gitignore`:

```
# Environment
.env
.env.local

# Database
prisma/migrations/
*.db
*.db-journal

# Next.js
.next/
out/
```

---

# Phase 2: Database Schema (Day 2-3)

## 2.1 Create Prisma Schema

See [03-Database-Schema.md](03-Database-Schema.md) for complete schema.

Copy the full schema to `prisma/schema.prisma`

## 2.2 Run Initial Migration

```bash
# Create and apply migration
npx prisma migrate dev --name init

# This will:
# 1. Create migration files
# 2. Apply to database
# 3. Generate Prisma Client
```

## 2.3 Generate Prisma Client

```bash
npx prisma generate
```

## 2.4 Create Prisma Client Instance

Create `src/lib/prisma.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

## 2.5 View Database (Optional)

```bash
# Open Prisma Studio - Visual database editor
npx prisma studio

# Opens at http://localhost:5555
```

---

# Phase 3: Authentication Setup (Day 4)

## 3.1 Create Auth Configuration

See [06-Authentication.md](06-Authentication.md) for complete auth setup.

Create `src/lib/auth.ts`:

```typescript
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })

        if (!user) {
          return null
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )

        if (!isValid) {
          return null
        }

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name,
          department: user.department,
          role: user.role
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.department = user.department
        token.role = user.role
      }
      return token
    },
    session({ session, token }) {
      if (session.user) {
        session.user.department = token.department as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
```

## 3.2 Create Auth API Route

Create `src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from "@/lib/auth"
export const { GET, POST } = handlers
```

## 3.3 Create Auth Types

Create `src/types/next-auth.d.ts`:

```typescript
import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      department: string
      role: string
    } & DefaultSession["user"]
  }

  interface User {
    department: string
    role: string
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    department: string
    role: string
  }
}
```

---

# Phase 4: API Routes Development (Day 5-7)

## 4.1 Create API Directory Structure

```bash
mkdir -p src/app/api/{clients,files,properties,financial,stages,import,users}
```

## 4.2 Create API Routes

See [04-API-Routes.md](04-API-Routes.md) for all API implementations.

Example: `src/app/api/files/route.ts`

```typescript
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const department = session.user.department

  // Apply department-based filtering
  let whereClause: any = {}

  if (department === "POT/POC") {
    whereClause.fileType = { in: ["POT", "POC"] }
  } else if (department === "Litigation") {
    whereClause.fileType = "Litigation"
  }

  const files = await prisma.file.findMany({
    where: whereClause,
    include: {
      client: true,
      property: true,
      financial: true,
      fileStages: {
        include: {
          stage: true
        },
        orderBy: {
          date: 'desc'
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  return NextResponse.json(files)
}

export async function POST(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  try {
    // Create all related records in a transaction
    const file = await prisma.$transaction(async (tx) => {
      // Create client
      const client = await tx.client.create({
        data: {
          name: body.client.name,
          nric: body.client.nric,
          phone: body.client.phone,
          address: body.client.address,
        }
      })

      // Create property
      const property = await tx.property.create({
        data: {
          propertyAddress: body.property.propertyAddress,
          propertyType: body.property.propertyType,
          developerName: body.property.developerName,
          unitNo: body.property.unitNo,
          purchasePrice: body.property.purchasePrice,
          loanAmount: body.property.loanAmount,
          projectName: body.property.projectName,
          title: body.property.title,
        }
      })

      // Create financial
      const financial = await tx.financial.create({
        data: {
          totalQuotation: body.financial.totalQuotation,
          legalFees: body.financial.legalFees,
          subsidiaryFees: body.financial.subsidiaryFees,
          disbursement: body.financial.disbursement,
          sst: body.financial.sst,
          stampDuty: body.financial.stampDuty,
          paidToDate: body.financial.paidToDate,
          balanceUnpaid: body.financial.balanceUnpaid,
          statusPayment: body.financial.statusPayment,
          remarks: body.financial.remarks,
        }
      })

      // Create file
      const file = await tx.file.create({
        data: {
          refNumber: body.refNumber,
          pic: body.pic,
          fileType: body.fileType,
          dof: body.dof ? new Date(body.dof) : null,
          handoverDate: body.handoverDate ? new Date(body.handoverDate) : null,
          fileStatus: body.fileStatus,
          fileFrom: body.fileFrom,
          internalIntroducer: body.internalIntroducer,
          typeOfCase: body.typeOfCase,
          pairingFile: body.pairingFile,
          year: body.year,
          department: session.user.department,
          clientId: client.id,
          propertyId: property.id,
          financialId: financial.id,
        },
        include: {
          client: true,
          property: true,
          financial: true,
        }
      })

      return file
    })

    return NextResponse.json(file, { status: 201 })
  } catch (error) {
    console.error('Error creating file:', error)
    return NextResponse.json(
      { error: "Failed to create file" },
      { status: 500 }
    )
  }
}
```

Create similar routes for:
- `src/app/api/clients/route.ts`
- `src/app/api/properties/route.ts`
- `src/app/api/financial/route.ts`
- `src/app/api/stages/route.ts`

---

# Phase 5: Frontend Development (Day 8-12)

## 5.1 Create Directory Structure

```bash
mkdir -p src/app/{(auth)/login,(dashboard)/{dashboard,files,clients,properties,financial,stages,import,settings}}
mkdir -p src/components/{ui,files,clients,layout}
mkdir -p src/hooks
```

## 5.2 Create Layouts

See [05-Frontend-Structure.md](05-Frontend-Structure.md) for complete structure.

### Auth Layout
`src/app/(auth)/layout.tsx`:

```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full">
        {children}
      </div>
    </div>
  )
}
```

### Dashboard Layout
`src/app/(dashboard)/layout.tsx`:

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
    <div className="flex h-screen bg-gray-50">
      <Sidebar user={session.user} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={session.user} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
```

## 5.3 Create Login Page

`src/app/(auth)/login/page.tsx`:

```typescript
"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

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
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl text-center">
          Super Lawyer System
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

## 5.4 Create Dashboard Page

`src/app/(dashboard)/dashboard/page.tsx`:

```typescript
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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
  const totalFiles = await prisma.file.count({ where: whereClause })
  const activeFiles = await prisma.file.count({
    where: { ...whereClause, fileStatus: "Active" }
  })
  const completedFiles = await prisma.file.count({
    where: { ...whereClause, fileStatus: "Completed" }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          {department} Dashboard
        </h1>
        <p className="text-gray-600">
          Welcome back, {session?.user?.name}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Files</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{totalFiles}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Files</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-green-600">{activeFiles}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Completed Files</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-blue-600">{completedFiles}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
```

## 5.5 Create Files List Page

`src/app/(dashboard)/files/page.tsx`:

```typescript
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"

export default async function FilesPage() {
  const session = await auth()
  const department = session?.user?.department

  let whereClause: any = {}
  if (department === "POT/POC") {
    whereClause.fileType = { in: ["POT", "POC"] }
  } else if (department === "Litigation") {
    whereClause.fileType = "Litigation"
  }

  const files = await prisma.file.findMany({
    where: whereClause,
    include: {
      client: true,
      property: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 50
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Files</h1>
        <Button asChild>
          <Link href="/files/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            New File
          </Link>
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Ref Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Client Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                File Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                PIC
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {files.map((file) => (
              <tr key={file.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {file.refNumber}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {file.client.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {file.fileType}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {file.pic}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {file.fileStatus}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <Link
                    href={`/files/${file.id}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

---

# Phase 6: Excel Import System (Day 13-14)

See [07-Excel-Import.md](07-Excel-Import.md) for complete implementation.

Quick setup:

```bash
# Import API is already covered in Phase 4
# Create import page
```

---

# Phase 7: Testing (Day 15-16)

## 7.1 Create Seed Data

See [08-Seed-Data.md](08-Seed-Data.md) for seed script.

```bash
npx prisma db seed
```

## 7.2 Manual Testing Checklist

```
[ ] User can login
[ ] User can logout
[ ] Dashboard shows correct metrics
[ ] Files list shows department-filtered data
[ ] Can create new file
[ ] Can view file details
[ ] Can update file
[ ] Excel import works
[ ] Department-based permissions work
[ ] Mobile responsive design works
```

## 7.3 Test on Mobile

```bash
# Get your local IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# Access from mobile: http://YOUR_IP:3000
```

---

# Phase 8: Deployment (Day 17)

See [09-Deployment.md](09-Deployment.md) for complete guide.

## Quick Deployment to Vercel:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard
# Deploy to production
vercel --prod
```

---

## 🎯 Quick Reference Commands

```bash
# Development
npm run dev              # Start dev server
npx prisma studio        # Open database GUI

# Database
npx prisma migrate dev   # Create migration
npx prisma generate      # Generate client
npx prisma db push       # Quick sync (dev only)
npx prisma db seed       # Run seed script

# Build
npm run build            # Build for production
npm start                # Start production server

# Deployment
vercel                   # Deploy to preview
vercel --prod            # Deploy to production
```

---

## 📊 Progress Tracking

Use this checklist to track your progress:

```
Phase 1: Project Setup
[ ] Next.js initialized
[ ] Dependencies installed
[ ] shadcn/ui configured
[ ] Environment variables set

Phase 2: Database
[ ] Prisma schema created
[ ] Initial migration run
[ ] Database connected

Phase 3: Authentication
[ ] NextAuth configured
[ ] Auth routes created
[ ] Login page working

Phase 4: API Routes
[ ] Files API
[ ] Clients API
[ ] Properties API
[ ] Financial API
[ ] Stages API

Phase 5: Frontend
[ ] Layouts created
[ ] Dashboard page
[ ] Files pages
[ ] Components built

Phase 6: Import System
[ ] Excel import API
[ ] Import page
[ ] Field mapping

Phase 7: Testing
[ ] Seed data created
[ ] Manual testing done
[ ] Mobile tested

Phase 8: Deployment
[ ] Git repository
[ ] Database hosted
[ ] App deployed
[ ] Production tested
```

---

## 🚀 Next Steps

After completing this build flow:
1. Read specific documentation for each phase
2. Customize based on your needs
3. Add more features iteratively
4. Monitor and optimize

---

**Need Help?**
- Review [03-Database-Schema.md](03-Database-Schema.md) for database questions
- Check [04-API-Routes.md](04-API-Routes.md) for API examples
- See [06-Authentication.md](06-Authentication.md) for auth issues
- Read [09-Deployment.md](09-Deployment.md) for deployment problems
