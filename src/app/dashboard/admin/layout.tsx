'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Users,
  Building2,
  Shield,
  Settings,
  TrendingUp,
  FileText,
  LayoutDashboard,
} from 'lucide-react';

const adminNavigation = [
  {
    name: 'Dashboard',
    href: '/dashboard/admin',
    icon: LayoutDashboard,
  },
  {
    name: 'Users',
    href: '/dashboard/admin/users',
    icon: Users,
  },
  {
    name: 'Departments',
    href: '/dashboard/admin/departments',
    icon: Building2,
  },
  {
    name: 'Subscription',
    href: '/dashboard/admin/subscription',
    icon: Shield,
  },
  {
    name: 'Analytics',
    href: '/dashboard/admin/analytics',
    icon: TrendingUp,
  },
  {
    name: 'Activity Logs',
    href: '/dashboard/admin/logs',
    icon: FileText,
  },
  {
    name: 'Settings',
    href: '/dashboard/admin/settings',
    icon: Settings,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex gap-8">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 space-y-2">
          <div className="mb-4">
            <h2 className="px-4 text-lg font-semibold tracking-tight">
              Admin Panel
            </h2>
            <p className="px-4 text-sm text-muted-foreground">
              System management
            </p>
          </div>
          <nav className="space-y-1">
            {adminNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <div className="lg:hidden w-full mb-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {adminNavigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
