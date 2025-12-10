/**
 * Front Desk Stats API
 * GET /api/front-desk/stats
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth, successResponse, errorResponse, handleApiError } from "@/lib/api-utils"
import { getFrontDeskStats } from "@/lib/front-desk-helpers"
import { isFrontDesk } from "@/lib/front-desk-rbac"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()

    // Verify user is Front Desk
    if (!isFrontDesk(session)) {
      return errorResponse("Access denied - Front Desk only", 403)
    }

    const stats = await getFrontDeskStats(session)

    return successResponse(stats)
  } catch (error: any) {
    return handleApiError(error)
  }
}
