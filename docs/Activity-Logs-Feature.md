# Activity Logs Feature Documentation

## Overview

The Activity Logs feature provides comprehensive audit trail functionality for the Front Desk module, tracking all user activities including file creation, updates, deletions, and views.

## Components

### 1. Database Table

**Location**: `database/migrations/create-activity-logs-table.sql`

**Table Schema**:
```sql
CREATE TABLE activity_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  companyId INT NOT NULL,
  action VARCHAR(50) NOT NULL,
  module VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  ipAddress VARCHAR(45) NULL,
  userAgent TEXT NULL,
  metadata JSON NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE,

  INDEX idx_userId (userId),
  INDEX idx_companyId (companyId),
  INDEX idx_action (action),
  INDEX idx_module (module),
  INDEX idx_createdAt (createdAt),
  INDEX idx_company_created (companyId, createdAt)
)
```

**Run Migration**:
```bash
mysql -u root -p super_lawyer < database/migrations/create-activity-logs-table.sql
```

### 2. Activity Logger Utility

**Location**: [src/lib/activity-logger.ts](../src/lib/activity-logger.ts)

**Main Functions**:

#### `logActivity(params: LogActivityParams): Promise<void>`
Logs a user activity to the database.

**Parameters**:
```typescript
interface LogActivityParams {
  userId: number
  companyId: number
  action: 'create' | 'update' | 'delete' | 'view' | 'import' | 'export' | 'login' | 'logout'
  module: string // e.g., 'Front Desk', 'Files', 'Clients'
  description: string
  ipAddress?: string | null
  userAgent?: string | null
  metadata?: Record<string, any>
}
```

**Usage Example**:
```typescript
import { logActivity } from '@/lib/activity-logger'

await logActivity({
  userId: session.user.id,
  companyId: user.companyId,
  action: 'create',
  module: 'Front Desk',
  description: 'Created new file SPA-2024-001',
  ipAddress: req.headers.get('x-forwarded-for'),
  userAgent: req.headers.get('user-agent'),
  metadata: {
    fileId: 123,
    refNumber: 'SPA-2024-001',
    fileType: 'SPA'
  }
})
```

#### `getRecentActivities(userId: number, limit?: number): Promise<any[]>`
Retrieves recent activities for a specific user.

#### `getActivityStats(companyId: number): Promise<any>`
Retrieves activity statistics for a company.

#### `cleanOldLogs(days?: number): Promise<number>`
Deletes activity logs older than specified days (default: 90).

### 3. Frontend Page

**Location**: [src/app/dashboard/front-desk/activity-logs/page.tsx](../src/app/dashboard/front-desk/activity-logs/page.tsx)

**Features**:
- Search by user name or description
- Filter by action type (create, update, delete, view, import, export)
- Filter by date range (today, this week, this month, last 30 days, all)
- Pagination (20 items per page)
- Export to CSV
- Real-time refresh
- Color-coded action badges
- Icons for different action types

**Access**: `/dashboard/front-desk/activity-logs`

**Screenshots**:
- Activity logs list with filters
- Action badges with colors
- Export to CSV button

### 4. API Routes

#### GET /api/activity-logs

**Location**: [src/app/api/activity-logs/route.ts](../src/app/api/activity-logs/route.ts)

**Query Parameters**:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `module` - Filter by module (e.g., "Front Desk")
- `action` - Filter by action type (all, create, update, delete, view, import, export)
- `dateRange` - Filter by date range (all, today, week, month, 30days)
- `search` - Search in user names and descriptions

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "userId": 2,
      "userName": "John Doe",
      "action": "create",
      "module": "Front Desk",
      "description": "Created new file SPA-2024-001",
      "ipAddress": "192.168.1.1",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

**RBAC**:
- SuperAdmin: Can view all activity logs across all companies
- Admin/Manager/User: Can only view logs for their own company

#### GET /api/activity-logs/export

**Location**: [src/app/api/activity-logs/export/route.ts](../src/app/api/activity-logs/export/route.ts)

