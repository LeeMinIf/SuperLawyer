// Extend NextAuth types
import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
      department: string
      companyId: string | null  // Nullable for SuperAdmin
      companyName: string
      profilePicture?: string | null
    } & DefaultSession["user"]
  }

  interface User {
    role: string
    department: string
    companyId: string | null  // Nullable for SuperAdmin
    companyName: string
    profilePicture?: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: string
    department: string
    companyId: string | null  // Nullable for SuperAdmin
    companyName: string
    profilePicture?: string | null
  }
}
