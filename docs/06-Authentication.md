# Authentication & RBAC - Super Lawyer System

Complete authentication setup with NextAuth.js v5 and Role-Based Access Control.

---

## 🔐 Authentication Overview

### Tech Stack
- **NextAuth.js v5** (Auth.js) - Authentication framework
- **Credentials Provider** - Email/password login
- **JWT Strategy** - Session management
- **bcryptjs** - Password hashing
- **Prisma** - User database

---

## 📦 Installation

```bash
npm install next-auth@beta
npm install @auth/prisma-adapter
npm install bcryptjs
npm install -D @types/bcryptjs
```

---

## 🔧 Configuration

### 1. NextAuth Config
**File**: `src/lib/auth.ts`

```typescript
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "your.email@example.com"
        },
        password: {
          label: "Password",
          type: "password"
        },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing credentials")
        }

        // Find user by email
        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email as string
          }
        })

        if (!user) {
          throw new Error("Invalid credentials")
        }

        // Check if user is active
        if (!user.isActive) {
          throw new Error("Account is disabled")
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error("Invalid credentials")
        }

        // Return user object
        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name,
          department: user.department,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial sign in
      if (user) {
        token.id = user.id
        token.department = user.department
        token.role = user.role
      }

      // Update session
      if (trigger === "update" && session) {
        token = { ...token, ...session }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.department = token.department as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  debug: process.env.NODE_ENV === "development",
})
```

---

### 2. TypeScript Types
**File**: `src/types/next-auth.d.ts`

```typescript
import { DefaultSession, DefaultUser } from "next-auth"
import { JWT, DefaultJWT } from "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      department: string
      role: string
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    department: string
    role: string
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string
    department: string
    role: string
  }
}
```

---

### 3. API Route Handler
**File**: `src/app/api/auth/[...nextauth]/route.ts`

```typescript
import { handlers } from "@/lib/auth"

export const { GET, POST } = handlers
```

---

### 4. Environment Variables
**File**: `.env`

```env
# Generate secret: openssl rand -base64 32
NEXTAUTH_SECRET="your-super-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

---

## 🛡️ Role-Based Access Control (RBAC)

### Permission Matrix

| Feature | Admin | Manager | User | Department Filter |
|---------|-------|---------|------|------------------|
| View Files | ✅ All | ✅ Department | ✅ Department | POT/POC, Litigation |
| Create File | ✅ | ✅ | ✅ | - |
| Edit File | ✅ | ✅ | ⚠️ Own only | - |
| Delete File | ✅ | ❌ | ❌ | - |
| View Financial | ✅ | ✅ Dept | ⚠️ Accounts only | - |
| Edit Financial | ✅ | ⚠️ Accounts | ⚠️ Accounts only | - |
| Import Excel | ✅ | ✅ | ❌ | - |
| Manage Users | ✅ | ❌ | ❌ | - |
| View All Depts | ✅ | ❌ | ❌ | - |

---

### Department-Based Filtering

#### POT/POC Department
```typescript
// Only see POT and POC files
const whereClause = {
  fileType: { in: ["POT", "POC"] }
}
```

#### Litigation Department
```typescript
// Only see Litigation files
const whereClause = {
  fileType: "Litigation"
}
```

#### Marketing, Accounts, HR, CO TAT
```typescript
// See all files
const whereClause = {}
```

---

## 🔒 Protecting Routes

### Server Components (Recommended)
**File**: `src/app/(dashboard)/files/page.tsx`

```typescript
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function FilesPage() {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  // Access user info
  const { user } = session
  console.log(user.department, user.role)

  // ... rest of component
}
```

---

### Client Components
**File**: `src/components/FileActions.tsx`

```typescript
"use client"

import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"

export default function FileActions() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return <div>Loading...</div>
  }

  if (!session) {
    return null
  }

  const canDelete = session.user.role === "admin"

  return (
    <div>
      <Button>Edit</Button>
      {canDelete && <Button variant="destructive">Delete</Button>}
    </div>
  )
}
```

---

### Middleware Protection (Optional)
**File**: `src/middleware.ts`

```typescript
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const isAuthPage = req.nextUrl.pathname.startsWith("/login")

  if (isAuthPage) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }
    return NextResponse.next()
  }

  if (!isLoggedIn && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
```

---

## 🔐 API Route Protection

### Basic Protection
```typescript
// src/app/api/files/route.ts
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  // Continue with logic...
}
```

---

### Role-Based Protection
```typescript
export async function DELETE(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Only admins can delete
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Continue with delete logic...
}
```

---

### Department-Based Filtering
```typescript
export async function GET(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { department } = session.user

  // Build where clause based on department
  let whereClause: any = {}

  if (department === "POT/POC") {
    whereClause.fileType = { in: ["POT", "POC"] }
  } else if (department === "Litigation") {
    whereClause.fileType = "Litigation"
  }

  const files = await prisma.file.findMany({
    where: whereClause,
  })

  return NextResponse.json(files)
}
```

---

## 👤 User Management

### Create User
```typescript
import bcrypt from "bcryptjs"

const hashedPassword = await bcrypt.hash("password123", 10)

const user = await prisma.user.create({
  data: {
    email: "user@example.com",
    password: hashedPassword,
    name: "John Doe",
    department: "Marketing",
    role: "user",
    isActive: true
  }
})
```

---

### Update User
```typescript
const user = await prisma.user.update({
  where: { id: 1 },
  data: {
    department: "POT/POC",
    role: "manager"
  }
})
```

---

### Deactivate User
```typescript
const user = await prisma.user.update({
  where: { id: 1 },
  data: { isActive: false }
})
```

---

### Change Password
```typescript
const newHashedPassword = await bcrypt.hash("newPassword123", 10)

