'use client';

import { LogOut, User, ChevronLeft, ChevronRight, Menu, Bell, Settings } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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

  const handleNotificationClick = () => {
    router.push('/dashboard/notifications');
  };

  const handleProfileClick = () => {
    router.push('/dashboard/profile');
  };

  const handleSettingsClick = () => {
    router.push('/dashboard/settings');
  };

  const getUserInitials = () => {
    if (!session?.user?.name) return 'U';
    const nameParts = session.user.name.trim().split(' ').filter(n => n.length > 0);
    if (nameParts.length === 0) return 'U';
    if (nameParts.length === 1) return nameParts[0][0].toUpperCase();

    const firstInitial = nameParts[0][0];
    const lastInitial = nameParts[nameParts.length - 1][0];
    return (firstInitial + lastInitial).toUpperCase();
  };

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

          {/* Right side - Theme, Notifications & User Menu */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notification Bell */}
            <Button
              variant="outline"
              size="icon"
              onClick={handleNotificationClick}
              className="relative w-9 h-9 cursor-pointer transition-all duration-200 hover:scale-110 hover:bg-primary hover:text-primary-foreground hover:border-primary"
              aria-label="View notifications"
            >
              <Bell className="h-4 w-4" />
              {/* Notification Badge */}
              <span className="absolute top-0.5 right-0.5 h-2 w-2 bg-red-500 rounded-full"></span>
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="relative h-10 w-10 rounded-full hover:ring-2 hover:ring-gray-700 transition-all cursor-pointer">
                  <Avatar className="h-10 w-10">
                    {session?.user?.profilePicture && (
                      <AvatarImage src={session.user.profilePicture} alt={session.user.name || 'User'} />
                    )}
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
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
                <DropdownMenuItem onClick={handleProfileClick} className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>View Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleSettingsClick} className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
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
