/**
 * Activity Logger Utility
 * Helper function to log user activities
 */

import { query, insert } from '@/lib/db'

export interface LogActivityParams {
  userId: number
  companyId: number
  action: 'create' | 'update' | 'delete' | 'view' | 'restore' | 'import' | 'export' | 'login' | 'logout'
  module: string // e.g., 'Front Desk', 'Files', 'Clients', etc.
  description: string
  ipAddress?: string | null
  userAgent?: string | null
  metadata?: Record<string, any> // Additional data in JSON format
}

/**
 * Log user activity to database
 * Prevents duplicate logs within 5 seconds
 */
export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    const {
      userId,
      companyId,
      action,
      module,
      description,
      ipAddress = null,
      userAgent = null,
      metadata = null,
    } = params

    // Check for duplicate log within last 5 seconds
    const recentLog = await query(
      `SELECT id FROM activity_logs
       WHERE userId = ?
       AND action = ?
       AND module = ?
       AND description = ?
       AND createdAt >= DATE_SUB(NOW(), INTERVAL 5 SECOND)
       LIMIT 1`,
      [userId, action, module, description]
    )

    // Skip if duplicate found
    if (recentLog && recentLog.length > 0) {
      console.log('[Activity Logger] Skipping duplicate log:', description)
      return
    }

    await insert(
      `INSERT INTO activity_logs
       (userId, companyId, action, module, description, ipAddress, userAgent, metadata, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        userId,
        companyId,
        action,
        module,
        description,
        ipAddress,
        userAgent,
        metadata ? JSON.stringify(metadata) : null,
      ]
    )
  } catch (error) {
    console.error('Error logging activity:', error)
    // Don't throw error - logging should not break the main operation
  }
}

/**
 * Get user's recent activities
 */
export async function getRecentActivities(
  userId: number,
  limit: number = 10
): Promise<any[]> {
  try {
    const activities = await query(
      `SELECT
        id,
        action,
        module,
        description,
        createdAt
      FROM activity_logs
      WHERE userId = ?
      ORDER BY createdAt DESC
      LIMIT ?`,
      [userId, limit]
    )
    return activities
  } catch (error) {
    console.error('Error fetching recent activities:', error)
    return []
  }
}

/**
 * Get company's activity statistics
 */
export async function getActivityStats(companyId: number): Promise<any> {
  try {
    const stats = await query(
      `SELECT
        COUNT(*) as totalActivities,
        COUNT(DISTINCT userId) as activeUsers,
        SUM(CASE WHEN DATE(createdAt) = CURDATE() THEN 1 ELSE 0 END) as todayActivities,
        SUM(CASE WHEN createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as weekActivities
      FROM activity_logs
      WHERE companyId = ?`,
      [companyId]
    )
    return stats[0] || {}
  } catch (error) {
    console.error('Error fetching activity stats:', error)
    return {}
  }
}

/**
 * Clean old activity logs (older than specified days)
 */
export async function cleanOldLogs(days: number = 90): Promise<number> {
  try {
    const result = await query(
      `DELETE FROM activity_logs
       WHERE createdAt < DATE_SUB(NOW(), INTERVAL ? DAY)`,
      [days]
    )
    return result.affectedRows || 0
  } catch (error) {
    console.error('Error cleaning old logs:', error)
    return 0
  }
}
