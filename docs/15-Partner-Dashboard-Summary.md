# Partner (Managing Partner) Dashboard - Implementation Summary

**Date**: 2026-01-08
**Purpose**: Create a read-only, firm-wide dashboard for Managing Partners/Bosses
**Status**: Planning Complete - Ready for Implementation

---

## 🎯 Key Changes

### 1. NEW ROLE: "Partner"
Adding a 6th role to the system between Admin and Manager:

**Current Roles**: SuperAdmin, Admin, Manager, PIC, User (5 roles)
**New Roles**: SuperAdmin, Admin, **Partner**, Manager, PIC, User (6 roles)

### 2. Partner Role Permissions

**CAN DO** ✅:
- View ALL departments (firm-wide visibility)
- View ALL file types (SPA, LOAN, POT, POC, Litigation, Developer)
- View KPIs, financial metrics, performance reports
- Download board reports (PDF)
- Monitor risks and compliance (read-only)
- View team accountability (Manager/Admin performance)

**CANNOT DO** ❌:
- Edit files, stages, or financial data
- Manage users or roles
- Set KPI thresholds
- Assign PICs or tasks
- Any operational/administrative actions

**Key Attributes**:
- `role = 'Partner'`
- `departmentId = NULL` (no department assignment)
- `companyId = [their company]` (company-scoped visibility)

---

## 📊 Dashboard Features

### 1. Firm Health Overview (8 KPIs)
- Total Active Files
- Files at Risk (overdue/stalled)
- Monthly Revenue (collected)
- Outstanding Fees
- Cash Flow (4 ageing buckets: 0-30, 31-60, 61-90, >90 days)
- Completion Rate (%)
- Average TAT (Turnaround Time)
- Trend indicators (↑↓ vs last month)

### 2. Department Performance Snapshot
Table showing per department:
- Active Files count
- Completed This Month count
- Avg TAT (days)
- Overdue Files count
- Revenue Generated (RM)
- Outstanding Amount (RM)
- Status Badge (🟢 Green / 🟡 Amber / 🔴 Red)

**Color Logic**:
- 🟢 Green: avgTAT ≤ 30 days, overdueFiles = 0
- 🟡 Amber: avgTAT 31-60 days, overdueFiles 1-5
- 🔴 Red: avgTAT > 60 days, overdueFiles > 5

### 3. Partner/Manager Accountability
Shows Manager/Admin performance:
- Manager Name
- Department
- Files Under Supervision
- Overdue Count
- Completion Rate (%)
- Revenue Handled (RM)

### 4. Financial Control Panel
- Cash flow bar chart (ageing buckets)
- Collection Rate (% collected vs billed)
- Top 10 Unpaid Files table (refNumber, client, amount, ageing)

### 5. Risk & Compliance Monitor
Auto-generated alerts (max 20):
- Files exceeding SLA/TAT (>90 days)
- Inactive files (>30 days no updates)
- High-value files without progress (>RM 50,000)
- Critical deadlines (within 7 days)

### 6. Marketing & Growth Summary
- Total Files from Marketing (YTD)
- Total Value Generated
- Top Agency/Introducer
- ROI metrics (future enhancement)

### 7. Board Reports (One-Click PDF Export)
- Monthly Firm Performance Summary
- Department Scorecard
- Financial Summary
- Risk & Compliance Report

---

## 🛠️ Implementation Phases

### Phase 0: Foundation (0.5 day)
Add "Partner" role to system:
1. Update database schema comment
2. Add sample Partner user to seed data
3. Update `src/lib/rbac.ts` - Add `isPartner()` function
4. Update dashboard routing - Add Partner redirect
5. Update TypeScript types

**Files**:
- `database/adin_database/schema-adin.sql`
- `database/adin_database/seed-adin.sql`
- `src/lib/rbac.ts`
- `src/app/dashboard/page.tsx`
- `src/types/user.ts`

### Phase 1: Core KPIs (2 days)
Build Partner dashboard with 8 KPI cards:
1. API endpoint `/api/stats/partner/route.ts`
2. Dashboard page `/dashboard/partner/page.tsx`
3. KPI cards component

