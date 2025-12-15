/**
 * Next.js Middleware - Route Protection & Request Tracking
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const method = request.method

  // Get session token
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

  // Protected dashboard routes - require authentication
  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    const role = token.role as string

    // Route protection based on role
    // SuperAdmin can access all routes (including admin panel)
    if (pathname.startsWith('/dashboard/admin') && !['Admin', 'SuperAdmin'].includes(role)) {
      return NextResponse.redirect(new URL('/dashboard/unauthorized', request.url))
    }

    if (pathname.startsWith('/dashboard/manager') && !['Admin', 'SuperAdmin', 'Manager'].includes(role)) {
      return NextResponse.redirect(new URL('/dashboard/unauthorized', request.url))
    }

    // User routes are accessible to all authenticated users
  }

  // API route logging
  if (pathname.startsWith('/api/')) {
    const start = Date.now()
    console.log(`[API] ${method} ${pathname}`)

    const response = NextResponse.next()

    const duration = Date.now() - start
    console.log(`[API] ${method} ${pathname} - ${response.status} (${duration}ms)`)

    return response
  }

  return NextResponse.next()
}

// Configure which routes use this middleware
export const config = {
  matcher: [
    '/dashboard/:path*',  // Protect all dashboard routes
    '/api/:path*',        // Log all API routes
  ],
}
