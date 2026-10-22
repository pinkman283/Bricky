'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebar } from './sidebar-context';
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
  ChevronRight,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  PanelLeftClose,
  PanelLeft,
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

  // Accordion state for collapsible sections in expanded mode
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (id: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const sections: NavSection[] = [
    {
      id: 'overview',
      title: 'Overview',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      id: 'construction',
      title: 'Construction',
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
      items: [
        { title: 'Chart of Accounts', href: '/accounting/accounts', icon: BookOpen },
        { title: 'Journal Entries', href: '/accounting/journals', icon: FileSpreadsheet },
        { title: 'General Ledger', href: '/accounting/ledger', icon: FileText },
        { title: 'Trial Balance', href: '/accounting/trial-balance', icon: FileCheck2 },
      ],
    },
    {
      id: 'intelligence',
      title: 'Reports',
      items: [
        { title: 'Reports', href: '/reports', icon: BarChart3 },
      ],
    },
    {
      id: 'admin',
      title: 'Administration',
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

  // Render navigation links list (shared by mobile and desktop)
  const renderNavList = (isCompact: boolean) => (
    <nav aria-label="Main Navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
      {sections.map((section) => {
        if (section.adminOnly && !isAdmin) return null;

        const isSectionCollapsed = !!collapsedSections[section.id];

        return (
          <div key={section.id} className="space-y-1">
            {/* Section Header */}
            {!isCompact ? (
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className="flex w-full items-center justify-between px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-300 transition-colors group cursor-pointer"
                aria-expanded={!isSectionCollapsed}
              >
                <span>{section.title}</span>
                <ChevronDown
                  className={cn(
                    'h-3 w-3 text-slate-500 transition-transform duration-200 group-hover:text-slate-300',
                    isSectionCollapsed && '-rotate-90'
                  )}
                />
              </button>
            ) : (
              <div className="my-2 px-1">
                <div className="h-px bg-slate-800/80" />
              </div>
            )}

            {/* Section Items */}
            {(!isSectionCollapsed || isCompact) && (
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  if (item.roles && !item.roles.includes(userRole)) return null;

                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(item.href));

                  const Icon = item.icon;

                  return (
                    <div key={item.href} className="relative group">
                      <Link
                        href={item.href}
                        onClick={closeMobile}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'relative flex items-center rounded-xl transition-all duration-150',
                          isCompact
                            ? 'h-10 w-10 mx-auto justify-center'
                            : 'h-9 px-2.5 justify-between text-xs font-medium',
                          isActive
                            ? 'bg-emerald-500/15 text-emerald-400 font-semibold shadow-xs'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                        )}
                      >
                        {/* Left Active Accent Bar in full view */}
                        {isActive && !isCompact && (
                          <motion.div
                            layoutId="sidebar-active-bar"
                            className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-emerald-400"
                            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                          />
                        )}

                        <div className={cn('flex items-center min-w-0', !isCompact && 'space-x-2.5')}>
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0 transition-colors',
                              isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
                            )}
                          />
                          {!isCompact && (
                            <span className="truncate">{item.title}</span>
                          )}
                        </div>

                        {!isCompact && isActive && (
                          <ChevronRight className="h-3.5 w-3.5 text-emerald-400/80 shrink-0" />
                        )}
                      </Link>

                      {/* Floating Tooltip in Rail Mode */}
                      {isCompact && (
                        <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 hidden group-hover:flex items-center">
                          <div className="rounded-xl border border-slate-700/80 bg-slate-900/95 px-2.5 py-1.5 text-xs font-semibold text-slate-100 shadow-xl shadow-black/50 backdrop-blur-md whitespace-nowrap">
                            {item.title}
                          </div>
                        </div>
                      )}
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
      {/* 1. MOBILE BACKDROP & SLIDE-OVER DRAWER (<1024px) */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobile}
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex h-full w-72 flex-col border-r border-slate-800 bg-[#0b0d14] text-slate-300 shadow-2xl"
            >
              {/* Mobile Drawer Header */}
              <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800/80 bg-[#0d0f18]/60 backdrop-blur-md">
                <Link href="/dashboard" onClick={closeMobile} className="flex items-center space-x-3 group">
                  {logoUrl ? (
                    <img src={logoUrl} alt={appName} className="h-8 w-8 object-contain rounded-lg shrink-0" />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white font-extrabold text-sm shadow-md shadow-emerald-500/20">
                      B
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="font-bold text-sm tracking-tight text-white">{appName}</span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={closeMobile}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
                  aria-label="Close mobile menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation Items */}
              {renderNavList(false)}

              {/* Mobile User Footer */}
              <div className="p-3 border-t border-slate-800/80 bg-[#090b10]">
                <div className="flex items-center justify-between rounded-xl bg-slate-900/80 border border-slate-800/80 p-2.5">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold text-slate-200 capitalize truncate">
                        {userRole.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-slate-500">Connected</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 2. DESKTOP PERMANENT SIDEBAR (>=1024px) WITH DUAL MODE: EXPANDED (260px) vs RAIL (72px) */}
      <motion.aside
        initial={false}
        animate={{
          width: isCollapsed ? 72 : 260,
        }}
        transition={{
          type: 'spring',
          damping: 28,
          stiffness: 300,
        }}
        className={cn(
          'hidden lg:flex relative z-40 h-screen shrink-0 flex-col border-r border-slate-800/80 bg-[#0b0d14] text-slate-300 select-none overflow-hidden transition-colors',
          className
        )}
      >
        <div className="flex h-full w-full flex-col justify-between">
          {/* Header */}
          <div className="flex h-16 shrink-0 items-center justify-between px-3.5 border-b border-slate-800/80 bg-[#0d0f18]/40 backdrop-blur-md">
            {!isCollapsed ? (
              <div className="flex items-center justify-between w-full">
                <Link href="/dashboard" className="flex items-center space-x-3 group min-w-0">
                  {logoUrl ? (
                    <img src={logoUrl} alt={appName} className="h-8 w-8 object-contain rounded-lg shrink-0" />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white font-extrabold text-sm shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
                      B
                    </div>
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm tracking-tight text-white group-hover:text-emerald-400 transition-colors truncate">
                      {appName}
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={toggleCollapse}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
                  title="Collapse sidebar (Ctrl+B)"
                  aria-label="Collapse sidebar"
                >
                  <PanelLeftClose className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center w-full">
                <button
                  type="button"
                  onClick={toggleCollapse}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white font-extrabold text-sm shadow-md shadow-emerald-500/20 hover:scale-105 transition-all cursor-pointer"
                  title="Expand sidebar (Ctrl+B)"
                  aria-label="Expand sidebar"
                >
                  B
                </button>
              </div>
            )}
          </div>

          {/* Navigation Section */}
          {renderNavList(isCollapsed)}

          {/* Footer with Rail Expand/Collapse Toggle & Session */}
          <div className="shrink-0 p-2 border-t border-slate-800/80 bg-[#090b10]/90 space-y-1.5">
            {/* Quick Toggle Button */}
            <button
              type="button"
              onClick={toggleCollapse}
              className={cn(
                'flex items-center rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors cursor-pointer',
                isCollapsed
                  ? 'h-9 w-9 mx-auto justify-center'
                  : 'h-8 w-full justify-between px-2.5 text-xs font-medium'
              )}
              title={isCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
            >
              {!isCollapsed ? (
                <>
                  <div className="flex items-center space-x-2">
                    <ChevronsLeft className="h-4 w-4 text-slate-400" />
                    <span>Collapse</span>
                  </div>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-mono text-slate-500">
                    Ctrl+B
                  </span>
                </>
              ) : (
                <ChevronsRight className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {/* Session Card */}
            {!isCollapsed ? (
              <div className="flex items-center justify-between rounded-xl bg-slate-900/60 border border-slate-800/80 p-2">
                <div className="flex items-center space-x-2 min-w-0">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-semibold text-slate-200 capitalize truncate">
                      {userRole.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex justify-center py-1">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}