**Files**:
- `src/app/api/stats/partner/route.ts`
- `src/app/dashboard/partner/page.tsx`
- `src/components/dashboard/partner/FirmHealthKPIs.tsx`

### Phase 2: Department & Team (1.5 days)
Add department and team tables:
1. Department performance API
2. Team accountability API
3. Table components

**Files**:
- `src/app/api/stats/partner-department-performance/route.ts`
- `src/app/api/stats/partner-team-accountability/route.ts`
- `src/components/dashboard/partner/DepartmentPerformanceTable.tsx`
- `src/components/dashboard/partner/TeamAccountabilityTable.tsx`

### Phase 3: Financial Panel (1 day)
Add financial insights:
1. Install Recharts: `npm install recharts`
2. Financial breakdown API
3. Chart components

**Files**:
- `src/app/api/stats/partner-financial-breakdown/route.ts`
- `src/components/dashboard/partner/FinancialControlPanel.tsx`
- `package.json`

### Phase 4: Risk & Marketing (1 day)
Add risk alerts and marketing summary:
1. Risk alerts API
2. Marketing summary API
3. Widget components

**Files**:
- `src/app/api/stats/partner-risk-alerts/route.ts`
- `src/app/api/stats/partner-marketing-summary/route.ts`
- `src/components/dashboard/partner/RiskComplianceMonitor.tsx`
- `src/components/dashboard/partner/MarketingGrowthSummary.tsx`

### Phase 5: Board Reports (1.5 days)
Add PDF export:
1. Install Puppeteer: `npm install puppeteer`
2. Report generation API
3. Report pages

**Files**:
- `src/components/dashboard/partner/BoardReports.tsx`
- `src/app/dashboard/partner/reports/page.tsx`
- `src/app/dashboard/partner/reports/[reportType]/page.tsx`
- `src/app/api/reports/partner/[reportType]/route.ts`
- `package.json`

### Phase 6: Mobile & Polish (1 day)
- Mobile responsiveness testing
- Loading states (Skeleton components)
- Error handling
- Performance optimization

### Phase 7: Performance (0.5 day)
- Add database indexes
- API caching headers
- Query optimization

**Total**: ~9 days

---

## 📁 File Structure

```
src/
├── app/
│   ├── dashboard/
│   │   ├── partner/                    # 🆕 NEW
│   │   │   ├── page.tsx               # Partner dashboard
│   │   │   └── reports/
│   │   │       ├── page.tsx           # Reports list
│   │   │       └── [reportType]/
│   │   │           └── page.tsx       # Report preview
│   │   └── page.tsx                   # 🔄 ADD PARTNER REDIRECT
│   └── api/
│       ├── stats/
│       │   ├── partner/               # 🆕 NEW
│       │   │   └── route.ts           # Main Partner stats
│       │   ├── partner-department-performance/  # 🆕 NEW
│       │   ├── partner-team-accountability/     # 🆕 NEW
│       │   ├── partner-financial-breakdown/     # 🆕 NEW
│       │   ├── partner-risk-alerts/             # 🆕 NEW
│       │   └── partner-marketing-summary/       # 🆕 NEW
│       └── reports/
│           └── partner/
│               └── [reportType]/
│                   └── route.ts       # PDF generation
├── components/
│   └── dashboard/
│       └── partner/                   # 🆕 NEW
│           ├── FirmHealthKPIs.tsx
│           ├── DepartmentPerformanceTable.tsx
│           ├── TeamAccountabilityTable.tsx
│           ├── FinancialControlPanel.tsx
│           ├── RiskComplianceMonitor.tsx
│           ├── MarketingGrowthSummary.tsx
│           └── BoardReports.tsx
├── lib/
│   └── rbac.ts                        # 🔄 ADD isPartner()
└── types/
    └── user.ts                        # 🔄 ADD 'Partner' TO ROLE TYPE

database/
└── adin_database/
    ├── schema-adin.sql                # 🔄 UPDATE COMMENT
    ├── seed-adin.sql                  # 🔄 ADD SAMPLE PARTNER
    └── indexes.sql                    # 🆕 NEW (performance)
```

**Legend**:
- 🆕 NEW = Create new file/folder
- 🔄 MODIFY = Update existing file

---

## 🔐 RBAC Implementation

