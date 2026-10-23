'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebar } from './sidebar-context';
import { logoutAction } from '@/app/actions/auth-actions';
import {
  LayoutDashboard,
  Building2,
  Layers,
  Package,
  Boxes,
  Receipt,
  ShoppingCart,
  CreditCard,
  Users2,
  HardHat,
  Calculator,
  BookOpen,
  FileSpreadsheet,
  FileText,
  FileCheck2,
  BarChart3,
  Shield,
  Palette,
  Sliders,
  Database,
  HardDrive,
  History,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  PanelLeftClose,
  HelpCircle,
  LogOut,
  User,
  X,
} from 'lucide-react';
import type { UserRole } from '@/lib/auth/types';

interface SidebarProps {
  appName?: string;
  logoUrl?: string | null;
  userRole?: UserRole;
  className?: string;
}

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

interface NavSection {
  id: string;
  title: string;
  icon: React.ElementType;
  items: NavItem[];
  adminOnly?: boolean;
}

export function Sidebar({
  appName = 'Bricky',
  logoUrl,
  userRole = 'viewer',
  className,
}: SidebarProps) {
  const pathname = usePathname();
  const {
    isCollapsed,
    toggleCollapse,
    isMobileOpen,
    closeMobile,
  } = useSidebar();

  // Industry Standard Accordion: exactly ONE open at a time; null = all closed by default
  const [openSectionId, setOpenSectionId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Restore sidebar scroll position if available
  useEffect(() => {
    if (typeof window !== 'undefined' && navRef.current) {
      const savedScroll = sessionStorage.getItem('bricky_sidebar_scroll');
      if (savedScroll) {
        navRef.current.scrollTop = Number(savedScroll);
      }
    }
  }, []);

  const handleNavScroll = (e: React.UIEvent<HTMLElement>) => {
    sessionStorage.setItem('bricky_sidebar_scroll', String(e.currentTarget.scrollTop));
  };

  // Single Accordion Toggle: clicking open section closes it; clicking another closes prev and opens new
  const toggleSection = (id: string) => {
    setOpenSectionId((prev) => (prev === id ? null : id));
  };

  const sections: NavSection[] = [
    {
      id: 'construction',
      title: 'Construction',
      icon: Building2,
      items: [
        { title: 'Projects', href: '/projects', icon: Building2 },
        { title: 'Phases', href: '/phases', icon: Layers },
        { title: 'Materials', href: '/materials', icon: Package },
        { title: 'Inventory', href: '/inventory', icon: Boxes },
      ],
    },
    {
      id: 'financials',
      title: 'Financials',
      icon: Receipt,
      items: [
        { title: 'Expenses', href: '/expenses', icon: Receipt },
        { title: 'Purchases', href: '/purchases', icon: ShoppingCart },
        { title: 'Payments', href: '/payments', icon: CreditCard },
        { title: 'Suppliers', href: '/suppliers', icon: Users2 },
        { title: 'Contractors', href: '/contractors', icon: HardHat },
        { title: 'Budgets', href: '/budgets', icon: Calculator },
      ],
    },
    {
      id: 'accounting',
      title: 'Accounting',
      icon: BookOpen,
      items: [
        { title: 'Chart of Accounts', href: '/accounting/accounts', icon: BookOpen },
        { title: 'Journal Entries', href: '/accounting/journals', icon: FileSpreadsheet },
        { title: 'General Ledger', href: '/accounting/ledger', icon: FileText },
        { title: 'Trial Balance', href: '/accounting/trial-balance', icon: FileCheck2 },
      ],
    },
    {
      id: 'intelligence',
      title: 'Reports & Analytics',
      icon: BarChart3,
      items: [
        { title: 'Analytics', href: '/reports', icon: BarChart3 },
      ],
    },
    {
      id: 'admin',
      title: 'Administration',
      icon: Shield,
      adminOnly: true,
      items: [
        { title: 'Status', href: '/admin', icon: Shield, roles: ['super_admin', 'admin'] },
        { title: 'Users', href: '/admin/users', icon: Users2, roles: ['super_admin', 'admin'] },
        { title: 'Branding', href: '/admin/branding', icon: Palette, roles: ['super_admin', 'admin'] },
        { title: 'Settings', href: '/admin/settings', icon: Sliders, roles: ['super_admin', 'admin'] },
        { title: 'Database', href: '/admin/database', icon: Database, roles: ['super_admin', 'admin'] },
        { title: 'Storage', href: '/admin/storage', icon: HardDrive, roles: ['super_admin', 'admin'] },
        { title: 'Audit Logs', href: '/admin/audit-logs', icon: History, roles: ['super_admin', 'admin'] },
      ],
    },
  ];

  const isAdmin = userRole === 'super_admin' || userRole === 'admin';

  // Navigation Links List
  const renderNavList = (isCompact: boolean) => (
    <nav
      ref={navRef}
      onScroll={handleNavScroll}
      aria-label="Main Navigation"
      className="flex-1 overflow-y-auto px-2 py-2.5 space-y-2 select-none"
    >
      {/* 1. Primary Top Direct Link: Dashboard */}
      <div className="relative group">
        <Link
          href="/dashboard"
          onClick={closeMobile}
          aria-current={pathname === '/dashboard' ? 'page' : undefined}
          className={cn(
            'relative flex items-center transition-all duration-150 font-medium',
            isCompact
              ? 'h-8.5 w-8.5 mx-auto justify-center rounded-md'
              : 'h-8 px-2.5 justify-start text-xs rounded-md',
            pathname === '/dashboard'
              ? 'bg-[#7047EB] dark:bg-[#7C55F8] text-white font-semibold shadow-xs'
              : 'text-slate-600 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:text-slate-300 dark:hover:text-[#B4A6F7] dark:hover:bg-[#1A182B]'
          )}
        >
          <div className={cn('flex items-center min-w-0', !isCompact && 'space-x-2.5')}>
            <LayoutDashboard
              className={cn(
                'h-3.5 w-3.5 shrink-0 transition-colors',
                pathname === '/dashboard'
                  ? 'text-white'
                  : 'text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-[#B4A6F7]'
              )}
            />
            {!isCompact && <span className="truncate">Dashboard</span>}
          </div>
        </Link>

        {/* Tooltip in Rail Mode */}
        {isCompact && (
          <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2 z-50 hidden group-hover:flex items-center">
            <div className="rounded-md border border-[#EDE9FE] bg-white px-2 py-1 text-xs font-semibold text-slate-900 shadow-md dark:border-[#222038] dark:bg-[#131221] dark:text-white whitespace-nowrap">
              Dashboard
            </div>
          </div>
        )}
      </div>

      {/* Subtle Divider */}
      <div className="px-1 py-0.5">
        <div className="h-px bg-[#EDE9FE] dark:bg-[#201E35]" />
      </div>

      {/* 2. Collapsible Category Dropdowns (One Open At A Time, All Closed By Default) */}
      {sections.map((section) => {
        if (section.adminOnly && !isAdmin) return null;

        const isSectionOpen = openSectionId === section.id;
        const SectionIcon = section.icon;

        return (
          <div key={section.id} className="space-y-0.5">
            {/* Section Header Button */}
            {!isCompact ? (
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className={cn(
                  'flex w-full items-center justify-between px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors group cursor-pointer select-none',
                  isSectionOpen
                    ? 'text-[#7047EB] dark:text-[#B4A6F7] bg-[#F5F3FF] dark:bg-[#1A182B]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-[#F5F3FF]/50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-[#161426]'
                )}
                aria-expanded={isSectionOpen}
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <SectionIcon
                    className={cn(
                      'h-3.5 w-3.5 shrink-0 transition-colors',
                      isSectionOpen
                        ? 'text-[#7047EB] dark:text-[#B4A6F7]'
                        : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                    )}
                  />
                  <span className="truncate">{section.title}</span>
                </div>
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
                    isSectionOpen
                      ? 'text-[#7047EB] dark:text-[#B4A6F7] rotate-0'
                      : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 -rotate-90'
                  )}
                />
              </button>
            ) : (
              <div className="my-1.5 px-1">
                <div className="h-px bg-[#EDE9FE] dark:bg-[#201E35]" />
              </div>
            )}

            {/* Section Items (Animated Collapsible for Expanded Mode, Rail Icons for Compact Mode) */}
            {!isCompact ? (
              <AnimatePresence initial={false}>
                {isSectionOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18, ease: 'easeInOut' }}
                    className="overflow-hidden pl-2.5 ml-2 border-l border-[#EDE9FE] dark:border-[#201E35] space-y-0.5 mt-0.5"
                  >
                    {section.items.map((item) => {
                      if (item.roles && !item.roles.includes(userRole)) return null;

                      const isActive =
                        pathname === item.href ||
                        (item.href !== '/dashboard' &&
                          item.href !== '/admin' &&
                          pathname.startsWith(`${item.href}/`));

                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeMobile}
                          aria-current={isActive ? 'page' : undefined}
                          className={cn(
                            'relative flex items-center h-7.5 px-2 text-xs rounded-md transition-all font-medium',
                            isActive
                              ? 'bg-[#7047EB] dark:bg-[#7C55F8] text-white font-semibold shadow-2xs'
                              : 'text-slate-500 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:text-slate-400 dark:hover:text-[#B4A6F7] dark:hover:bg-[#1A182B]'
                          )}
                        >
                          <Icon
                            className={cn(
                              'h-3 w-3 shrink-0 mr-2 transition-colors',
                              isActive ? 'text-white' : 'text-slate-400'
                            )}
                          />
                          <span className="truncate">{item.title}</span>
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            ) : (
              /* In Compact Rail Mode: Show All Items as Icons with Tooltips */
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  if (item.roles && !item.roles.includes(userRole)) return null;

                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/dashboard' &&
                      item.href !== '/admin' &&
                      pathname.startsWith(`${item.href}/`));

                  const Icon = item.icon;

                  return (
                    <div key={item.href} className="relative group">
                      <Link
                        href={item.href}
                        onClick={closeMobile}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'relative flex items-center h-8.5 w-8.5 mx-auto justify-center rounded-md transition-all duration-150 font-medium',
                          isActive
                            ? 'bg-[#7047EB] dark:bg-[#7C55F8] text-white font-semibold shadow-xs'
                            : 'text-slate-500 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:text-slate-400 dark:hover:text-[#B4A6F7] dark:hover:bg-[#1A182B]'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-3.5 w-3.5 shrink-0 transition-colors',
                            isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-[#B4A6F7]'
                          )}
                        />
                      </Link>

                      {/* Tooltip in Rail Mode */}
                      <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2 z-50 hidden group-hover:flex items-center">
                        <div className="rounded-md border border-[#EDE9FE] bg-white px-2 py-1 text-xs font-semibold text-slate-900 shadow-md dark:border-[#222038] dark:bg-[#131221] dark:text-white whitespace-nowrap">
                          {item.title}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* 1. MOBILE BACKDROP & DRAWER */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobile}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-col border-r border-[#EDE9FE] bg-white text-slate-800 shadow-2xl dark:border-[#222038] dark:bg-[#131221] dark:text-slate-200"
            >
              {/* Header */}
              <div className="flex h-14 items-center justify-between px-3.5 border-b border-[#EDE9FE] dark:border-[#222038]">
                <Link href="/dashboard" onClick={closeMobile} className="flex items-center space-x-2.5 group">
                  {logoUrl ? (
                    <img src={logoUrl} alt={appName} className="h-6 w-6 object-contain rounded-md shrink-0" />
                  ) : (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#120F24] dark:bg-[#7C55F8] text-white font-bold text-xs shadow-xs">
                      {appName?.trim().charAt(0).toUpperCase() || 'B'}
                    </div>
                  )}
                  <span className="font-bold text-sm tracking-tight text-[#1C1938] dark:text-white">{appName}</span>
                </Link>

                <button
                  type="button"
                  onClick={closeMobile}
                  className="rounded-md p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
                  aria-label="Close mobile menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {renderNavList(false)}

              {/* Minimalist Mobile Footer */}
              <div className="p-2.5 border-t border-[#EDE9FE] dark:border-[#222038] flex items-center justify-between">
                <div className="flex items-center space-x-1.5 min-w-0">
                  <span className="h-2 w-2 rounded-full bg-[#7047EB]" />
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 capitalize truncate">
                    {userRole?.replace('_', ' ') || 'Admin'}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <Link
                    href="/profile"
                    onClick={closeMobile}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:hover:bg-[#1A182B] dark:hover:text-[#B4A6F7] transition-colors"
                    title="Account Profile"
                  >
                    <User className="h-3.5 w-3.5" />
                  </Link>

                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Log out"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 2. DESKTOP PERMANENT SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{
          width: isCollapsed ? 58 : 216,
        }}
        transition={{
          type: 'spring',
          damping: 28,
          stiffness: 300,
        }}
        className={cn(
          'hidden lg:flex relative z-40 h-full shrink-0 flex-col border-r border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221] select-none overflow-hidden',
          className
        )}
      >
        <div className="flex h-full w-full flex-col justify-between">
          {/* Header */}
          <div className="flex h-14 shrink-0 items-center justify-between px-3 border-b border-[#EDE9FE] dark:border-[#222038]">
            {!isCollapsed ? (
              <div className="flex items-center justify-between w-full">
                <Link href="/dashboard" className="flex items-center space-x-2 group min-w-0">
                  {logoUrl ? (
                    <img src={logoUrl} alt={appName} className="h-6 w-6 object-contain rounded-md shrink-0" />
                  ) : (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#120F24] dark:bg-[#7C55F8] text-white font-bold text-xs shadow-xs group-hover:scale-105 transition-transform duration-150">
                      {appName?.trim().charAt(0).toUpperCase() || 'B'}
                    </div>
                  )}
                  <span className="font-bold text-sm tracking-tight text-[#1C1938] dark:text-white truncate">
                    {appName}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={toggleCollapse}
                  className="rounded-md p-1 text-slate-400 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:hover:bg-[#1A182B] dark:hover:text-[#B4A6F7] transition-colors cursor-pointer"
                  title="Collapse sidebar (Ctrl+B)"
                  aria-label="Collapse sidebar"
                >
                  <PanelLeftClose className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center w-full">
                <button
                  type="button"
                  onClick={toggleCollapse}
                  className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-[#1A182B] transition-all cursor-pointer overflow-hidden p-0.5"
                  title={`Expand sidebar (${appName})`}
                  aria-label={`Expand sidebar (${appName})`}
                >
                  {logoUrl ? (
                    <img src={logoUrl} alt={appName} className="h-5 w-5 object-contain rounded-sm" />
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#120F24] dark:bg-[#7C55F8] text-white font-bold text-xs shadow-xs hover:scale-105 transition-transform">
                      {appName?.trim().charAt(0).toUpperCase() || 'B'}
                    </div>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Navigation Section */}
          {renderNavList(isCollapsed)}

          {/* Minimalist, Single-Row Production Footer */}
          <div className="shrink-0 px-2.5 py-2 border-t border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221]">
            {!isCollapsed ? (
              <div className="flex items-center justify-between">
                {/* User Status Badge */}
                <div className="flex items-center space-x-1.5 min-w-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7047EB] dark:bg-[#7C55F8]" />
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 capitalize truncate">
                    {userRole?.replace('_', ' ') || 'Admin'}
                  </span>
                </div>

                {/* Minimal Utility Actions */}
                <div className="flex items-center space-x-1">
                  {/* User Profile Link */}
                  <Link
                    href="/profile"
                    className="flex h-6.5 w-6.5 items-center justify-center rounded-md text-slate-400 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:hover:bg-[#1A182B] dark:hover:text-[#B4A6F7] transition-colors"
                    title="Account Profile"
                    aria-label="Account Profile"
                  >
                    <User className="h-3.5 w-3.5" />
                  </Link>

                  {/* Help Link */}
                  <Link
                    href="/admin/settings"
                    className="flex h-6.5 w-6.5 items-center justify-center rounded-md text-slate-400 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:hover:bg-[#1A182B] dark:hover:text-[#B4A6F7] transition-colors"
                    title="Help & Settings"
                    aria-label="Help & Settings"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </Link>

                  {/* Collapse Toggle */}
                  <button
                    type="button"
                    onClick={toggleCollapse}
                    className="flex h-6.5 w-6.5 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-[#F5F3FF] dark:hover:bg-[#1A182B] dark:hover:text-slate-200 transition-colors cursor-pointer"
                    title="Collapse sidebar"
                    aria-label="Collapse sidebar"
                  >
                    <ChevronsLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-1.5">
                <Link
                  href="/profile"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:hover:bg-[#1A182B] dark:hover:text-[#B4A6F7] transition-colors"
                  title="Account Profile"
                >
                  <User className="h-3.5 w-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={toggleCollapse}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-[#F5F3FF] dark:hover:bg-[#1A182B] dark:hover:text-slate-200 transition-colors cursor-pointer"
                  title="Expand sidebar"
                >
                  <ChevronsRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}
