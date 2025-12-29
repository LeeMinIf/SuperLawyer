// NextAuth.js v5 Configuration
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { queryOne } from "@/lib/db"
import bcrypt from "bcryptjs"
import { z } from "zod"

// Login schema validation
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Validate input
        const validatedFields = loginSchema.safeParse(credentials)

        if (!validatedFields.success) {
          return null
        }

        const { email, password } = validatedFields.data

        // Find user in database with company and subscription info
        const user = await queryOne<any>(`
          SELECT
            u.id,
            u.email,
            u.name,
            u.password,
            u.role,
            u.companyId,
            u.departmentId,
            d.name AS departmentName,
            c.name AS companyName,
            s.isActive AS subscriptionActive
          FROM users u
          LEFT JOIN departments d ON u.departmentId = d.id
          LEFT JOIN companies c ON u.companyId = c.id
          LEFT JOIN subscriptions s ON c.subscriptionId = s.id
          WHERE u.email = ? AND u.isActive = TRUE
        `, [email])

        if (!user) {
          return null
        }

        // Verify password
        const passwordMatch = await bcrypt.compare(password, user.password)

        if (!passwordMatch) {
          return null
        }

        // Check if company subscription is active (skip for SuperAdmin - they have no company)
        if (user.companyId && user.subscriptionActive === false) {
          return null
        }

        // Return user object
        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          department: user.departmentName || null,
          companyId: user.companyId?.toString() || null,
          companyName: user.companyName || "RUBIX",
          profilePicture: null, // TODO: Add profilePicture column to users table if needed
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id || ""
        token.role = user.role || ""
        token.department = user.department || ""
        token.companyId = user.companyId || ""
        token.companyName = user.companyName || ""
        token.profilePicture = user.profilePicture || ""
      }
      // Handle session update (when profile is edited)
      if (trigger === "update" && session) {
        token.name = session.user.name
        token.profilePicture = session.user.profilePicture || ""
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.name = token.name as string
        session.user.role = token.role as string
        session.user.department = token.department as string
        session.user.companyId = token.companyId as string
        session.user.companyName = token.companyName as string
        session.user.profilePicture = token.profilePicture as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
})