**Query Parameters**: Same as GET /api/activity-logs

**Response**: CSV file download

**CSV Format**:
```csv
ID,User,Action,Module,Description,IP Address,Date & Time
1,"John Doe","create","Front Desk","Created new file SPA-2024-001","192.168.1.1","15/01/2024, 10:30:00 AM"
```

### 5. Sidebar Menu Integration

**Location**: [src/components/common/Sidebar.tsx](../src/components/common/Sidebar.tsx)

**Menu Position**: Positioned below the "History" menu item for User role (Front Desk staff)

**Code** (lines 921-942):
```tsx
{/* Activity Logs - For User role (Front Desk) */}
{matchesSearch('Activity Logs') && (
  <Link
    href="/dashboard/front-desk/activity-logs"
    onClick={handleLinkClick}
    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
      pathname.startsWith('/dashboard/front-desk/activity-logs')
        ? 'bg-gray-800 text-white font-medium'
        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
    } ${isCollapsed ? 'justify-center' : ''}`}
  >
    <span className={pathname.startsWith('/dashboard/front-desk/activity-logs') ? 'text-blue-500' : ''}>
      <FileText size={20} />
    </span>
    {!isCollapsed && <span className="flex-1">Activity Logs</span>}
    {isCollapsed && (
      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
        Activity Logs
      </div>
    )}
  </Link>
)}
```

## Integration with Existing Features

Activity logging has been integrated into the following API routes:

### 1. File Creation
**File**: [src/app/api/files/intake/route.ts](../src/app/api/files/intake/route.ts:361-381)

**Logs when**: New file is created via Front Desk intake form

**Example log**:
```typescript
{
  action: 'create',
  module: 'Front Desk',
  description: 'Created new file SPA-2024-001 (SPA)',
  metadata: {
    fileId: 123,
    refNumber: 'SPA-2024-001',
    fileType: 'SPA',
    clientName: 'John Doe'
  }
}
```

### 2. File Update
**File**: [src/app/api/files/[id]/update/route.ts](../src/app/api/files/[id]/update/route.ts:314-333)

**Logs when**: File information is updated

**Example log**:
```typescript
{
  action: 'update',
  module: 'Front Desk',
  description: 'Updated file SPA-2024-001',
  metadata: {
    fileId: 123,
    refNumber: 'SPA-2024-001',
    updatedFields: ['fileStatus', 'quotationNumber', 'client']
  }
}
```

### 3. File View
**File**: [src/app/api/files/[id]/route.ts](../src/app/api/files/[id]/route.ts:158-177)

**Logs when**: File details are viewed

**Example log**:
```typescript
{
  action: 'view',
  module: 'Front Desk',
  description: 'Viewed file SPA-2024-001',
  metadata: {
    fileId: 123,
    refNumber: 'SPA-2024-001',
    fileType: 'SPA'
  }
}
```

### 4. File Deletion (Soft Delete)
**File**: [src/app/api/files/[id]/route.ts](../src/app/api/files/[id]/route.ts:353-372)

**Logs when**: File is moved to History

**Example log**:
```typescript
{
  action: 'delete',
  module: 'Front Desk',
  description: 'Deleted file SPA-2024-001',
  metadata: {
    fileId: 123,
    refNumber: 'SPA-2024-001',
    fileType: 'SPA'
  }
}
```

## Action Types and Colors

The Activity Logs feature uses color-coded badges for different action types:

| Action | Color | Description |
|--------|-------|-------------|
| create | Green | New file/record created |
| update | Blue | File/record updated |
| delete | Red | File/record deleted |
| view | Gray | File/record viewed |
| import | Purple | Data imported from external source |
| export | Orange | Data exported to CSV/Excel |
| login | Teal | User logged in |
| logout | Slate | User logged out |

## Security Features

### 1. Company Isolation
- Activity logs are isolated by `companyId`
- Users can only see logs from their own company
- SuperAdmin can see all logs across all companies

### 2. IP Address & User Agent Tracking
- IP address is captured from `x-forwarded-for` or `x-real-ip` headers
- User agent string is captured for browser/device identification
- Both are stored but do not fail the request if unavailable

### 3. Error Handling
- Activity logging failures do not break main operations
- Errors are logged to console but requests continue normally
- Wrapped in try-catch to ensure non-blocking behavior

### 4. Performance Optimization
- Indexed columns for fast queries (`userId`, `companyId`, `action`, `module`, `createdAt`)
- Composite index on `(companyId, createdAt)` for company-specific date range queries
- Pagination prevents loading too many records at once

## Data Retention

### Automatic Cleanup
Use the `cleanOldLogs()` function to automatically delete old logs:

```typescript
import { cleanOldLogs } from '@/lib/activity-logger'

