# Logging System - Smart & Efficient

## Overview

The logging system is designed to be **Claude-friendly** with automatic cleanup and size limits to prevent wasting tokens when reviewing logs.

## Features

✅ **Auto-Rotating Logs** - Old logs automatically deleted
✅ **Size Limits** - Max 5MB per file (prevents huge files)
✅ **Keep Only Recent** - Only keeps 3 most recent log files
✅ **Development Only** - Disabled in production (no overhead)
✅ **Structured Format** - JSON format (easy to parse)
✅ **Categorized** - Different categories for different systems

## File Structure

```
logs/
├── app-2025-12-06.log      (today's log)
├── app-2025-12-05.log      (yesterday)
└── app-2025-12-04.log      (2 days ago)
```

Older logs are automatically deleted!

## Log Format

Each log entry is a JSON line:
```json
{
  "timestamp": "2025-12-06T10:30:15.123Z",
  "level": "INFO",
  "category": "API",
  "message": "GET /api/files - 200",
  "data": { "duration": 45 }
}
```

## Usage Examples

### Basic Logging

```typescript
import { logger } from '@/lib/logger'

// Info log
logger.info('SYSTEM', 'Application started')

// Warning log
logger.warn('DATABASE', 'Connection slow', { latency: 1500 })

// Error log
logger.error('API', 'Request failed', { error: 'Network timeout' })

// Debug log (development only)
logger.debug('CACHE', 'Cache miss', { key: 'user:123' })
```

### Specialized Loggers

```typescript
// API request logging
logger.api('POST', '/api/files', 201, 120) // 120ms duration

// Database query logging
logger.db('INSERT', 'files', 45) // 45ms duration

// Stage tracking
logger.stage(123, 5, 'Advanced to')

// Authentication
logger.auth('Login', 'user@example.com', true)
```

### In API Routes

```typescript
// src/app/api/files/route.ts
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  const start = Date.now()

  try {
    logger.info('FILES', 'Fetching files list')

    const files = await prisma.file.findMany()

    const duration = Date.now() - start
    logger.api('GET', '/api/files', 200, duration)

    return NextResponse.json({ success: true, data: files })
  } catch (error) {
    logger.error('FILES', 'Failed to fetch files', { error })
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
```

### Stage Tracking Example

```typescript
// When updating file stage
import { logger } from '@/lib/logger'

async function advanceFileStage(fileId: number, newStageId: number) {
  logger.stage(fileId, newStageId, 'Advanced to')

  await prisma.fileStage.create({
    data: {
      fileId,
      stageId: newStageId,
      status: 'In Progress',
      date: new Date()
    }
  })

  logger.info('STAGE', `File ${fileId} advanced to stage ${newStageId}`)
}
```

## Reading Logs

### Method 1: Read Log Files Directly

```bash
# View today's log
cat logs/app-2025-12-06.log

# View last 10 entries
tail -10 logs/app-2025-12-06.log

# Search for errors
grep "ERROR" logs/app-2025-12-06.log
```

### Method 2: Use Helper Functions

```typescript
import { getRecentLogs } from '@/lib/logger'

// Get last 50 log entries
const logs = getRecentLogs(50)

logs.forEach(log => {
  console.log(`[${log.level}] ${log.category}: ${log.message}`)
})
```

### Method 3: Log Viewer API (see below)

## Log Viewer API

Create an API endpoint to view logs in development:

```typescript
// src/app/api/dev/logs/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getRecentLogs } from '@/lib/logger'

export async function GET(req: NextRequest) {
  // Only allow in development
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const limit = parseInt(searchParams.get('limit') || '50')
  const level = searchParams.get('level') || null
  const category = searchParams.get('category') || null

  let logs = getRecentLogs(limit)

  // Filter by level
  if (level) {
    logs = logs.filter(log => log.level === level)
  }

  // Filter by category
  if (category) {
    logs = logs.filter(log => log.category === category)
  }

  return NextResponse.json({ logs, count: logs.length })
}
```

**Usage:**
- `GET /api/dev/logs` - Get last 50 logs
- `GET /api/dev/logs?limit=100` - Get last 100 logs
- `GET /api/dev/logs?level=ERROR` - Get only errors
- `GET /api/dev/logs?category=API` - Get only API logs

## Log Categories

Use consistent categories for easy filtering:

