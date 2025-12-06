/**
 * Smart Logging System
 * - Rotating logs (auto-cleanup)
 * - Size limits (prevent huge files)
 * - Structured format (easy parsing)
 * - Development only (disabled in production)
 * - Server-side only (no browser code)
 */

// Check if we're on the server
const isServer = typeof window === 'undefined'

// Only import fs on server
let fs: any = null
let path: any = null

if (isServer) {
  fs = require('fs')
  path = require('path')
}

const LOG_DIR = isServer ? path.join(process.cwd(), 'logs') : ''
const MAX_LOG_SIZE = 5 * 1024 * 1024 // 5MB per log file
const MAX_LOG_FILES = 3 // Keep only 3 most recent log files
const LOG_ENABLED = isServer && process.env.NODE_ENV === 'development'

// Ensure logs directory exists (server-side only)
if (LOG_ENABLED && fs && !fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true })
}

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

interface LogEntry {
  timestamp: string
  level: LogLevel
  category: string
  message: string
  data?: any
}

/**
 * Get current log file path
 */
function getCurrentLogFile(): string {
  const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD
  return path.join(LOG_DIR, `app-${today}.log`)
}

/**
 * Clean old log files (keep only MAX_LOG_FILES most recent)
 */
function cleanOldLogs() {
  if (!LOG_ENABLED) return

  try {
    const files = fs.readdirSync(LOG_DIR)
      .filter((f: string) => f.startsWith('app-') && f.endsWith('.log'))
      .map((f: string) => ({
        name: f,
        path: path.join(LOG_DIR, f),
        time: fs.statSync(path.join(LOG_DIR, f)).mtime.getTime()
      }))
      .sort((a: any, b: any) => b.time - a.time) // Sort by newest first

    // Delete old files (keep only MAX_LOG_FILES)
    if (files.length > MAX_LOG_FILES) {
      files.slice(MAX_LOG_FILES).forEach((file: any) => {
        fs.unlinkSync(file.path)
        console.log(`🗑️  Deleted old log: ${file.name}`)
      })
    }
  } catch (error) {
    console.error('Error cleaning old logs:', error)
  }
}

/**
 * Check if current log file exceeds size limit
 */
function shouldRotateLog(): boolean {
  if (!LOG_ENABLED) return false

  const logFile = getCurrentLogFile()
  if (!fs.existsSync(logFile)) return false

  const stats = fs.statSync(logFile)
  return stats.size > MAX_LOG_SIZE
}

/**
 * Rotate log file if needed
 */
function rotateLogIfNeeded() {
  if (!shouldRotateLog()) return

  const logFile = getCurrentLogFile()
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const rotatedFile = logFile.replace('.log', `-${timestamp}.log`)

  fs.renameSync(logFile, rotatedFile)
  console.log(`🔄 Rotated log: ${path.basename(rotatedFile)}`)
  cleanOldLogs()
}

/**
 * Write log entry to file
 */
function writeLog(entry: LogEntry) {
  if (!LOG_ENABLED) return

  try {
    rotateLogIfNeeded()

    const logFile = getCurrentLogFile()
    const logLine = JSON.stringify(entry) + '\n'

    fs.appendFileSync(logFile, logLine, 'utf-8')
  } catch (error) {
    console.error('Error writing log:', error)
  }
}

/**
 * Create log entry
 */
function log(level: LogLevel, category: string, message: string, data?: any) {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    category,
    message,
    ...(data && { data })
  }

  // Always log to console
  const emoji = {
    INFO: 'ℹ️',
    WARN: '⚠️',
    ERROR: '❌',
    DEBUG: '🔍'
  }[level]

  console.log(`${emoji} [${category}] ${message}`, data || '')

  // Write to file (only in development)
  writeLog(entry)
}

/**
 * Logger instance with convenience methods
 */
export const logger = {
  info: (category: string, message: string, data?: any) => {
    log('INFO', category, message, data)
  },

  warn: (category: string, message: string, data?: any) => {
    log('WARN', category, message, data)
  },

  error: (category: string, message: string, data?: any) => {
    log('ERROR', category, message, data)
  },

  debug: (category: string, message: string, data?: any) => {
    log('DEBUG', category, message, data)
  },

  // API request logger
  api: (method: string, endpoint: string, status: number, duration?: number) => {
    log('INFO', 'API', `${method} ${endpoint} - ${status}`, { duration })
  },

  // Database query logger
  db: (operation: string, table: string, duration?: number) => {
    log('DEBUG', 'DB', `${operation} on ${table}`, { duration })
  },

  // Stage tracking logger
  stage: (fileId: number, stageId: number, action: string) => {
    log('INFO', 'STAGE', `File ${fileId} - ${action} stage ${stageId}`)
  },

  // Authentication logger
  auth: (action: string, email?: string, success?: boolean) => {
    log('INFO', 'AUTH', `${action}${email ? ` - ${email}` : ''}`, { success })
  }
}

/**
 * Read recent logs (for debugging)
 */
export function getRecentLogs(limit: number = 50): LogEntry[] {
  if (!LOG_ENABLED) return []

  try {
    const logFile = getCurrentLogFile()
    if (!fs.existsSync(logFile)) return []

    const content = fs.readFileSync(logFile, 'utf-8')
    const lines = content.trim().split('\n').filter(Boolean)

    // Get last N lines
    const recentLines = lines.slice(-limit)

    return recentLines.map((line: string) => {
      try {
        return JSON.parse(line) as LogEntry
      } catch {
        return null
      }
    }).filter(Boolean) as LogEntry[]
  } catch (error) {
    console.error('Error reading logs:', error)
    return []
  }
}

/**
 * Clear all logs (for cleanup)
 */
export function clearAllLogs() {
  if (!LOG_ENABLED) return

  try {
    const files = fs.readdirSync(LOG_DIR)
      .filter((f: string) => f.endsWith('.log'))
      .map((f: string) => path.join(LOG_DIR, f))

    files.forEach((file: string) => fs.unlinkSync(file))
    console.log('🗑️  All logs cleared')
  } catch (error) {
    console.error('Error clearing logs:', error)
  }
}

// Clean old logs on startup
if (LOG_ENABLED) {
  cleanOldLogs()
}