### Authorization Pattern

```typescript
// All Partner API endpoints use this pattern
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const session = await auth()

  // Check role
  if (!session?.user?.role || !['Partner', 'Admin', 'SuperAdmin'].includes(session.user.role)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized - Partner access required" },
      { status: 403 }
    )
  }

  // Partner sees only their company data
  const companyId = Number(session.user.companyId)

  // NO department filtering (firm-wide view)
  // NO file type filtering (Partner sees ALL types)

  // ... queries
}
```

### RBAC Utilities Update

```typescript
// src/lib/rbac.ts

export function isPartner(session: Session | null): boolean {
  return session?.user?.role === "Partner"
}

export function canViewAllFiles(session: Session | null): boolean {
  // Partner can view all files in their company
  if (isSuperAdmin(session) || isAdmin(session) || isPartner(session)) return true
  // ... existing code
}
```

---

## 📊 Key SQL Queries

### 1. Total Active Files
```sql
SELECT COUNT(*) as totalActiveFiles
FROM files
INNER JOIN clients ON files.clientId = clients.id
WHERE clients.companyId = ?
  AND files.deletedAt IS NULL
  AND files.fileStatus IN ('Active', 'In Progress', 'Pending')
```

### 2. Files at Risk
```sql
SELECT COUNT(DISTINCT files.id) as filesAtRisk
FROM files
INNER JOIN clients ON files.clientId = clients.id
LEFT JOIN file_stages ON files.id = file_stages.fileId
LEFT JOIN financials ON files.financialId = financials.id
WHERE clients.companyId = ?
  AND files.deletedAt IS NULL
  AND files.fileStatus NOT IN ('Completed', 'Cancelled')
  AND (
    file_stages.status = 'Overdue'
    OR files.updatedAt < DATE_SUB(NOW(), INTERVAL 30 DAY)
    OR (financials.totalQuotation > 50000 AND files.currentStageId IS NULL)
  )
```

### 3. Cash Flow by Ageing
```sql
SELECT
  SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) <= 30 THEN financials.balanceUnpaid ELSE 0 END) as outstanding_0_30,
  SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) BETWEEN 31 AND 60 THEN financials.balanceUnpaid ELSE 0 END) as outstanding_31_60,
  SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) BETWEEN 61 AND 90 THEN financials.balanceUnpaid ELSE 0 END) as outstanding_61_90,
  SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) > 90 THEN financials.balanceUnpaid ELSE 0 END) as outstanding_90_plus
FROM files
INNER JOIN clients ON files.clientId = clients.id
LEFT JOIN financials ON files.financialId = financials.id
WHERE clients.companyId = ?
  AND files.deletedAt IS NULL
  AND financials.balanceUnpaid > 0
```

### 4. Department Performance
```sql
SELECT
  files.department,
  COUNT(*) as activeFiles,
  SUM(CASE WHEN files.fileStatus = 'Completed' AND MONTH(files.completionDate) = MONTH(NOW()) THEN 1 ELSE 0 END) as completedThisMonth,
  AVG(CASE WHEN files.fileStatus = 'Completed' THEN DATEDIFF(files.completionDate, files.dof) ELSE NULL END) as avgTAT,
  SUM(CASE WHEN fs.status = 'Overdue' THEN 1 ELSE 0 END) as overdueFiles,
  COALESCE(SUM(financials.paidToDate), 0) as revenueGenerated,
  COALESCE(SUM(financials.balanceUnpaid), 0) as outstandingAmount
FROM files
INNER JOIN clients ON files.clientId = clients.id
LEFT JOIN financials ON files.financialId = financials.id
LEFT JOIN file_stages fs ON files.id = fs.fileId
WHERE clients.companyId = ?
  AND files.deletedAt IS NULL
  AND files.department IS NOT NULL
GROUP BY files.department
ORDER BY activeFiles DESC
```

---

## 🎨 UI Components

### KPI Card Pattern
```tsx
<Card>
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-sm font-medium">Total Active Files</CardTitle>
    <TrendingUp className="h-4 w-4 text-green-500" />
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold">
      <AnimatedNumber value={totalActiveFiles} duration={2000} />
    </div>
    <p className="text-xs text-muted-foreground flex items-center gap-1">
      <ArrowUp className="h-3 w-3 text-green-500" />
      <span className="text-green-500">+5.2%</span> vs last month
    </p>
  </CardContent>
</Card>
```

