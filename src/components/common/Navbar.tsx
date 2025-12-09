'use client';

import { LogOut, User, ChevronLeft, ChevronRight, Menu, Bell, Shield, Users, Building2, BarChart3, FileText, Settings as SettingsIcon } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/theme-toggle';

interface NavbarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export default function Navbar({ isCollapsed, onToggleCollapse, isSidebarOpen, onToggleSidebar }: NavbarProps) {
  const { data: session } = useSession();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  const getUserInitials = () => {
    if (!session?.user?.name) return 'U';
    return session.user.name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const isAdmin = session?.user?.role && ['Admin', 'SuperAdmin'].includes(session.user.role);

  return (
    <nav className="bg-black text-white border-b border-gray-800 sticky top-0 z-40" suppressHydrationWarning>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Sidebar toggle */}
          <div className="flex items-center space-x-2">
            {/* Mobile hamburger menu */}
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-800 transition-colors text-white"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            {/* Desktop toggle - always visible */}
            <button
              onClick={isSidebarOpen ? onToggleCollapse : onToggleSidebar}
              className="hidden lg:block p-2 rounded-lg hover:bg-gray-800 transition-colors text-white"
              aria-label="Toggle sidebar"
            >
              {!isSidebarOpen ? <Menu size={20} /> : isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>

          {/* Right side - Theme, Notifications, Admin & User Menu */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notification Bell */}
            <button className="relative p-2 rounded-lg hover:bg-gray-800 transition-colors text-white">
              <Bell size={20} />
              {/* Notification Badge */}
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            </button>

            {/* Admin Menu - Only for Admin/SuperAdmin */}
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="relative p-2 rounded-lg hover:bg-gray-800 transition-colors text-orange-500 hover:text-orange-400">
                    <Shield size={20} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-white text-gray-900 border border-gray-200" align="end">
                  <DropdownMenuLabel className="font-semibold text-orange-600">
                    Admin Panel
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => router.push('/dashboard/admin/users')}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    <span>User Management</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => router.push('/dashboard/admin/departments')}
                  >
                    <Building2 className="mr-2 h-4 w-4" />
                    <span>Base Department</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => router.push('/dashboard/admin/subscription')}
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Subscription</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => router.push('/dashboard/admin/logs')}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    <span>Activity Logs</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => router.push('/dashboard/admin/analytics')}
                  >
                    <BarChart3 className="mr-2 h-4 w-4" />
                    <span>Analytics</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => router.push('/dashboard/admin/settings')}
                  >
                    <SettingsIcon className="mr-2 h-4 w-4" />
                    <span>System Settings</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="relative h-10 w-10 rounded-full hover:ring-2 hover:ring-gray-700 transition-all">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-white text-black font-semibold">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 bg-white text-gray-900 border border-gray-200" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{session?.user?.name || 'User'}</p>
                    <p className="text-xs leading-none text-gray-500">
                      {session?.user?.email || 'user@example.com'}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer hover:bg-gray-100">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer hover:bg-gray-100 text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}
