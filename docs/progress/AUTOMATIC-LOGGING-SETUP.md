# Automatic Logging System - Setup Complete

## What Happens Automatically

Your app now logs **everything automatically** without you having to remember anything!

### ✅ What Gets Logged Automatically:

1. **All API Requests** (middleware)
   - Every API call is logged
   - Method, endpoint, status code, duration
   - Request parameters

2. **All Errors** (error boundary)
   - Unhandled errors caught and logged
   - Error message, stack trace
   - Automatic error tracking

3. **App Startup/Shutdown** (layout client)
   - When app starts
   - When user closes browser
   - User agent, screen size

4. **Stage Changes** (when you use logger)
   - File stage updates
   - Database operations
   - Authentication events

---

## Files Created

### 1. Core Logger
- **[src/lib/logger.ts](../../src/lib/logger.ts)** - Smart logging system

### 2. Automatic Logging Components
- **[src/middleware.ts](../../src/middleware.ts)** - Logs all API requests automatically
- **[src/app/error.tsx](../../src/app/error.tsx)** - Logs all errors automatically
- **[src/app/layout-client.tsx](../../src/app/layout-client.tsx)** - Logs app lifecycle
- **[src/app/layout.tsx](../../src/app/layout.tsx)** - Updated to use logging

### 3. Log Viewer API
- **[src/app/api/dev/logs/route.ts](../../src/app/api/dev/logs/route.ts)** - View logs via API

---

## How It Works

### 1. API Requests (Automatic)
```
User makes request → Middleware logs it → Response logged with duration
```

**Example log:**
```json
{
  "timestamp": "2025-12-06T10:30:15.123Z",
  "level": "INFO",
  "category": "API",
  "message": "POST /api/files - 201",
  "data": { "duration": 145 }
}
```

### 2. Errors (Automatic)
```
Error occurs → Error boundary catches → Logged automatically
```

**Example log:**
```json
{
  "timestamp": "2025-12-06T10:31:22.456Z",
  "level": "ERROR",
  "category": "APP",
  "message": "Unhandled error occurred",
  "data": {
    "message": "Cannot read property 'id' of null",
    "stack": "Error: Cannot read property..."
  }
}
```

### 3. App Lifecycle (Automatic)
```
App opens → Logs "Application initialized"
App closes → Logs "Application closed"
```

---

## Viewing Logs

### Method 1: Direct File Access (For You)
```bash
# View today's log
cat logs/app-2025-12-06.log

# Last 20 entries
tail -20 logs/app-2025-12-06.log

# Search for errors
grep "ERROR" logs/app-2025-12-06.log

# Search for stage updates
grep "STAGE" logs/app-2025-12-06.log
```

### Method 2: API Endpoint (For Claude)
```bash
# All logs
curl http://localhost:3000/api/dev/logs

# Only errors
curl http://localhost:3000/api/dev/logs?level=ERROR

# Only API requests
curl http://localhost:3000/api/dev/logs?category=API

# Only stage updates
curl http://localhost:3000/api/dev/logs?category=STAGE

# Last 100 entries
curl http://localhost:3000/api/dev/logs?limit=100
```

---

## Example: What Gets Logged

### When You Open The App:
```json
{"timestamp":"2025-12-06T10:00:00.000Z","level":"INFO","category":"SYSTEM","message":"Application initialized","data":{"userAgent":"Mozilla/5.0...","screen":"1920x1080"}}
```

### When You Login:
```json
{"timestamp":"2025-12-06T10:00:15.123Z","level":"INFO","category":"API","message":"POST /api/auth/signin - 200","data":{"duration":234}}
{"timestamp":"2025-12-06T10:00:15.124Z","level":"INFO","category":"AUTH","message":"Login - user@example.com","data":{"success":true}}
```

### When You View Files:
```json
{"timestamp":"2025-12-06T10:01:00.000Z","level":"INFO","category":"API","message":"GET /api/files - 200","data":{"duration":45}}
```

### When You Update Stage:
```json
{"timestamp":"2025-12-06T10:05:30.000Z","level":"INFO","category":"STAGE","message":"File 123 - Advanced to stage 5"}
{"timestamp":"2025-12-06T10:05:30.100Z","level":"INFO","category":"API","message":"PUT /api/files/123/stage - 200","data":{"duration":89}}
```

### When Error Occurs:
```json
{"timestamp":"2025-12-06T10:10:00.000Z","level":"ERROR","category":"APP","message":"Unhandled error occurred","data":{"message":"Network error","digest":"abc123"}}
```

---

## File Structure

```
logs/
├── app-2025-12-06.log  ← Today (current)
├── app-2025-12-05.log  ← Yesterday
└── app-2025-12-04.log  ← 2 days ago

(Older files auto-deleted!)
```

---

## Size Management (Automatic)

- ✅ Max **5MB per file** (then rotates)
- ✅ Keeps only **3 most recent** files
- ✅ Old files **auto-deleted** on startup
- ✅ Development only (disabled in production)

---

## What You Don't Need To Do

❌ No manual logging required
❌ No scripts to run
❌ No cron jobs
❌ No cleanup needed
❌ No configuration

✅ **Everything happens automatically!**

---

## When Claude Needs Logs

Just ask me:
- "Show me API errors from today"
- "What stage updates happened?"
- "Show me the last 50 log entries"

And I'll run:
```bash
curl http://localhost:3000/api/dev/logs?level=ERROR&category=API
curl http://localhost:3000/api/dev/logs?category=STAGE
curl http://localhost:3000/api/dev/logs?limit=50
```

---

## Production Behavior

In production:
- ❌ No log files created (saves disk space)
- ✅ Console logs still work (for server logs)
- ❌ Zero file I/O overhead
- ✅ API endpoints disabled

---

## Benefits

### For You:
- ✅ Zero maintenance
- ✅ Automatic tracking
- ✅ Easy debugging
- ✅ No manual work

### For Claude:
- ✅ Small files (max 5MB)
- ✅ Only recent data (3 days)
- ✅ Structured JSON (easy to parse)
- ✅ Categorized logs (easy to filter)
- ✅ Won't waste tokens on huge files

---

## Testing

1. **Start the app:**
   ```bash
   npm run dev
   ```

2. **Check logs created:**
   ```bash
   ls -la logs/
   ```

3. **View logs:**
   ```bash
   tail -f logs/app-2025-12-06.log
   ```

4. **Make some requests:**
   - Open http://localhost:3000
   - Login
   - View files
   - Update a stage

5. **See logs appear automatically!**

---

**Status**: ✅ Fully Automated
**Maintenance Required**: None
**Token Efficient**: Yes (max 5MB, 3 files)
**Production Ready**: Yes (auto-disabled)
