'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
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
  Search,
  Crown,
  Shield,
  BarChart3,
  FileText,
  FileCheck,
  Calendar,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  Upload,
  Download,
  Trash2,
  Activity,
  FileSpreadsheet,
  Receipt,
  CreditCard,
  Wallet,
  BookOpen,
  Scale,
  Gavel,
  ClipboardList,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
}

interface SidebarStats {
  files: number;
  clients: number;
  stages: number;
  history: number;
}

export default function Sidebar({ isOpen, onClose, isCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<SidebarStats>({ files: 0, clients: 0, stages: 0, history: 0 });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const isLoading = status === 'loading';

  // Dropdown state management
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({
    adminPanel: false,
    departments: false,
    superAdmin: false,
    fileManagement: false,
    dataManagement: false,
    frontDesk: false,
    hrDashboard: false,
    marketingDashboard: false,
    accountsDashboard: false,
    courtDeadlines: false,
  });

  // Auto-expand Front Desk for User role on initial load
  useEffect(() => {
    if (session?.user?.role === 'User') {
      setExpandedSections(prev => ({ ...prev, frontDesk: true }));
    }
  }, [session?.user?.role]);

  // Auto-expand all sections when searching
  useEffect(() => {
    if (searchQuery.trim()) {
      setExpandedSections({
        adminPanel: true,
        departments: true,
        superAdmin: true,
        fileManagement: true,
        dataManagement: true,
        frontDesk: true,
        teamManagement: true,
      });
    }
  }, [searchQuery]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Auto-expand sections based on current route
  useEffect(() => {
    if (pathname.startsWith('/dashboard/admin')) {
      setExpandedSections(prev => ({ ...prev, adminPanel: true }));
    }
    if (pathname.startsWith('/dashboard/superadmin')) {
      setExpandedSections(prev => ({ ...prev, superAdmin: true }));
    }
    if (pathname.startsWith('/dashboard/departments')) {
      setExpandedSections(prev => ({ ...prev, departments: true }));
    }
    // Auto-expand File Management
    if (pathname.startsWith('/dashboard/files') || pathname.startsWith('/dashboard/new-file') || pathname.startsWith('/dashboard/stages')) {
      setExpandedSections(prev => ({ ...prev, fileManagement: true }));
    }
    // Auto-expand Data Management
    if (pathname.startsWith('/dashboard/clients') || pathname.startsWith('/dashboard/property') || pathname.startsWith('/dashboard/financial')) {
      setExpandedSections(prev => ({ ...prev, dataManagement: true }));
    }
    // Auto-expand Front Desk
    if (pathname.startsWith('/dashboard/front-desk')) {
      setExpandedSections(prev => ({ ...prev, frontDesk: true }));
    }
    // Auto-expand HR Dashboard
    if (pathname.startsWith('/dashboard/hr')) {
      setExpandedSections(prev => ({ ...prev, hrDashboard: true }));
    }
    // Auto-expand Marketing Dashboard
    if (pathname.startsWith('/dashboard/marketing')) {
      setExpandedSections(prev => ({ ...prev, marketingDashboard: true }));
    }
    // Auto-expand Accounts Dashboard
    if (pathname.startsWith('/dashboard/accounts')) {
      setExpandedSections(prev => ({ ...prev, accountsDashboard: true }));
    }
    // Auto-expand Court & Deadlines
    if (pathname.startsWith('/dashboard/litigation/court')) {
      setExpandedSections(prev => ({ ...prev, courtDeadlines: true }));
    }
  }, [pathname]);

  // Fetch sidebar stats
  useEffect(() => {
    if (session?.user) {
      fetchStats();
    }
  }, [session]);

  // Listen for refresh events (when files are deleted/restored)
  useEffect(() => {
    const handleRefresh = () => {
      fetchStats();
    };

    window.addEventListener('refresh-sidebar-stats', handleRefresh);

    return () => {
      window.removeEventListener('refresh-sidebar-stats', handleRefresh);
    };
  }, [session]);

  async function fetchStats() {
    try {
      const response = await fetch('/api/stats/sidebar');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching sidebar stats:', error);
    }
  }

  // Only close sidebar on mobile when clicking a link
  const handleLinkClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose();
    }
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

  // Get user role and department
  const userRole = session?.user?.role;
  const userDepartment = session?.user?.department;
  const isFrontDesk = userDepartment === 'Front Desk';

  // Helper function to get menu items based on role
  const getMenuItemsByRole = (): SidebarItem[] => {
    // Partner Role - Managing Partner / Boss View
    // Partners need high-level strategic overview, not operational details
    // NO file management, NO data entry, ONLY analytics and insights
    // Main dashboard shows: KPI Cards + Department Performance + Team Accountability
    // Detailed sections moved to separate pages for focused analysis
    if (userRole === 'Partner') {
      return [
        { href: '/dashboard/partner', label: 'Partner Dashboard', icon: <Crown size={20} /> },
        { href: '/dashboard/partner/financial', label: 'Financial Analysis', icon: <DollarSign size={20} /> },
        { href: '/dashboard/partner/risk', label: 'Risk & Compliance', icon: <AlertCircle size={20} /> },
        { href: '/dashboard/partner/marketing', label: 'Marketing & Growth', icon: <TrendingUp size={20} /> },
        { href: '/dashboard/partner/reports', label: 'Board Reports', icon: <FileText size={20} /> },
        { href: '/dashboard', label: 'Company Overview', icon: <LayoutDashboard size={20} /> },
      ];
    }

    // User Role = Front Desk ONLY (Data Entry)
    // Note: All "User" role users are Front Desk staff
    // Front Desk users will have a dropdown menu, so return empty array here
    if (userRole === 'User' || isFrontDesk) {
      return [];
    }

    // PIC Role - Person In Charge / File Handlers
    // PICs can view and update files they're assigned to
    // Property link removed as requested - PICs don't need direct property access
    if (userRole === 'PIC' || userRole === 'PIC Convey') {
      // PIC HR - Uses HR Dashboard Section dropdown (return empty, menu comes from HR section below)
      if (userDepartment === 'HR') {
        return [];
      }

      // PIC Marketing - Uses Marketing Dashboard Section dropdown (return empty, menu comes from Marketing section below)
      if (userDepartment === 'Marketing') {
        return [];
      }

      // PIC Accounts - Uses Accounts Dashboard Section dropdown (return empty, menu comes from Accounts section below)
      if (userDepartment === 'Accounts') {
        return [];
      }

      // PIC Conveyancing/Litigation - Handle files
      return [
        { href: '/dashboard', label: 'My Dashboard', icon: <LayoutDashboard size={20} /> },
        { href: '/dashboard/my-files', label: 'My Files', icon: <FolderOpen size={20} />, badge: stats.files },
        { href: '/dashboard/stages', label: 'Update Stages', icon: <ListChecks size={20} /> },
        { href: '/dashboard/clients', label: 'Clients', icon: <Users size={20} /> },
        { href: '/dashboard/activity-logs', label: 'Activity Logs', icon: <Activity size={20} /> },
        { href: '/dashboard/trash', label: 'History Bin', icon: <Trash2 size={20} /> },
      ];
    }

    // Manager Role - Department-specific menus
    if (userRole === 'Manager') {
      const baseMenu = [
        { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { href: '/dashboard/files', label: 'Files', icon: <FolderOpen size={20} />, badge: stats.files },
        { href: '/dashboard/clients', label: 'Clients', icon: <Users size={20} />, badge: stats.clients },
      ];

      // Department-specific menu items
      switch (userDepartment) {
        case 'Marketing':
          // Marketing Manager uses Marketing Dashboard dropdown section instead
          return baseMenu;

        case 'Accounts':
          // Accounts Manager - Uses Accounts Dashboard Section dropdown (return empty, menu comes from Accounts section below)
          return [];

        case 'Conveyancing':
          return [
            ...baseMenu,
            { href: '/dashboard/property', label: 'Property', icon: <Building2 size={20} /> },
            { href: '/dashboard/stages', label: 'Stages', icon: <ListChecks size={20} />, badge: stats.stages },
            { href: '/dashboard/conveyancing/pic-management', label: 'PIC Management', icon: <Users2 size={20} /> },
            { href: '/dashboard/conveyancing/tracking', label: 'Progress Tracking', icon: <Clock size={20} /> },
            { href: '/dashboard/conveyancing/tat-compliance', label: 'TAT Compliance', icon: <AlertCircle size={20} /> },
            { href: '/dashboard/activity-logs', label: 'Activity Logs', icon: <Activity size={20} /> },
          ];

        case 'Litigation':
          return [
            ...baseMenu,
            { href: '/dashboard/stages', label: 'Case Stages', icon: <ListChecks size={20} />, badge: stats.stages },
            { href: '/dashboard/litigation/pic-management', label: 'PIC Management', icon: <Users2 size={20} /> },
            { href: '/dashboard/litigation/tracking', label: 'Progress Tracking', icon: <Clock size={20} /> },
            { href: '/dashboard/litigation/tat-compliance', label: 'TAT Compliance', icon: <AlertCircle size={20} /> },
            { href: '/dashboard/activity-logs', label: 'Activity Logs', icon: <Activity size={20} /> },
          ];

        case 'HR':
          // HR Manager - Uses HR Dashboard Section dropdown (return empty, menu comes from HR section below)
          return [];

        default:
          // Generic manager menu if department doesn't match
          return [
            ...baseMenu,
            { href: '/dashboard/property', label: 'Property', icon: <Building2 size={20} /> },
            { href: '/dashboard/financial', label: 'Financial', icon: <DollarSign size={20} /> },
            { href: '/dashboard/stages', label: 'Stages', icon: <ListChecks size={20} />, badge: stats.stages },
          ];
      }
    }

    // Admin & SuperAdmin - Full access
    // Note: "New File" is now in File Management dropdown for better organization
    return [
      { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
      { href: '/dashboard/files', label: 'Files', icon: <FolderOpen size={20} />, badge: stats.files },
      { href: '/dashboard/clients', label: 'Clients', icon: <Users size={20} />, badge: stats.clients },
      { href: '/dashboard/property', label: 'Property', icon: <Building2 size={20} /> },
      { href: '/dashboard/financial', label: 'Financial', icon: <DollarSign size={20} /> },
      { href: '/dashboard/stages', label: 'Stages', icon: <ListChecks size={20} />, badge: stats.stages },
    ];
  };

  const menuItems = getMenuItemsByRole();

  // Department items - visible to Admin and SuperAdmin roles only (NOT Manager)
  const departmentItems: SidebarItem[] = (userRole === 'Admin' || userRole === 'SuperAdmin')
    ? [
        { href: '/dashboard/departments/marketing', label: 'Marketing', icon: <Megaphone size={20} /> },
        { href: '/dashboard/departments/conveyancing', label: 'Conveyancing', icon: <Building2 size={20} /> },
        { href: '/dashboard/departments/litigation', label: 'Litigation', icon: <Shield size={20} /> },
        { href: '/dashboard/departments/accounts', label: 'Accounts', icon: <Calculator size={20} /> },
        { href: '/dashboard/departments/hr', label: 'HR', icon: <Users2 size={20} /> },
      ]
    : [];

  // SuperAdmin menu items (includes items from Admin Panel)
  const superAdminItems: SidebarItem[] = [
    { href: '/dashboard/superadmin/users', label: 'User Management', icon: <Shield size={20} /> },
    { href: '/dashboard/superadmin/companies', label: 'Company Management', icon: <Building2 size={20} /> },
    { href: '/dashboard/admin/subscription', label: 'Subscription', icon: <Shield size={20} /> },
    { href: '/dashboard/admin/analytics', label: 'Analytics', icon: <TrendingUp size={20} /> },
    { href: '/dashboard/admin/logs', label: 'Activity Logs', icon: <FileText size={20} /> },
    { href: '/dashboard/admin/law-firms', label: 'Law Firms', icon: <Building2 size={20} /> },
    { href: '/dashboard/superadmin/branches', label: 'Branches', icon: <Building2 size={20} /> },
    { href: '/dashboard/superadmin/ref-config', label: 'Ref Config', icon: <FileText size={20} /> },
  ];

  // Check if user is SuperAdmin
  const isSuperAdmin = session?.user?.role === 'SuperAdmin';

  const isActive = (path: string) => pathname === path;

  // Helper function to check if menu item matches search query
  // Only matches if search query matches the first letter(s) of any word in the label
  const matchesSearch = (label: string) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const words = label.toLowerCase().split(' ');
    return words.some(word => word.startsWith(query));
  };

  // Helper to check if a section has any matching children
  const sectionHasMatches = (labels: string[]) => {
    if (!searchQuery.trim()) return true;
    return labels.some(label => matchesSearch(label));
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50
          h-screen bg-[#1a1a1a] text-white
          lg:border-r lg:border-gray-800
          transition-all duration-300 ease-in-out overflow-hidden
          ${isOpen ? (isCollapsed ? 'w-20' : 'w-full lg:w-64') : 'w-0'}
        `}
        suppressHydrationWarning
      >
        <div className="flex flex-col h-screen">
          {/* Header - Logo & Close - Same height as navbar (h-16) */}
          <div className="h-16 px-4 border-b border-gray-800 flex items-center">
            <div className="flex items-center justify-between w-full">
              {/* Logo */}
              <div className={`flex items-center space-x-3 transition-opacity ${isCollapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xl">SL</span>
                </div>
                <span className="text-lg font-bold whitespace-nowrap">Super Lawyer</span>
              </div>

              {/* Close Button - visible on all devices when not collapsed */}
              {!isCollapsed && (
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
                  aria-label="Close sidebar"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Search - Fixed at top */}
          <div className="p-3 border-b border-gray-800">
            {isCollapsed ? (
              <button className="w-full flex items-center justify-center px-3 py-2.5 rounded-lg transition-all text-gray-400 hover:bg-gray-800 hover:text-white">
                <Search size={20} />
              </button>
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search menu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-gray-800 text-white text-sm rounded-lg border border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-3 sidebar-scroll">

            {/* Main Menu */}
            <div className="mb-6">
              {!isCollapsed && (
                <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3 px-3">
                  Main Menu
                </h2>
              )}

              {/* Loading skeleton while session loads */}
              {isLoading ? (
                <nav className="space-y-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="px-3 py-2.5 rounded-lg bg-gray-800/30 animate-pulse"
                    >
                      <div className="h-5 bg-gray-700 rounded w-3/4"></div>
                    </div>
                  ))}
                </nav>
              ) : (
                <nav className="space-y-1">
                  {/* Dashboard - Always visible (except for Partner, PIC HR, PIC Marketing, Accounts which have their own dashboards) */}
                  {userRole !== 'Partner' &&
                   !(userRole === 'PIC' && (userDepartment === 'HR' || userDepartment === 'Marketing' || userDepartment === 'Accounts')) &&
                   !((userRole === 'Manager') && (userDepartment === 'HR' || userDepartment === 'Accounts')) &&
                   userDepartment !== 'Accounts' &&
                   matchesSearch('Dashboard') && (
                  <Link
                    suppressHydrationWarning
                    href="/dashboard"
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive('/dashboard')
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={isActive('/dashboard') ? 'text-blue-500' : ''}>
                      <LayoutDashboard size={20} />
                    </span>
                    {!isCollapsed && <span className="flex-1">Dashboard</span>}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Dashboard
                      </div>
                    )}
                  </Link>
                )}

                {/* Manager Role - Show organized dropdowns by category */}
                {/* HR, Marketing, and Accounts managers don't need File/Data Management - they have their own dashboards */}
                {userRole === 'Manager' && userDepartment !== 'HR' && userDepartment !== 'Marketing' && userDepartment !== 'Accounts' && (
                  <>
                    {/* File Management Dropdown for Manager */}
                    <button
                      onClick={() => !isCollapsed && toggleSection('fileManagement')}
                      className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                        (pathname.startsWith('/dashboard/files') || pathname.startsWith('/dashboard/stages'))
                          ? 'bg-gray-800 text-white font-medium'
                          : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <span className={(pathname.startsWith('/dashboard/files') || pathname.startsWith('/dashboard/stages')) ? 'text-blue-500' : ''}>
                        <FolderOpen size={20} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">File Management</span>
                          {expandedSections.fileManagement ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                          File Management
                        </div>
                      )}
                    </button>

                    {!isCollapsed && expandedSections.fileManagement && (
                      <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                        <Link
                          href="/dashboard/files"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/files'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <FolderOpen size={16} />
                          <span>All Files</span>
                          {stats.files > 0 && (
                            <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                              {stats.files}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/dashboard/files/assign-pic"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/files/assign-pic'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Users2 size={16} />
                          <span>Assign PIC</span>
                        </Link>
                        <Link
                          href="/dashboard/files/edit-pic"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/files/edit-pic'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Users2 size={16} className="text-orange-500" />
                          <span>Edit PIC</span>
                        </Link>
                        <Link
                          href="/dashboard/stages"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/stages'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <ListChecks size={16} />
                          <span>Stages</span>
                          {stats.stages > 0 && (
                            <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                              {stats.stages}
                            </span>
                          )}
                        </Link>
                      </div>
                    )}

                    {/* Data Management Dropdown for Manager */}
                    <button
                      onClick={() => !isCollapsed && toggleSection('dataManagement')}
                      className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                        (pathname.startsWith('/dashboard/clients') || pathname.startsWith('/dashboard/property'))
                          ? 'bg-gray-800 text-white font-medium'
                          : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <span className={(pathname.startsWith('/dashboard/clients') || pathname.startsWith('/dashboard/property')) ? 'text-blue-500' : ''}>
                        <Users size={20} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">Data Management</span>
                          {expandedSections.dataManagement ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                          Data Management
                        </div>
                      )}
                    </button>

                    {!isCollapsed && expandedSections.dataManagement && (
                      <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                        <Link
                          href="/dashboard/clients"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/clients'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Users size={16} />
                          <span>Clients</span>
                          {stats.clients > 0 && (
                            <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                              {stats.clients}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/dashboard/property"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/property'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Building2 size={16} />
                          <span>Property</span>
                        </Link>
                      </div>
                    )}

                    {/* Team Management Dropdown for Manager Conveyancing */}
                    {userDepartment === 'Conveyancing' && (
                      <>
                        <button
                          onClick={() => !isCollapsed && toggleSection('teamManagement')}
                          className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                            (pathname.startsWith('/dashboard/conveyancing/pic-management') || pathname.startsWith('/dashboard/conveyancing/tracking') || pathname.startsWith('/dashboard/conveyancing/tat-compliance') || pathname.startsWith('/dashboard/conveyancing/pending-approvals'))
                              ? 'bg-gray-800 text-white font-medium'
                              : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                          } ${isCollapsed ? 'justify-center' : ''}`}
                        >
                          <span className={(pathname.startsWith('/dashboard/conveyancing/pic-management') || pathname.startsWith('/dashboard/conveyancing/tracking') || pathname.startsWith('/dashboard/conveyancing/tat-compliance') || pathname.startsWith('/dashboard/conveyancing/pending-approvals')) ? 'text-blue-500' : ''}>
                            <Users2 size={20} />
                          </span>
                          {!isCollapsed && (
                            <>
                              <span className="flex-1 text-left">Team Management</span>
                              {expandedSections.teamManagement ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            </>
                          )}
                          {isCollapsed && (
                            <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                              Team Management
                            </div>
                          )}
                        </button>

                        {!isCollapsed && expandedSections.teamManagement && (
                          <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                            <Link
                              href="/dashboard/conveyancing/pic-management"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/conveyancing/pic-management'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <Users2 size={16} />
                              <span>PIC Management</span>
                            </Link>
                            <Link
                              href="/dashboard/conveyancing/tracking"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/conveyancing/tracking'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <Clock size={16} />
                              <span>Progress Tracking</span>
                            </Link>
                            <Link
                              href="/dashboard/conveyancing/tat-compliance"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/conveyancing/tat-compliance'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <AlertCircle size={16} />
                              <span>TAT Compliance</span>
                            </Link>
                            <Link
                              href="/dashboard/conveyancing/pending-approvals"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/conveyancing/pending-approvals'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <FileCheck size={16} />
                              <span>Pending Approvals</span>
                            </Link>
                          </div>
                        )}
                      </>
                    )}

                    {/* Team Management Dropdown for Manager Litigation */}
                    {userDepartment === 'Litigation' && (
                      <>
                        <button
                          onClick={() => !isCollapsed && toggleSection('teamManagementLitigation')}
                          className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                            (pathname.startsWith('/dashboard/litigation/pic-management') || pathname.startsWith('/dashboard/litigation/tracking') || pathname.startsWith('/dashboard/litigation/tat-compliance') || pathname.startsWith('/dashboard/litigation/pending-approvals'))
                              ? 'bg-gray-800 text-white font-medium'
                              : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                          } ${isCollapsed ? 'justify-center' : ''}`}
                        >
                          <span className={(pathname.startsWith('/dashboard/litigation/pic-management') || pathname.startsWith('/dashboard/litigation/tracking') || pathname.startsWith('/dashboard/litigation/tat-compliance') || pathname.startsWith('/dashboard/litigation/pending-approvals')) ? 'text-red-500' : ''}>
                            <Shield size={20} />
                          </span>
                          {!isCollapsed && (
                            <>
                              <span className="flex-1 text-left">Team Management</span>
                              {expandedSections.teamManagementLitigation ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            </>
                          )}
                          {isCollapsed && (
                            <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                              Team Management
                            </div>
                          )}
                        </button>

                        {!isCollapsed && expandedSections.teamManagementLitigation && (
                          <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                            <Link
                              href="/dashboard/litigation/pic-management"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/litigation/pic-management'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <Users2 size={16} />
                              <span>PIC Management</span>
                            </Link>
                            <Link
                              href="/dashboard/litigation/tracking"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/litigation/tracking'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <Clock size={16} />
                              <span>Progress Tracking</span>
                            </Link>
                            <Link
                              href="/dashboard/litigation/tat-compliance"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/litigation/tat-compliance'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <AlertCircle size={16} />
                              <span>TAT Compliance</span>
                            </Link>
                            <Link
                              href="/dashboard/litigation/pending-approvals"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/litigation/pending-approvals'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <FileCheck size={16} />
                              <span>Pending Approvals</span>
                            </Link>
                          </div>
                        )}
                      </>
                    )}

                    {/* Court & Deadlines Dropdown for Litigation users */}
                    {userDepartment === 'Litigation' && matchesSearch('Court') && (
                      <>
                        <button
                          onClick={() => !isCollapsed && toggleSection('courtDeadlines')}
                          className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                            (pathname.startsWith('/dashboard/litigation/court'))
                              ? 'bg-gray-800 text-white font-medium'
                              : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                          } ${isCollapsed ? 'justify-center' : ''}`}
                        >
                          <span className={(pathname.startsWith('/dashboard/litigation/court')) ? 'text-red-500' : ''}>
                            <Scale size={20} />
                          </span>
                          {!isCollapsed && (
                            <>
                              <span className="flex-1 text-left">Court & Deadlines</span>
                              {expandedSections.courtDeadlines ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            </>
                          )}
                          {isCollapsed && (
                            <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                              Court & Deadlines
                            </div>
                          )}
                        </button>

                        {!isCollapsed && expandedSections.courtDeadlines && (
                          <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                            <Link
                              href="/dashboard/litigation/court-calendar"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/litigation/court-calendar'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <Calendar size={16} />
                              <span>Court Calendar</span>
                            </Link>
                            <Link
                              href="/dashboard/litigation/court-dates"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/litigation/court-dates'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <Gavel size={16} />
                              <span>All Court Dates</span>
                            </Link>
                            <Link
                              href="/dashboard/litigation/court-dates/new"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/litigation/court-dates/new'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <Calendar size={16} />
                              <span>Add Court Date</span>
                            </Link>
                          </div>
                        )}
                      </>
                    )}

                    {/* Activity Logs - For Manager Conveyancing AND PIC Convey */}
                    {userDepartment === 'Conveyancing' && (userRole === 'Manager' || userRole === 'PIC Convey') && matchesSearch('Activity Logs') && (
                      <Link
                        href="/dashboard/activity-logs"
                        onClick={handleLinkClick}
                        className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                          pathname.startsWith('/dashboard/activity-logs')
                            ? 'bg-gray-800 text-white font-medium'
                            : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                        } ${isCollapsed ? 'justify-center' : ''}`}
                      >
                        <span className={pathname.startsWith('/dashboard/activity-logs') ? 'text-blue-500' : ''}>
                          <Activity size={20} />
                        </span>
                        {!isCollapsed && <span className="flex-1">Activity Logs</span>}
                        {isCollapsed && (
                          <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                            Activity Logs
                          </div>
                        )}
                      </Link>
                    )}

                    {/* Payment Requests - For Manager Litigation & Conveyancing */}
                    {userRole === 'Manager' && (userDepartment === 'Litigation' || userDepartment === 'Conveyancing') && matchesSearch('Payment Request') && (
                      <Link
                        href="/dashboard/payment-requests"
                        onClick={handleLinkClick}
                        className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                          pathname.startsWith('/dashboard/payment-requests')
                            ? 'bg-gray-800 text-white font-medium'
                            : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                        } ${isCollapsed ? 'justify-center' : ''}`}
                      >
                        <span className={pathname.startsWith('/dashboard/payment-requests') ? 'text-green-500' : ''}>
                          <Receipt size={20} />
                        </span>
                        {!isCollapsed && <span className="flex-1">Payment Requests</span>}
                        {isCollapsed && (
                          <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                            Payment Requests
                          </div>
                        )}
                      </Link>
                    )}

                    {/* Activity Logs - For Manager Litigation AND PIC Litigation */}
                    {userDepartment === 'Litigation' && (userRole === 'Manager' || userRole === 'PIC') && matchesSearch('Activity Logs') && (
                      <Link
                        href="/dashboard/activity-logs"
                        onClick={handleLinkClick}
                        className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                          pathname.startsWith('/dashboard/activity-logs')
                            ? 'bg-gray-800 text-white font-medium'
                            : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                        } ${isCollapsed ? 'justify-center' : ''}`}
                      >
                        <span className={pathname.startsWith('/dashboard/activity-logs') ? 'text-red-500' : ''}>
                          <Activity size={20} />
                        </span>
                        {!isCollapsed && <span className="flex-1">Activity Logs</span>}
                        {isCollapsed && (
                          <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                            Activity Logs
                          </div>
                        )}
                      </Link>
                    )}
                  </>
                )}

                {/* Front Desk Dropdown - ONLY for User role */}
                {(userRole === 'User' || isFrontDesk) && (
                  <>
                    <button
                      onClick={() => !isCollapsed && toggleSection('frontDesk')}
                      className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                        pathname.startsWith('/dashboard/front-desk')
                          ? 'bg-gray-800 text-white font-medium'
                          : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <span className={pathname.startsWith('/dashboard/front-desk') ? 'text-blue-500' : ''}>
                        <FileText size={20} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">Front Desk</span>
                          {expandedSections.frontDesk ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                          Front Desk
                        </div>
                      )}
                    </button>

                    {!isCollapsed && expandedSections.frontDesk && (
                      <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                        <Link
                          href="/dashboard/front-desk-intake"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/front-desk-intake'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <FileText size={16} />
                          <span>New File Intake</span>
                        </Link>
                        <Link
                          href="/dashboard/front-desk/import"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/front-desk/import'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Upload size={16} />
                          <span>Import CSV</span>
                        </Link>
                        <Link
                          href="/dashboard/front-desk/export"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/front-desk/export'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Download size={16} />
                          <span>Export CSV</span>
                        </Link>
                        <Link
                          href="/dashboard/files"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/files'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <FolderOpen size={16} />
                          <span>View All Files</span>
                          {stats.files > 0 && (
                            <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                              {stats.files}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/dashboard/front-desk/draft-files"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/front-desk/draft-files'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <ClipboardList size={16} />
                          <span>Draft Files</span>
                        </Link>
                      </div>
                    )}
                  </>
                )}

                {/* Partner Role - Render Partner-specific menu items */}
                {userRole === 'Partner' && menuItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive(item.href)
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={isActive(item.href) ? 'text-blue-500' : ''}>
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="flex-1">{item.label}</span>}
                    {item.badge && item.badge > 0 && !isCollapsed && (
                      <span className="px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        {item.label}
                      </div>
                    )}
                  </Link>
                ))}

                {/* PIC HR Role - Render HR-specific menu items */}
                {userRole === 'PIC' && userDepartment === 'HR' && menuItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive(item.href) || pathname.startsWith(item.href)
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={isActive(item.href) || pathname.startsWith(item.href) ? 'text-orange-500' : ''}>
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="flex-1">{item.label}</span>}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        {item.label}
                      </div>
                    )}
                  </Link>
                ))}

                {/* PIC Marketing Role - Render Marketing-specific menu items */}
                {userRole === 'PIC' && userDepartment === 'Marketing' && menuItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive(item.href) || pathname.startsWith(item.href)
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={isActive(item.href) || pathname.startsWith(item.href) ? 'text-green-500' : ''}>
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="flex-1">{item.label}</span>}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        {item.label}
                      </div>
                    )}
                  </Link>
                ))}

                {/* Manager HR Role - Render HR-specific menu items */}
                {userRole === 'Manager' && userDepartment === 'HR' && menuItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive(item.href)
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={isActive(item.href) ? 'text-blue-500' : ''}>
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="flex-1">{item.label}</span>}
                    {item.badge && item.badge > 0 && !isCollapsed && (
                      <span className="px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        {item.label}
                      </div>
                    )}
                  </Link>
                ))}

                {/* File Management Dropdown - Hide for Manager, User, Partner, SuperAdmin, and PIC HR/Marketing/Accounts */}
                {userRole !== 'User' && userRole !== 'Manager' && userRole !== 'Partner' && userRole !== 'SuperAdmin' &&
                 !(userRole === 'PIC' && (userDepartment === 'HR' || userDepartment === 'Marketing' || userDepartment === 'Accounts')) &&
                 userDepartment !== 'Accounts' &&
                 sectionHasMatches(['All Files', 'My Files', 'New File', 'Stages', 'Update Stages', 'Stage List']) && (
                  <>
                    <button
                      onClick={() => !isCollapsed && toggleSection('fileManagement')}
                      className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                        (pathname.startsWith('/dashboard/files') || pathname.startsWith('/dashboard/new-file') || pathname.startsWith('/dashboard/stages') || pathname.startsWith('/dashboard/my-files') || pathname.startsWith('/dashboard/update-stages'))
                          ? 'bg-gray-800 text-white font-medium'
                          : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <span className={(pathname.startsWith('/dashboard/files') || pathname.startsWith('/dashboard/new-file') || pathname.startsWith('/dashboard/stages') || pathname.startsWith('/dashboard/my-files') || pathname.startsWith('/dashboard/update-stages')) ? 'text-blue-500' : ''}>
                        <FolderOpen size={20} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">File Management</span>
                          {expandedSections.fileManagement ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                          File Management
                        </div>
                      )}
                    </button>

                    {!isCollapsed && expandedSections.fileManagement && (
                      <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                        {/* PIC Role - Show My Files, Update Stages, and View Stages (read-only) */}
                        {userRole === 'PIC' ? (
                          <>
                            {matchesSearch('My Files') && (
                              <Link
                                href="/dashboard/my-files"
                                onClick={handleLinkClick}
                                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                  pathname === '/dashboard/my-files'
                                    ? 'bg-gray-800/50 text-white'
                                    : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                                }`}
                              >
                                <FolderOpen size={16} />
                                <span>My Files</span>
                                {stats.files > 0 && (
                                  <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                                    {stats.files}
                                  </span>
                                )}
                              </Link>
                            )}
                            {matchesSearch('Update Stages') && (
                              <Link
                                href="/dashboard/update-stages"
                                onClick={handleLinkClick}
                                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                  pathname === '/dashboard/update-stages'
                                    ? 'bg-gray-800/50 text-white'
                                    : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                                }`}
                              >
                                <ListChecks size={16} />
                                <span>Update Stages</span>
                              </Link>
                            )}
                            {matchesSearch('Stage List') && (
                              <Link
                                href="/dashboard/stages"
                                onClick={handleLinkClick}
                                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                  pathname === '/dashboard/stages'
                                    ? 'bg-gray-800/50 text-white'
                                    : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                                }`}
                                title="View available stages (read-only)"
                              >
                                <ListChecks size={16} />
                                <span>Stage List</span>
                                <span className="ml-auto text-xs text-gray-500">(View)</span>
                              </Link>
                            )}
                          </>
                        ) : (
                          <>
                            {/* Non-PIC Roles - Show All Files, New File (Admin/SuperAdmin only), Stages */}
                            <Link
                              href="/dashboard/files"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/files'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <FolderOpen size={16} />
                              <span>All Files</span>
                              {stats.files > 0 && (
                                <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                                  {stats.files}
                                </span>
                              )}
                            </Link>
                            <Link
                              href="/dashboard/stages"
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                                pathname === '/dashboard/stages'
                                  ? 'bg-gray-800/50 text-white'
                                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                              }`}
                            >
                              <ListChecks size={16} />
                              <span>Stages</span>
                              {stats.stages > 0 && (
                                <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                                  {stats.stages}
                                </span>
                              )}
                            </Link>
                          </>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* Activity Logs & History Bin - For User role (Front Desk) */}
                {userRole === 'User' && (
                  <>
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

                    {/* History Bin - For User role (Front Desk) */}
                    {matchesSearch('History Bin') && (
                      <Link
                        href="/dashboard/trash"
                        onClick={handleLinkClick}
                        className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                          pathname.startsWith('/dashboard/trash')
                            ? 'bg-gray-800 text-white font-medium'
                            : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                        } ${isCollapsed ? 'justify-center' : ''}`}
                      >
                        <span className={pathname.startsWith('/dashboard/trash') ? 'text-red-500' : ''}>
                          <Trash2 size={20} />
                        </span>
                        {!isCollapsed && (
                          <>
                            <span className="flex-1">History Bin</span>
                            {stats.history > 0 && (
                              <span className="px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                                {stats.history}
                              </span>
                            )}
                          </>
                        )}
                        {isCollapsed && (
                          <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                            History Bin {stats.history > 0 ? `(${stats.history})` : ''}
                          </div>
                        )}
                      </Link>
                    )}
                  </>
                )}

                {/* Data Management Dropdown - Show for Admin, PIC Conveyancing, PIC Litigation, and User (Front Desk) */}
                {/* Front Desk (User role) & PIC Conveyancing can see Property */}
                {(userRole === 'Admin' || userRole === 'User' ||
                  (userRole === 'PIC' && (userDepartment === 'Conveyancing' || userDepartment === 'Litigation'))) &&
                 sectionHasMatches(['Clients', 'Property']) && (
                  <>
                    <button
                      onClick={() => !isCollapsed && toggleSection('dataManagement')}
                      className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                        (pathname.startsWith('/dashboard/clients') || pathname.startsWith('/dashboard/property'))
                          ? 'bg-gray-800 text-white font-medium'
                          : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <span className={(pathname.startsWith('/dashboard/clients') || pathname.startsWith('/dashboard/property')) ? 'text-blue-500' : ''}>
                        <Users size={20} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">Data Management</span>
                          {expandedSections.dataManagement ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                          Data Management
                        </div>
                      )}
                    </button>

                    {!isCollapsed && expandedSections.dataManagement && (
                      <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                        {matchesSearch('Clients') && (
                          <Link
                            href="/dashboard/clients"
                            onClick={handleLinkClick}
                            className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                              pathname === '/dashboard/clients'
                                ? 'bg-gray-800/50 text-white'
                                : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                            }`}
                          >
                            <Users size={16} />
                            <span>Clients</span>
                            {stats.clients > 0 && (
                              <span className="ml-auto px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                                {stats.clients}
                              </span>
                            )}
                          </Link>
                        )}
                        {/* Property link - Show for Front Desk (User), PIC Conveyancing, Admin */}
                        {(userRole === 'User' || userRole === 'Admin' || (userRole === 'PIC' && userDepartment === 'Conveyancing')) && matchesSearch('Property') && (
                          <Link
                            href="/dashboard/property"
                            onClick={handleLinkClick}
                            className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                              pathname === '/dashboard/property'
                                ? 'bg-gray-800/50 text-white'
                                : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                            }`}
                          >
                            <Building2 size={16} />
                            <span>Property</span>
                          </Link>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* Quotation - For PIC Conveyancing and PIC Litigation */}
                {(userRole === 'PIC' && (userDepartment === 'Conveyancing' || userDepartment === 'Litigation')) &&
                 matchesSearch('Quotation') && (
                  <Link
                    href="/dashboard/accounts/quotations"
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      pathname === '/dashboard/accounts/quotations'
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname === '/dashboard/accounts/quotations' ? 'text-emerald-500' : ''}>
                      <FileText size={20} />
                    </span>
                    {!isCollapsed && <span className="flex-1">Quotation</span>}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Quotation
                      </div>
                    )}
                  </Link>
                )}

                {/* Court & Deadlines Dropdown for PIC Litigation */}
                {(userRole === 'PIC') && userDepartment === 'Litigation' && matchesSearch('Court') && (
                  <>
                    <button
                      onClick={() => !isCollapsed && toggleSection('courtDeadlines')}
                      className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                        (pathname.startsWith('/dashboard/litigation/court'))
                          ? 'bg-gray-800 text-white font-medium'
                          : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <span className={(pathname.startsWith('/dashboard/litigation/court')) ? 'text-red-500' : ''}>
                        <Scale size={20} />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">Court & Deadlines</span>
                          {expandedSections.courtDeadlines ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                          Court & Deadlines
                        </div>
                      )}
                    </button>

                    {!isCollapsed && expandedSections.courtDeadlines && (
                      <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                        <Link
                          href="/dashboard/litigation/court-calendar"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/litigation/court-calendar'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Calendar size={16} />
                          <span>Court Calendar</span>
                        </Link>
                        <Link
                          href="/dashboard/litigation/court-dates"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/litigation/court-dates'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Gavel size={16} />
                          <span>All Court Dates</span>
                        </Link>
                        <Link
                          href="/dashboard/litigation/court-dates/new"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/litigation/court-dates/new'
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <Calendar size={16} />
                          <span>Add Court Date</span>
                        </Link>
                      </div>
                    )}
                  </>
                )}

                {/* Payment Requests Link - For PIC role */}
                {userRole === 'PIC' &&
                 (userDepartment === 'Litigation' || userDepartment === 'Conveyancing') &&
                 matchesSearch('Payment Request') && (
                  <Link
                    href="/dashboard/payment-requests"
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      pathname.startsWith('/dashboard/payment-requests')
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/payment-requests') ? 'text-green-500' : ''}>
                      <Receipt size={20} />
                    </span>
                    {!isCollapsed && <span className="flex-1">Payment Requests</span>}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Payment Requests
                      </div>
                    )}
                  </Link>
                )}

                {/* Activity Logs Link - For PIC role (except HR, Marketing, Accounts who have their own sections) */}
                {(userRole === 'PIC' || userRole === 'PIC Convey') &&
                 userDepartment !== 'HR' && userDepartment !== 'Marketing' && userDepartment !== 'Accounts' &&
                 matchesSearch('Activity Logs') && (
                  <Link
                    href="/dashboard/activity-logs"
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      pathname.startsWith('/dashboard/activity-logs')
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/activity-logs') ? 'text-blue-500' : ''}>
                      <Activity size={20} />
                    </span>
                    {!isCollapsed && <span className="flex-1">Activity Logs</span>}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Activity Logs
                      </div>
                    )}
                  </Link>
                )}

                {/* History Bin Link - For PIC role (except HR, Marketing, Accounts who have their own sections) */}
                {(userRole === 'PIC' || userRole === 'PIC Convey') &&
                 userDepartment !== 'HR' && userDepartment !== 'Marketing' && userDepartment !== 'Accounts' &&
                 matchesSearch('History') && (
                  <Link
                    href="/dashboard/trash"
                    onClick={handleLinkClick}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                      pathname.startsWith('/dashboard/trash')
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/trash') ? 'text-red-500' : ''}>
                      <Trash2 size={20} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1">History Bin</span>
                        {stats.history > 0 && (
                          <span className="px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                            {stats.history}
                          </span>
                        )}
                      </>
                    )}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        History Bin {stats.history > 0 ? `(${stats.history})` : ''}
                      </div>
                    )}
                  </Link>
                )}

              </nav>
              )}
            </div>

            {/* Admin Panel Section - Collapsible Dropdown (Admin Only, NOT SuperAdmin) */}
            {userRole === 'Admin' && sectionHasMatches(['Users', 'Departments', 'Subscription', 'Analytics', 'Logs', 'Ref Config']) && (
              <div className="mb-6">
                {!isCollapsed && (
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-orange-500 mb-3 px-3">
                    🔧 Admin Panel
                  </h2>
                )}
                {isCollapsed && (
                  <div className="h-px bg-orange-800 my-3"></div>
                )}
                <nav className="space-y-1">
                  {/* Admin Panel Dropdown Trigger */}
                  <button
                    onClick={() => !isCollapsed && toggleSection('adminPanel')}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                      pathname.startsWith('/dashboard/admin')
                        ? 'bg-orange-900/50 text-white font-medium'
                        : 'text-gray-400 hover:bg-orange-900/20 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/admin') ? 'text-orange-400' : ''}>
                      <Shield size={20} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">Admin Panel</span>
                        {expandedSections.adminPanel ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </>
                    )}

                    {/* Tooltip for collapsed mode */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-orange-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Admin Panel
                      </div>
                    )}
                  </button>

                  {/* Admin Panel Dropdown Items */}
                  {!isCollapsed && expandedSections.adminPanel && (
                    <div className="ml-6 space-y-1 border-l border-orange-800/30 pl-3">
                      {matchesSearch('Users') && (
                        <Link
                          href="/dashboard/admin/users"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/admin/users'
                              ? 'bg-orange-900/30 text-white'
                              : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                          }`}
                        >
                          <Users size={16} />
                          <span>Users</span>
                        </Link>
                      )}
                      {matchesSearch('Departments') && (
                        <Link
                          href="/dashboard/admin/departments"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/admin/departments'
                              ? 'bg-orange-900/30 text-white'
                              : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                          }`}
                        >
                          <Building2 size={16} />
                          <span>Departments</span>
                        </Link>
                      )}
                      {matchesSearch('Subscription') && (
                        <Link
                          href="/dashboard/admin/subscription"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/admin/subscription'
                              ? 'bg-orange-900/30 text-white'
                              : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                          }`}
                        >
                          <Shield size={16} />
                          <span>Subscription</span>
                        </Link>
                      )}
                      {matchesSearch('Analytics') && (
                        <Link
                          href="/dashboard/admin/analytics"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/admin/analytics'
                              ? 'bg-orange-900/30 text-white'
                              : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                          }`}
                        >
                          <TrendingUp size={16} />
                          <span>Analytics</span>
                        </Link>
                      )}
                      {matchesSearch('Logs') && (
                        <Link
                          href="/dashboard/admin/logs"
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            pathname === '/dashboard/admin/logs'
                              ? 'bg-orange-900/30 text-white'
                              : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                          }`}
                        >
                          <FileText size={16} />
                          <span>Activity Logs</span>
                        </Link>
                      )}
                      <Link
                        href="/dashboard/admin/law-firms"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/admin/law-firms'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <Building2 size={16} />
                        <span>Law Firms</span>
                      </Link>
                      <Link
                        href="/dashboard/admin/branches"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/admin/branches'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <Building2 size={16} />
                        <span>Branches</span>
                      </Link>
                      <Link
                        href="/dashboard/admin/ref-config"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/admin/ref-config'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <FileText size={16} />
                        <span>Ref Config</span>
                      </Link>
                      <Link
                        href="/dashboard/admin/settings"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/admin/settings'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <Settings size={16} />
                        <span>Settings</span>
                      </Link>
                    </div>
                  )}
                </nav>
              </div>
            )}

            {/* SuperAdmin Section - Collapsible Dropdown */}
            {isSuperAdmin && (
              <div className="mb-6">
                {!isCollapsed && (
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-purple-500 mb-3 px-3">
                    🔐 SuperAdmin
                  </h2>
                )}
                {isCollapsed && (
                  <div className="h-px bg-purple-800 my-3"></div>
                )}
                <nav className="space-y-1">
                  {/* SuperAdmin Dropdown Trigger */}
                  <button
                    onClick={() => !isCollapsed && toggleSection('superAdmin')}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                      pathname.startsWith('/dashboard/superadmin')
                        ? 'bg-purple-900/50 text-white font-medium'
                        : 'text-gray-400 hover:bg-purple-900/20 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/superadmin') ? 'text-purple-400' : ''}>
                      <Crown size={20} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">SuperAdmin</span>
                        {expandedSections.superAdmin ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </>
                    )}

                    {/* Tooltip for collapsed mode */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-purple-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        SuperAdmin
                      </div>
                    )}
                  </button>

                  {/* SuperAdmin Dropdown Items */}
                  {!isCollapsed && expandedSections.superAdmin && (
                    <div className="ml-6 space-y-1 border-l border-purple-800/30 pl-3">
                      {superAdminItems.map((item) => (
                        <Link
                          suppressHydrationWarning
                          key={item.href}
                          href={item.href}
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            isActive(item.href)
                              ? 'bg-purple-900/30 text-white'
                              : 'text-gray-400 hover:bg-purple-900/10 hover:text-white'
                          }`}
                        >
                          <span className="w-4">{item.icon}</span>
                          <span>{item.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </nav>
              </div>
            )}

            {/* HR Dashboard Section - For Admin, SuperAdmin, and HR department (Manager & PIC) */}
            {(userRole === 'Admin' || userRole === 'SuperAdmin' || userDepartment === 'HR') && (
              <div className="mb-6">
                {!isCollapsed && (
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-orange-500 mb-3 px-3">
                    👥 HR Dashboard
                  </h2>
                )}
                {isCollapsed && (
                  <div className="h-px bg-orange-800 my-3"></div>
                )}
                <nav className="space-y-1">
                  <button
                    onClick={() => !isCollapsed && toggleSection('hrDashboard')}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                      pathname.startsWith('/dashboard/hr')
                        ? 'bg-orange-900/50 text-white font-medium'
                        : 'text-gray-400 hover:bg-orange-900/20 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/hr') ? 'text-orange-400' : ''}>
                      <Users2 size={20} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">HR Dashboard</span>
                        {expandedSections.hrDashboard ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </>
                    )}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-orange-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        HR Dashboard
                      </div>
                    )}
                  </button>

                  {!isCollapsed && expandedSections.hrDashboard && (
                    <div className="ml-6 space-y-1 border-l border-orange-800/30 pl-3">
                      <Link
                        href="/dashboard/hr/overview"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/hr/overview'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <BarChart3 size={16} />
                        <span>Overview</span>
                      </Link>
                      <Link
                        href="/dashboard/hr/active-staff"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/hr/active-staff'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <Users2 size={16} />
                        <span>Active Staff</span>
                      </Link>
                      <Link
                        href="/dashboard/hr/performance"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/hr/performance'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <TrendingUp size={16} />
                        <span>Staff Performance</span>
                      </Link>
                      <Link
                        href="/dashboard/activity-logs"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/activity-logs'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <FileText size={16} />
                        <span>Activity Logs</span>
                      </Link>
                      <Link
                        href="/dashboard/hr/department-performance"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/hr/department-performance'
                            ? 'bg-orange-900/30 text-white'
                            : 'text-gray-400 hover:bg-orange-900/10 hover:text-white'
                        }`}
                      >
                        <BarChart3 size={16} />
                        <span>Department Performance</span>
                      </Link>
                    </div>
                  )}
                </nav>
              </div>
            )}

            {/* Marketing Dashboard Section */}
            {(userRole === 'Admin' || userRole === 'SuperAdmin' || userDepartment === 'Marketing') && (
              <div className="mb-6">
                {!isCollapsed && (
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-purple-500 mb-3 px-3">
                    📊 Marketing Dashboard
                  </h2>
                )}
                {isCollapsed && (
                  <div className="h-px bg-purple-800 my-3"></div>
                )}
                <nav className="space-y-1">
                  <button
                    onClick={() => !isCollapsed && toggleSection('marketingDashboard')}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                      pathname.startsWith('/dashboard/marketing')
                        ? 'bg-purple-900/50 text-white font-medium'
                        : 'text-gray-400 hover:bg-purple-900/20 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/marketing') ? 'text-purple-400' : ''}>
                      <Megaphone size={20} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">Marketing</span>
                        {expandedSections.marketingDashboard ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </>
                    )}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-purple-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Marketing
                      </div>
                    )}
                  </button>

                  {!isCollapsed && expandedSections.marketingDashboard && (
                    <div className="ml-6 space-y-1 border-l border-purple-800/30 pl-3">
                      <Link
                        href="/dashboard/marketing/performance"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/marketing/performance'
                            ? 'bg-purple-900/30 text-white'
                            : 'text-gray-400 hover:bg-purple-900/10 hover:text-white'
                        }`}
                      >
                        <BarChart3 size={16} />
                        <span>Performance</span>
                      </Link>
                      <Link
                        href="/dashboard/marketing/import"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/marketing/import'
                            ? 'bg-purple-900/30 text-white'
                            : 'text-gray-400 hover:bg-purple-900/10 hover:text-white'
                        }`}
                      >
                        <FileSpreadsheet size={16} />
                        <span>Import Data</span>
                      </Link>
                      <Link
                        href="/dashboard/marketing/agencies"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/marketing/agencies'
                            ? 'bg-purple-900/30 text-white'
                            : 'text-gray-400 hover:bg-purple-900/10 hover:text-white'
                        }`}
                      >
                        <Building2 size={16} />
                        <span>Agencies</span>
                      </Link>
                      <Link
                        href="/dashboard/marketing/agents"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/marketing/agents'
                            ? 'bg-purple-900/30 text-white'
                            : 'text-gray-400 hover:bg-purple-900/10 hover:text-white'
                        }`}
                      >
                        <Users2 size={16} />
                        <span>Agents</span>
                      </Link>
                      <Link
                        href="/dashboard/marketing/challenges"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/marketing/challenges'
                            ? 'bg-purple-900/30 text-white'
                            : 'text-gray-400 hover:bg-purple-900/10 hover:text-white'
                        }`}
                      >
                        <TrendingUp size={16} />
                        <span>Challenges</span>
                      </Link>
                    </div>
                  )}
                </nav>
              </div>
            )}

            {/* Accounts Dashboard Section - For Admin, SuperAdmin, and Accounts department (Manager & PIC) */}
            {(userRole === 'Admin' || userRole === 'SuperAdmin' || userDepartment === 'Accounts') && (
              <div className="mb-6">
                {!isCollapsed && (
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-500 mb-3 px-3">
                    💰 Accounts Dashboard
                  </h2>
                )}
                {isCollapsed && (
                  <div className="h-px bg-emerald-800 my-3"></div>
                )}
                <nav className="space-y-1">
                  <button
                    onClick={() => !isCollapsed && toggleSection('accountsDashboard')}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                      pathname.startsWith('/dashboard/accounts')
                        ? 'bg-emerald-900/50 text-white font-medium'
                        : 'text-gray-400 hover:bg-emerald-900/20 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/accounts') ? 'text-emerald-400' : ''}>
                      <Calculator size={20} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">Accounts</span>
                        {expandedSections.accountsDashboard ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </>
                    )}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-emerald-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Accounts
                      </div>
                    )}
                  </button>

                  {!isCollapsed && expandedSections.accountsDashboard && (
                    <div className="ml-6 space-y-1 border-l border-emerald-800/30 pl-3">
                      <Link
                        href="/dashboard/accounts/overview"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/overview'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <BarChart3 size={16} />
                        <span>Overview</span>
                      </Link>
                      <Link
                        href="/dashboard/files"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/files'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <FolderOpen size={16} />
                        <span>All Files</span>
                      </Link>
                      <Link
                        href="/dashboard/payment-requests"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname.startsWith('/dashboard/payment-requests')
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <Receipt size={16} />
                        <span>Payment Requests</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/quotations"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/quotations'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <FileText size={16} />
                        <span>Quotation</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/invoices"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/invoices'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <Receipt size={16} />
                        <span>Invoice</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/receipts"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/receipts'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <FileCheck size={16} />
                        <span>Receipt</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/trust-account"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/trust-account'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <Wallet size={16} />
                        <span>Trust Account</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/office-account"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/office-account'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <Building2 size={16} />
                        <span>Office Account</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/client-ledger"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/client-ledger'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <BookOpen size={16} />
                        <span>Client Ledger</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/cashflow"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/cashflow'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <TrendingUp size={16} />
                        <span>Cashflow Report</span>
                      </Link>
                      <Link
                        href="/dashboard/accounts/manage-bill-listing"
                        onClick={handleLinkClick}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          pathname === '/dashboard/accounts/manage-bill-listing'
                            ? 'bg-emerald-900/30 text-white'
                            : 'text-gray-400 hover:bg-emerald-900/10 hover:text-white'
                        }`}
                      >
                        <Settings size={16} />
                        <span>Manage Bill Listing</span>
                      </Link>
                    </div>
                  )}
                </nav>
              </div>
            )}

            {/* Departments - Collapsible Dropdown */}
            {departmentItems.length > 0 && (
              <div className="mb-6">
                {!isCollapsed && (
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3 px-3">
                    Departments
                  </h2>
                )}
                {isCollapsed && (
                  <div className="h-px bg-gray-800 my-3"></div>
                )}
                <nav className="space-y-1">
                  {/* Departments Dropdown Trigger */}
                  <button
                    onClick={() => !isCollapsed && toggleSection('departments')}
                    className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all w-full ${
                      pathname.startsWith('/dashboard/departments')
                        ? 'bg-gray-800 text-white font-medium'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <span className={pathname.startsWith('/dashboard/departments') ? 'text-blue-500' : ''}>
                      <Building2 size={20} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">Departments</span>
                        {expandedSections.departments ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </>
                    )}

                    {/* Tooltip for collapsed mode */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        Departments
                      </div>
                    )}
                  </button>

                  {/* Departments Dropdown Items */}
                  {!isCollapsed && expandedSections.departments && (
                    <div className="ml-6 space-y-1 border-l border-gray-700/30 pl-3">
                      {departmentItems.map((item) => (
                        <Link
                          suppressHydrationWarning
                          key={item.href}
                          href={item.href}
                          onClick={handleLinkClick}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                            isActive(item.href)
                              ? 'bg-gray-800/50 text-white'
                              : 'text-gray-400 hover:bg-gray-800/30 hover:text-white'
                          }`}
                        >
                          <span className="w-4">{item.icon}</span>
                          <span>{item.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </nav>
              </div>
            )}

            {/* History Bin - For Admin and Manager roles ONLY (PIC roles use the one in main menu) */}
            {(userRole === 'Admin' || userRole === 'Manager') && matchesSearch('History Bin') && (
              <div className="mb-3">
                <Link
                  suppressHydrationWarning
                  href="/dashboard/trash"
                  onClick={handleLinkClick}
                  className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                    pathname === '/dashboard/trash'
                      ? 'bg-gray-800 text-white font-medium'
                      : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                  } ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <span className={pathname === '/dashboard/trash' ? 'text-red-500' : ''}>
                    <Trash2 size={20} />
                  </span>
                  {!isCollapsed && <span className="flex-1">History Bin</span>}

                  {/* Tooltip for collapsed mode */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                      History Bin
                    </div>
                  )}
                </Link>
              </div>
            )}

            {/* Settings - Show for all roles */}
            {!isLoading && matchesSearch('Settings') && (
              <div>
                {!isCollapsed && isCollapsed && (
                  <div className="h-px bg-gray-800 my-3"></div>
                )}
                <Link
                  suppressHydrationWarning
                  href={isSuperAdmin ? "/dashboard/superadmin/settings" : "/dashboard/settings"}
                  onClick={handleLinkClick}
                  className={`group relative flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                    (isSuperAdmin && pathname === '/dashboard/superadmin/settings') || (!isSuperAdmin && pathname === '/dashboard/settings')
                      ? 'bg-gray-800 text-white font-medium'
                      : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                  } ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <span className={(isSuperAdmin && pathname === '/dashboard/superadmin/settings') || (!isSuperAdmin && pathname === '/dashboard/settings') ? 'text-purple-500' : ''}>
                    <Settings size={20} />
                  </span>
                  {!isCollapsed && <span className="flex-1">Settings</span>}

                  {/* Tooltip for collapsed mode */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                      Settings
                    </div>
                  )}
                </Link>
              </div>
            )}
          </div>

          {/* User Profile at Bottom */}
          {!isCollapsed && (
            <div className="p-4 border-t border-gray-800">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10">
                  {session?.user?.profilePicture && (
                    <AvatarImage src={session.user.profilePicture} alt={session.user.name || 'User'} />
                  )}
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{session?.user?.name || 'User'}</p>
                  <div className="flex items-center gap-2">
                    <p className={`text-xs truncate ${
                      userRole === 'SuperAdmin' ? 'text-purple-400' :
                      userRole === 'Admin' ? 'text-blue-400' :
                      userRole === 'Manager' ? 'text-green-400' :
                      userRole === 'PIC' ? 'text-yellow-400' :
                      'text-gray-400'
                    }`}>
                      {session?.user?.role}
                    </p>
                    {userDepartment && userDepartment !== 'Admin' && (
                      <span className="text-xs text-gray-500">• {userDepartment}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Collapsed User Icon */}
          {isCollapsed && (
            <div className="p-4 border-t border-gray-800 flex justify-center">
              <Avatar className="h-10 w-10">
                {session?.user?.profilePicture && (
                  <AvatarImage src={session.user.profilePicture} alt={session.user.name || 'User'} />
                )}
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
                  {getUserInitials()}
                </AvatarFallback>
              </Avatar>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