// Delete logs older than 90 days
const deletedCount = await cleanOldLogs(90)
console.log(`Deleted ${deletedCount} old activity logs`)
```

### Manual Cleanup SQL
```sql
-- Delete logs older than 90 days
DELETE FROM activity_logs
WHERE createdAt < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- Check logs count before cleanup
SELECT COUNT(*) as total_logs,
       COUNT(CASE WHEN createdAt < DATE_SUB(NOW(), INTERVAL 90 DAY) THEN 1 END) as old_logs
FROM activity_logs;
```

## Future Enhancements

### Planned Features
1. **Real-time Activity Stream**: WebSocket-based live activity feed
2. **Advanced Analytics**: Dashboard with charts and graphs
3. **Activity Alerts**: Notify users of suspicious activities
4. **Export to PDF**: Generate PDF reports of activity logs
5. **Custom Date Range Picker**: More granular date filtering
6. **Activity Categories**: Group activities by category (Files, Clients, etc.)
7. **User Activity Heatmap**: Visualize user activity patterns

### Integration Points
- Login/logout tracking (NextAuth.js integration)
- File import/export tracking (Excel import feature)
- Client creation/update tracking
- Property creation/update tracking
- Financial record changes tracking

## Testing

### Manual Testing Checklist
- [ ] Create a new file → Check activity log appears
- [ ] Update a file → Check activity log appears
- [ ] View a file → Check activity log appears
- [ ] Delete a file → Check activity log appears
- [ ] Filter by action type → Results match filter
- [ ] Filter by date range → Results match date filter
- [ ] Search by user name → Results match search
- [ ] Export to CSV → CSV file downloads correctly
- [ ] Pagination → Navigate through pages
- [ ] Company isolation → Users only see their company logs
- [ ] SuperAdmin view → SuperAdmin sees all logs

### API Testing
```bash
# Get activity logs
curl -X GET "http://localhost:3000/api/activity-logs?page=1&limit=20&module=Front%20Desk"

# Export activity logs
curl -X GET "http://localhost:3000/api/activity-logs/export?action=create" -o activity-logs.csv

# Get recent activities for user
curl -X GET "http://localhost:3000/api/activity-logs?userId=2&limit=10"
```

## Troubleshooting

### Issue: Activity logs not appearing
**Solution**:
1. Check database table exists: `SHOW TABLES LIKE 'activity_logs';`
2. Check indexes: `SHOW INDEX FROM activity_logs;`
3. Check user has `companyId` in session
4. Check console for error messages

### Issue: CSV export not working
**Solution**:
1. Check browser console for errors
2. Verify API route is accessible
3. Check CORS settings if deploying to production
4. Verify file download permissions in browser

### Issue: Performance slow with many logs
**Solution**:
1. Verify indexes are created properly
2. Consider archiving old logs to separate table
3. Increase pagination limit if needed
4. Use more specific filters to reduce result set

## Related Documentation
- [Database Schema](./03-Database-Schema.md)
- [API Routes](./04-API-Routes.md)
- [Frontend Structure](./05-Frontend-Structure.md)
- [RBAC System](../CLAUDE.md#9-role-based-access-control-rbac)
