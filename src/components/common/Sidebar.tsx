'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderOpen,
  Users,
  Building2,
  DollarSign,
  ListChecks,
  Users2,
  Calculator,
  Megaphone,
  Settings,
} from 'lucide-react';

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems: SidebarItem[] = [
    { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { href: '/files', label: 'Files', icon: <FolderOpen size={20} /> },
    { href: '/clients', label: 'Clients', icon: <Users size={20} /> },
    { href: '/property', label: 'Property', icon: <Building2 size={20} /> },
    { href: '/financial', label: 'Financial', icon: <DollarSign size={20} /> },
    { href: '/stages', label: 'Stages', icon: <ListChecks size={20} /> },
  ];

  const departmentItems: SidebarItem[] = [
    { href: '/departments/marketing', label: 'Marketing', icon: <Megaphone size={20} /> },
    { href: '/departments/accounts', label: 'Accounts', icon: <Calculator size={20} /> },
    { href: '/departments/hr', label: 'HR', icon: <Users2 size={20} /> },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen hidden lg:block" suppressHydrationWarning>
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Main Menu</h2>
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <Link
              suppressHydrationWarning
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive(item.href)
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <h2 className="text-lg font-semibold mt-8 mb-4">Departments</h2>
        <nav className="space-y-1">
          {departmentItems.map((item) => (
            <Link
              suppressHydrationWarning
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive(item.href)
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-8">
          <Link
            suppressHydrationWarning
            href="/settings"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              isActive('/settings')
                ? 'bg-gray-700 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <Settings size={20} />
            <span>Settings</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
