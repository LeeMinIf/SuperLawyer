/**
 * Next.js Middleware - Route Protection & Request Tracking
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const method = request.method

  // Get session token - use AUTH_SECRET or NEXTAUTH_SECRET
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  const token = await getToken({ req: request, secret })

  // Protected dashboard routes - require authentication
  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    const role = token.role as string

    // Redirect Partners to their dedicated dashboard (unless they're accessing a specific page)
    // Partners who access /dashboard directly (e.g., after login) should go to /dashboard/partner
    // But /dashboard can still be accessed if they click "Company Overview" from sidebar
    if (role === 'Partner' && pathname === '/dashboard') {
      // Check if this is coming from sidebar navigation (has referer)
      const referer = request.headers.get('referer')
      const isNavigatingFromDashboard = referer?.includes('/dashboard')

      // Only redirect if NOT navigating from within dashboard (i.e., initial login)
      if (!isNavigatingFromDashboard) {
        return NextResponse.redirect(new URL('/dashboard/partner', request.url))
      }
    }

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
// Temporarily disabled dashboard protection for debugging
export const config = {
  matcher: [
    // '/dashboard/:path*',  // Protect all dashboard routes - DISABLED FOR TESTING
    '/api/:path*',        // Log all API routes
  ],
}
