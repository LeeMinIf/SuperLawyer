/**
 * Next.js Middleware - Request Tracking
 * Simplified version without file logging (Edge Runtime compatible)
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const method = request.method

  // Only process API routes
  if (pathname.startsWith('/api/')) {
    const start = Date.now()

    // Log to console only (Edge Runtime compatible)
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
  matcher: '/api/:path*', // Match all API routes
}