await prisma.user.update({
  where: { id: 1 },
  data: { password: newHashedPassword }
})
```

---

## 🎨 UI Components

### Login Form
See [05-Frontend-Structure.md](05-Frontend-Structure.md#login-page) for complete login page.

---

### Session Provider (Client)
**File**: `src/app/layout.tsx`

```typescript
import { SessionProvider } from "next-auth/react"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  )
}
```

---

### Logout Button
```typescript
"use client"

import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"

export default function LogoutButton() {
  return (
    <Button
      variant="ghost"
      onClick={() => signOut({ callbackUrl: "/login" })}
    >
      <LogOut className="mr-2 h-4 w-4" />
      Logout
    </Button>
  )
}
```

---

### Protected Component
```typescript
"use client"

import { useSession } from "next-auth/react"

export default function AdminOnly({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()

  if (session?.user?.role !== "admin") {
    return null
  }

  return <>{children}</>
}
```

---

## 🧪 Testing Authentication

### Test Users for Seeding

```typescript
// prisma/seed.ts
import bcrypt from "bcryptjs"

const users = [
  {
    email: "admin@superlawyer.com",
    password: await bcrypt.hash("admin123", 10),
    name: "Admin User",
    department: "Admin",
    role: "admin",
  },
  {
    email: "marketing@superlawyer.com",
    password: await bcrypt.hash("marketing123", 10),
    name: "Marketing User",
    department: "Marketing",
    role: "user",
  },
  {
    email: "accounts@superlawyer.com",
    password: await bcrypt.hash("accounts123", 10),
    name: "Accounts Manager",
    department: "Accounts",
    role: "manager",
  },
  {
    email: "pot@superlawyer.com",
    password: await bcrypt.hash("pot123", 10),
    name: "POT User",
    department: "POT/POC",
    role: "user",
  },
  {
    email: "litigation@superlawyer.com",
    password: await bcrypt.hash("litigation123", 10),
    name: "Litigation User",
    department: "Litigation",
    role: "user",
  },
]

for (const userData of users) {
  await prisma.user.create({ data: userData })
}
```

---

## 🔍 Checking Permissions

### Helper Functions
**File**: `src/lib/permissions.ts`

```typescript
type UserSession = {
  role: string
  department: string
}

export function canDeleteFile(user: UserSession): boolean {
  return user.role === "admin"
}

export function canEditFinancial(user: UserSession): boolean {
  return user.role === "admin" || user.department === "Accounts"
}

export function canImportData(user: UserSession): boolean {
  return ["admin", "manager"].includes(user.role)
}

export function canManageUsers(user: UserSession): boolean {
  return user.role === "admin"
}

export function getFileFilter(user: UserSession) {
  if (user.department === "POT/POC") {
    return { fileType: { in: ["POT", "POC"] } }
  }
  if (user.department === "Litigation") {
    return { fileType: "Litigation" }
  }
  return {} // All files
}
```

---

### Usage in Components
```typescript
import { auth } from "@/lib/auth"
import { canDeleteFile, getFileFilter } from "@/lib/permissions"

export default async function FilePage() {
  const session = await auth()
  if (!session) return null

  const canDelete = canDeleteFile(session.user)
  const fileFilter = getFileFilter(session.user)

  const files = await prisma.file.findMany({
    where: fileFilter
  })

  return (
    <div>
      {/* Render files */}
      {canDelete && <DeleteButton />}
    </div>
  )
}
```

---

## 🚨 Security Best Practices

### 1. Password Requirements
```typescript
// src/lib/validation.ts
import { z } from "zod"

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain uppercase letter")
  .regex(/[a-z]/, "Password must contain lowercase letter")
  .regex(/[0-9]/, "Password must contain number")
```

---

### 2. Rate Limiting (Optional)
```typescript
// Implement with upstash/redis or custom solution
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 m"), // 5 requests per minute
})
```

---

### 3. CSRF Protection
NextAuth.js automatically handles CSRF tokens.

---

### 4. Secure Headers
```typescript
// next.config.ts
const securityHeaders = [
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  }
]

export default {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}
```

---

## 📊 Session Management

### Get Session (Server)
```typescript
import { auth } from "@/lib/auth"

const session = await auth()
```

---

### Get Session (Client)
```typescript
"use client"

import { useSession } from "next-auth/react"

const { data: session, status } = useSession()
```

---

### Update Session
```typescript
"use client"

import { useSession } from "next-auth/react"

const { update } = useSession()

await update({
  user: {
    name: "New Name"
  }
})
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. "Invalid credentials" on valid login
```typescript
// Check password hashing in database
const isMatch = await bcrypt.compare(inputPassword, storedHash)
```

#### 2. Session not persisting
```env
# Ensure NEXTAUTH_SECRET is set
NEXTAUTH_SECRET="your-secret-here"
```

#### 3. Type errors
```typescript
// Ensure types are declared in src/types/next-auth.d.ts
```

#### 4. Redirect loops
```typescript
// Check middleware matcher config
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
```

---

## 📝 Department Access Summary

| Department | Can See Files | Can Edit Financial | Can Import |
|------------|---------------|-------------------|------------|
| Admin | All | ✅ | ✅ |
| Marketing | All | ❌ | ❌ |
| Accounts | All | ✅ | ✅ |
| POT/POC | POT, POC only | ❌ | ❌ |
| Litigation | Litigation only | ❌ | ❌ |
| CO TAT | All | ❌ | ❌ |
| HR | All | ❌ | ❌ |

---

**Next Steps:**
- Implement frontend: [05-Frontend-Structure.md](05-Frontend-Structure.md)
- Setup Excel import: [07-Excel-Import.md](07-Excel-Import.md)
- Deploy application: [09-Deployment.md](09-Deployment.md)
