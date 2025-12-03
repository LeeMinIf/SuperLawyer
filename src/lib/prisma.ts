// Prisma Client Instance for MySQL
// Prevents multiple instances in development (hot reload)

import { PrismaClient } from '@prisma/client'

// Ensure DATABASE_URL is set explicitly before Prisma Client initialization
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'mysql://root:root@localhost:3306/super_lawyer'
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Initialize Prisma Client with MySQL
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
