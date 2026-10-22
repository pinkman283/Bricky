'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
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
  UserCheck,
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
  Lock,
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
}

interface NavSection {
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

  const sections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Construction',
      items: [
        { title: 'Projects', href: '/projects', icon: Building2 },
        { title: 'Phases', href: '/projects#phases', icon: Layers },
        { title: 'Materials', href: '/materials', icon: Package },
        { title: 'Inventory', href: '/inventory', icon: Boxes },
      ],
    },
    {
      title: 'Finance',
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
      title: 'Accounting',
      items: [
        { title: 'Chart of Accounts', href: '/accounting/accounts', icon: BookOpen },
        { title: 'Journal Entries', href: '/accounting/journals', icon: FileSpreadsheet },
        { title: 'General Ledger', href: '/accounting/ledger', icon: FileText },
        { title: 'Trial Balance', href: '/accounting/trial-balance', icon: FileCheck2 },
      ],
    },
    {
      title: 'Reports',
      items: [
        { title: 'Financial Reports', href: '/reports', icon: BarChart3 },
      ],
    },
    {
      title: 'Administration',
      adminOnly: true,
      items: [
        { title: 'Admin Overview', href: '/admin', icon: Shield, roles: ['super_admin', 'admin'] },
        { title: 'Users & Roles', href: '/admin/users', icon: UserCheck, roles: ['super_admin', 'admin'] },
        { title: 'Branding', href: '/admin/branding', icon: Palette, roles: ['super_admin', 'admin'] },
        { title: 'Settings', href: '/admin/settings', icon: Sliders, roles: ['super_admin', 'admin'] },
        { title: 'Database Provider', href: '/admin/database', icon: Database, roles: ['super_admin', 'admin'] },
        { title: 'Storage System', href: '/admin/storage', icon: HardDrive, roles: ['super_admin', 'admin'] },
        { title: 'Audit Trail', href: '/admin/audit-logs', icon: History, roles: ['super_admin', 'admin'] },
      ],
    },
  ];

  const isAdmin = userRole === 'super_admin' || userRole === 'admin';

  return (
    <aside
      className={cn(
        'flex h-screen w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-100 dark:border-slate-800',
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6 border-b border-slate-800">
        <Link href="/dashboard" className="flex items-center space-x-3">
          {logoUrl ? (
            <img src={logoUrl} alt={appName} className="h-8 w-8 object-contain rounded" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded bg-teal-600 text-white font-black text-lg">
              B
            </div>
          )}
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-wide text-white">{appName}</span>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-teal-400">
              Construction ERP
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {sections.map((section) => {
          if (section.adminOnly && !isAdmin) return null;

          return (
            <div key={section.title} className="space-y-1">
              <h4 className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {section.title}
              </h4>
              <div className="space-y-0.5 pt-1">
                {section.items.map((item) => {
                  if (item.roles && !item.roles.includes(userRole)) return null;

                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(item.href));

                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center space-x-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-teal-700 text-white font-semibold shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      )}
                    >
                      <Icon className={cn('h-4 w-4', isActive ? 'text-white' : 'text-slate-400')} />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Role Pill Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center space-x-1.5">
            <Lock className="h-3 w-3 text-teal-400" />
            <span className="capitalize">{userRole.replace('_', ' ')}</span>
          </span>
          <span className="text-[10px] text-slate-500 font-mono">v1.0.0</span>
        </div>
      </div>
    </aside>
  );
}