### Color-Coded Table
```tsx
function getStatusColor(avgTAT: number, overdueFiles: number) {
  if (avgTAT > 60 || overdueFiles > 5) return "destructive"  // Red
  if (avgTAT > 30 || overdueFiles > 0) return "warning"      // Amber
  return "success"                                            // Green
}

<Badge variant={getStatusColor(row.avgTAT, row.overdueFiles)}>
  {getStatusColor(row.avgTAT, row.overdueFiles) === "success" ? "✓" : "!"}
</Badge>
```

---

## 📦 Dependencies to Install

```bash
# Phase 3: Charts
npm install recharts

# Phase 5: PDF Generation
npm install puppeteer

# Optional: Date utilities
npm install date-fns
```

---

## 🗄️ Database Indexes (Performance)

```sql
-- Optimize Partner dashboard queries
CREATE INDEX idx_files_status_company ON files(fileStatus, clientId);
CREATE INDEX idx_files_updated_company ON files(updatedAt, clientId);
CREATE INDEX idx_files_dof_completion ON files(dof, completionDate);
CREATE INDEX idx_financials_balance_updated ON financials(balanceUnpaid, updatedAt);
CREATE INDEX idx_file_stages_status_file ON file_stages(status, fileId);
CREATE INDEX idx_file_stages_completed ON file_stages(completedDate, fileId);
```

---

## ✅ Success Metrics

### Technical KPIs
- ✅ Dashboard loads in <2 seconds
- ✅ All queries complete in <500ms each
- ✅ Mobile responsive (Lighthouse score 95+)
- ✅ Zero console errors

### Business KPIs
- ✅ Partner can answer "Is the firm healthy?" in <30 seconds
- ✅ Can identify top 3 risks immediately upon login
- ✅ Can export board report with 1 click

---

## 📝 Implementation Checklist

### Phase 0 - Foundation
- [ ] Update database schema comment
- [ ] Add sample Partner user to seed data
- [ ] Add `isPartner()` function to RBAC
- [ ] Add Partner redirect in main dashboard
- [ ] Update TypeScript role types

### Phase 1 - Core Dashboard
- [ ] Create `/api/stats/partner` endpoint
- [ ] Create `/dashboard/partner` page
- [ ] Create FirmHealthKPIs component
- [ ] Test with real data

### Phase 2 - Tables
- [ ] Create department performance API
- [ ] Create team accountability API
- [ ] Create DepartmentPerformanceTable component
- [ ] Create TeamAccountabilityTable component

### Phase 3 - Financial
- [ ] Install Recharts
- [ ] Create financial breakdown API
- [ ] Create FinancialControlPanel component
- [ ] Test charts on mobile

### Phase 4 - Risk & Marketing
- [ ] Create risk alerts API
- [ ] Create marketing summary API
- [ ] Create RiskComplianceMonitor component
- [ ] Create MarketingGrowthSummary component

### Phase 5 - Reports
- [ ] Install Puppeteer
- [ ] Create report generation API
- [ ] Create BoardReports component
- [ ] Test PDF download

### Phase 6 - Polish
- [ ] Mobile responsiveness testing
- [ ] Add loading states
- [ ] Add error handling
- [ ] Performance optimization

### Phase 7 - Performance
- [ ] Add database indexes
- [ ] API caching headers
- [ ] Query optimization

---

## 🚀 Next Steps

1. **Review this plan** with the team
2. **Confirm requirements** (especially KPI thresholds and alert criteria)
3. **Begin Phase 0** (add Partner role to system)
4. **Implement phases 1-7** sequentially
5. **Test with real Adin data**
6. **Deploy to production**

---

**For detailed implementation instructions, see**:
- Full Plan: `C:\Users\60111\.claude\plans\vivid-scribbling-pony.md`
- Tech Stack: `docs/01-Tech-Stack.md`
- Database Schema: `database/adin_database/schema-adin.sql`
- RBAC Guide: `docs/14-Folder-Structure-By-Role.md`

---

**END OF SUMMARY**