| Category | Purpose | Example |
|----------|---------|---------|
| `SYSTEM` | System events | "Application started" |
| `API` | API requests | "POST /api/files - 201" |
| `DB` | Database operations | "INSERT on files" |
| `STAGE` | Stage tracking | "File 123 advanced to stage 5" |
| `AUTH` | Authentication | "Login - user@example.com" |
| `FILE` | File operations | "File uploaded" |
| `CLIENT` | Client operations | "Client created" |
| `ERROR` | General errors | "Unexpected error" |

## Configuration

All settings are in `src/lib/logger.ts`:

```typescript
const MAX_LOG_SIZE = 5 * 1024 * 1024 // 5MB per file
const MAX_LOG_FILES = 3 // Keep 3 files
const LOG_ENABLED = process.env.NODE_ENV === 'development'
```

## Cleanup

### Manual Cleanup

```typescript
import { clearAllLogs } from '@/lib/logger'

// Delete all log files
clearAllLogs()
```

### Automatic Cleanup

Logs are automatically cleaned:
- ✅ On app startup (deletes old files)
- ✅ When file exceeds 5MB (rotates log)
- ✅ Keeps only 3 most recent files

## Production Behavior

In production (`NODE_ENV=production`):
- ❌ No log files created
- ✅ Console logs still work
- ✅ Zero file I/O overhead

## Benefits for Claude

### Why This is Claude-Friendly

1. **Small File Size**: Max 5MB prevents huge token usage
2. **Auto-Rotation**: Old logs deleted automatically
3. **Structured JSON**: Easy to parse and understand
4. **Recent Only**: Only keeps 3 files (last 3 days)
5. **Categorized**: Easy to filter relevant logs

### When Claude Needs Logs

```typescript
// Claude can ask: "Show me recent API errors"
const logs = getRecentLogs(100).filter(log =>
  log.level === 'ERROR' && log.category === 'API'
)

// Claude can ask: "What stages were updated today?"
const logs = getRecentLogs(200).filter(log =>
  log.category === 'STAGE'
)
```

## Best Practices

### ✅ DO:
- Log important events (stage changes, errors, API requests)
- Use appropriate log levels (INFO, WARN, ERROR, DEBUG)
- Include relevant data in the `data` field
- Use consistent categories

### ❌ DON'T:
- Log sensitive data (passwords, tokens, personal info)
- Log inside tight loops (creates huge files)
- Log every database query in production
- Use `console.log` directly (use logger instead)

## Example: Complete API Logging

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const start = Date.now()

  try {
    logger.info('FILE', 'Creating new file')

    const body = await req.json()
    logger.debug('FILE', 'Request body received', { refNumber: body.refNumber })

    const file = await prisma.file.create({
      data: body
    })

    logger.db('INSERT', 'files', Date.now() - start)
    logger.info('FILE', `File created: ${file.refNumber}`, { id: file.id })

    // Log stage initialization
    if (body.currentStageId) {
      logger.stage(file.id, body.currentStageId, 'Initialized at')
    }

    const duration = Date.now() - start
    logger.api('POST', '/api/files', 201, duration)

    return NextResponse.json({ success: true, data: file }, { status: 201 })

  } catch (error) {
    logger.error('FILE', 'Failed to create file', {
      error: error.message,
      stack: error.stack
    })

    logger.api('POST', '/api/files', 500, Date.now() - start)

    return NextResponse.json({
      success: false,
      error: 'Failed to create file'
    }, { status: 500 })
  }
}
```

## Monitoring Stage Changes

```typescript
// Track stage progression
async function updateFileStage(fileId: number, newStageId: number) {
  logger.info('STAGE', `Starting stage update for file ${fileId}`)

  const oldStage = await prisma.file.findUnique({
    where: { id: fileId },
    select: { currentStageId: true }
  })

  logger.debug('STAGE', 'Previous stage', {
    fileId,
    oldStageId: oldStage?.currentStageId
  })

  await prisma.file.update({
    where: { id: fileId },
    data: { currentStageId: newStageId }
  })

  await prisma.fileStage.create({
    data: {
      fileId,
      stageId: newStageId,
      status: 'In Progress',
      date: new Date()
    }
  })

  logger.stage(fileId, newStageId, 'Advanced to')
  logger.info('STAGE', 'Stage update complete', {
    fileId,
    from: oldStage?.currentStageId,
    to: newStageId
  })
}
```

---

## Summary

The logging system provides:
- ✅ **Automatic cleanup** (prevents huge files)
- ✅ **Size limits** (max 5MB per file)
- ✅ **Development only** (no production overhead)
- ✅ **Easy debugging** (structured JSON)
- ✅ **Claude-friendly** (small, recent, categorized)

Perfect for tracking what's happening in your app without creating massive log files!
