# Loading Skeleton Animations

**Last Updated**: December 4, 2025

## Overview

The Super Lawyer System uses skeleton loading animations to provide better UX while data is being fetched. Skeleton screens reduce perceived loading time and create a smoother user experience.

---

## 📦 Components Created

### 1. Base Skeleton Component
**File**: `src/components/ui/skeleton.tsx`

```tsx
import { Skeleton } from "@/components/ui/skeleton"

// Basic usage
<Skeleton className="h-4 w-32" />
```

**Features**:
- Uses Tailwind's `animate-pulse` for smooth animation
- Customizable via className prop
- Gray background (`bg-gray-200`)
- Rounded corners by default

---

## 🎨 Pre-built Skeleton Components

**File**: `src/components/common/LoadingSkeletons.tsx`

### 1. DashboardStatsSkeleton
Shows loading state for dashboard statistics cards.

```tsx
import { DashboardStatsSkeleton } from "@/components/common/LoadingSkeletons"

<DashboardStatsSkeleton />
```

**Use Case**: Dashboard stats (Total Files, Total Clients, Revenue, etc.)

---

### 2. TableRowSkeleton
Shows loading state for table rows.

```tsx
import { TableRowSkeleton } from "@/components/common/LoadingSkeletons"

<table>
  <tbody>
    <TableRowSkeleton rows={10} />
  </tbody>
</table>
```

**Props**:
- `rows` (optional): Number of skeleton rows to display (default: 5)

**Use Case**: File list, Client list tables

---

### 3. ListCardSkeleton
Shows loading state for card-based lists.

```tsx
import { ListCardSkeleton } from "@/components/common/LoadingSkeletons"

<ListCardSkeleton items={5} />
```

**Props**:
- `items` (optional): Number of skeleton cards to display (default: 5)

**Use Case**: Recent files list, notifications

---

### 4. FormSkeleton
Shows loading state for forms.

```tsx
import { FormSkeleton } from "@/components/common/LoadingSkeletons"

<FormSkeleton />
```

**Use Case**: Client form, File form while loading edit data

---

### 5. DetailPageSkeleton
Shows loading state for detail pages.

```tsx
import { DetailPageSkeleton } from "@/components/common/LoadingSkeletons"

<DetailPageSkeleton />
```

**Use Case**: File detail page, Client detail page

---

### 6. DashboardChartSkeleton
Shows loading state for dashboard charts/widgets.

```tsx
import { DashboardChartSkeleton } from "@/components/common/LoadingSkeletons"

<DashboardChartSkeleton />
```

**Use Case**: Files by Type chart, Recent Files widget

---

### 7. PageLoadingSkeleton
Full-page loading skeleton.

```tsx
import { PageLoadingSkeleton } from "@/components/common/LoadingSkeletons"

export default function Loading() {
  return <PageLoadingSkeleton />
}
```

**Use Case**: Default loading.tsx files

---

## 📂 Loading Files Created

Next.js 14 App Router automatically shows `loading.tsx` files while pages are loading.

### 1. Dashboard Loading
**File**: `src/app/dashboard/loading.tsx`

Shows skeleton for:
- Page header
- Stats cards (4 columns)
- File status overview (3 columns)
- Charts section (2 columns)
- User info card

---

### 2. Files Page Loading
**File**: `src/app/dashboard/files/loading.tsx`

Shows skeleton for:
- Page header with "New File" button
- Filter section
- Table with 10 rows
- Pagination

---

### 3. Clients Page Loading
**File**: `src/app/dashboard/clients/loading.tsx`

Shows skeleton for:
- Page header with "New Client" button
- Filter section
- Table with 10 rows
- Pagination

---

### 4. File Detail Loading
**File**: `src/app/dashboard/files/[id]/loading.tsx`

Uses `DetailPageSkeleton` component

---

### 5. Client Detail Loading
**File**: `src/app/dashboard/clients/[id]/loading.tsx`

Uses `DetailPageSkeleton` component

---

## 🎯 Usage Guidelines

### When to Use Skeletons

