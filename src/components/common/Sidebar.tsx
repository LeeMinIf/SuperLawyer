'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useSession } from 'next-auth/react';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Only close sidebar on mobile when clicking a link
  const handleLinkClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) { // lg breakpoint
      onClose();
    }
  };

  const getUserInitials = () => {
    if (!session?.user?.name) return 'U';
    return session.user.name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const menuItems: SidebarItem[] = [
    { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { href: '/dashboard/files', label: 'Files', icon: <FolderOpen size={20} /> },
    { href: '/dashboard/clients', label: 'Clients', icon: <Users size={20} /> },
    { href: '/dashboard/property', label: 'Property', icon: <Building2 size={20} /> },
    { href: '/dashboard/financial', label: 'Financial', icon: <DollarSign size={20} /> },
    { href: '/dashboard/stages', label: 'Stages', icon: <ListChecks size={20} /> },
  ];

  const departmentItems: SidebarItem[] = [
    { href: '/dashboard/departments/marketing', label: 'Marketing', icon: <Megaphone size={20} /> },
    { href: '/dashboard/departments/accounts', label: 'Accounts', icon: <Calculator size={20} /> },
    { href: '/dashboard/departments/hr', label: 'HR', icon: <Users2 size={20} /> },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`
          fixed lg:relative top-0 left-0 z-50
          min-h-screen bg-black text-white
          lg:border-r lg:border-gray-800
          transition-all duration-300 ease-in-out overflow-hidden
          ${isOpen ? 'w-full lg:w-64' : 'w-0'}
        `}
        suppressHydrationWarning
      >
        <div className="flex flex-col h-full">
          {/* Mobile Profile Header */}
          <div className="lg:hidden p-6 border-b border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-blue-500 text-white font-semibold text-lg">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">Hello,</p>
                  <p className="text-xs text-gray-400">{session?.user?.name || 'User'}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Main Menu */}
            <div className="mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 px-3">
                Main Menu
              </h2>
              <nav className="space-y-1">
                {menuItems.map((item) => (
                  <Link
                    suppressHydrationWarning
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive(item.href)
                        ? 'bg-white text-black font-medium'
                        : 'text-gray-300 hover:bg-gray-900 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Departments */}
            <div className="mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 px-3">
                Departments
              </h2>
              <nav className="space-y-1">
                {departmentItems.map((item) => (
                  <Link
                    suppressHydrationWarning
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive(item.href)
                        ? 'bg-white text-black font-medium'
                        : 'text-gray-300 hover:bg-gray-900 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Settings */}
            <div>
              <Link
                suppressHydrationWarning
                href="/dashboard/settings"
                onClick={handleLinkClick}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive('/dashboard/settings')
                    ? 'bg-white text-black font-medium'
                    : 'text-gray-300 hover:bg-gray-900 hover:text-white'
                }`}
              >
                <Settings size={20} />
                <span>Settings</span>
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