✅ **DO use skeletons for**:
- Server-side data fetching (async components)
- API calls that take > 200ms
- Page navigation (automatic with loading.tsx)
- Initial page load
- Complex data transformations

❌ **DON'T use skeletons for**:
- Very fast operations (< 100ms)
- Form submissions (use button loading state instead)
- Inline updates (use optimistic UI instead)

---

### Best Practices

1. **Match the Layout**
   - Skeleton should closely match the actual content layout
   - Use same card structure, spacing, and grid layout

2. **Appropriate Sizing**
   - Match the approximate size of real content
   - Don't make skeletons too large or too small

3. **Limit Animation**
   - Use subtle pulse animation (built-in)
   - Avoid jarring movements

4. **Progressive Loading**
   - Show critical content first
   - Less important content can load after

5. **Consistent Styling**
   - Use consistent gray colors (`bg-gray-200`)
   - Match border-radius with actual components

---

## 🔧 Customization

### Creating Custom Skeletons

```tsx
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function MyCustomSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64 mt-2" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
```

---

## 📊 Demo Page

Visit `/dashboard/skeleton-demo` to see all skeleton variants in action.

**Features**:
- Interactive selector to switch between skeleton types
- Live preview of each skeleton
- Code examples for implementation
- Copy-paste ready usage examples

---

## 🚀 Implementation Examples

### Example 1: Page-level Loading

```tsx
// src/app/dashboard/property/loading.tsx
import { PageLoadingSkeleton } from "@/components/common/LoadingSkeletons"

export default function PropertyLoading() {
  return <PageLoadingSkeleton />
}
```

---

### Example 2: Component-level Loading

```tsx
"use client"

import { useState, useEffect } from "react"
import { TableRowSkeleton } from "@/components/common/LoadingSkeletons"

export function FileTable() {
  const [loading, setLoading] = useState(true)
  const [files, setFiles] = useState([])

  useEffect(() => {
    fetchFiles().then(data => {
      setFiles(data)
      setLoading(false)
    })
  }, [])

  return (
    <table>
      <thead>...</thead>
      <tbody>
        {loading ? (
          <TableRowSkeleton rows={10} />
        ) : (
          files.map(file => <FileRow key={file.id} file={file} />)
        )}
      </tbody>
    </table>
  )
}
```

---

### Example 3: Conditional Rendering

```tsx
import { FormSkeleton } from "@/components/common/LoadingSkeletons"

export default async function EditClientPage({ params }) {
  const client = await fetchClient(params.id)

  if (!client) {
    return <FormSkeleton />
  }

  return <ClientForm initialData={client} />
}
```

---

## 🎨 Styling

All skeletons use:
- **Background**: `bg-gray-200`
- **Animation**: `animate-pulse` (Tailwind built-in)
- **Border Radius**: `rounded-md` (default)

To customize globally, update `src/components/ui/skeleton.tsx`:

```tsx
// Change background color
className={cn("animate-pulse rounded-md bg-blue-100", className)}

// Change animation speed (in tailwind.config.ts)
animation: {
  pulse: '2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
}
```

---

## ✅ Benefits

1. **Better Perceived Performance**
   - Users see something immediately
   - Reduces bounce rate during loading

2. **Improved UX**
   - Sets expectations for content structure
   - Reduces layout shift (CLS)

3. **Professional Appearance**
   - Modern loading experience
   - Consistent with industry standards

4. **SEO Benefits**
   - Faster First Contentful Paint (FCP)
   - Better Core Web Vitals scores

---

## 📚 Resources

- [Next.js Loading UI](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming)
- [Tailwind Animations](https://tailwindcss.com/docs/animation#pulse)
- [shadcn/ui Skeleton](https://ui.shadcn.com/docs/components/skeleton)

---

## 🔄 Future Enhancements

Potential improvements:
- [ ] Add shimmer effect (gradient animation)
- [ ] Dark mode skeletons
- [ ] Accessibility improvements (aria-labels)
- [ ] Performance monitoring for loading times
- [ ] A/B testing different skeleton styles
