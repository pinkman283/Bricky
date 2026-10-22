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
  ChevronRight,
  Sparkles,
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
        { title: '12 Phases', href: '/projects#phases', icon: Layers },
        { title: 'Materials', href: '/materials', icon: Package },
        { title: 'Inventory', href: '/inventory', icon: Boxes },
      ],
    },
    {
      title: 'Financials',
      items: [
        { title: 'Expenses', href: '/expenses', icon: Receipt },
        { title: 'Purchases (AP)', href: '/purchases', icon: ShoppingCart },
        { title: 'Disbursements', href: '/payments', icon: CreditCard },
        { title: 'Suppliers', href: '/suppliers', icon: Users2 },
        { title: 'Contractors', href: '/contractors', icon: HardHat },
        { title: 'Budgets', href: '/budgets', icon: Calculator },
      ],
    },
    {
      title: 'Double-Entry Ledger',
      items: [
        { title: 'Chart of Accounts', href: '/accounting/accounts', icon: BookOpen },
        { title: 'Journal Entries', href: '/accounting/journals', icon: FileSpreadsheet },
        { title: 'General Ledger', href: '/accounting/ledger', icon: FileText },
        { title: 'Trial Balance', href: '/accounting/trial-balance', icon: FileCheck2 },
      ],
    },
    {
      title: 'Intelligence',
      items: [
        { title: 'Financial Reports', href: '/reports', icon: BarChart3 },
      ],
    },
    {
      title: 'Administration',
      adminOnly: true,
      items: [
        { title: 'System Status', href: '/admin', icon: Shield, roles: ['super_admin', 'admin'] },
        { title: 'Users & Roles', href: '/admin/users', icon: Users2, roles: ['super_admin', 'admin'] },
        { title: 'Branding', href: '/admin/branding', icon: Palette, roles: ['super_admin', 'admin'] },
        { title: 'System Settings', href: '/admin/settings', icon: Sliders, roles: ['super_admin', 'admin'] },
        { title: 'Database Config', href: '/admin/database', icon: Database, roles: ['super_admin', 'admin'] },
        { title: 'Storage System', href: '/admin/storage', icon: HardDrive, roles: ['super_admin', 'admin'] },
        { title: 'Audit Trail', href: '/admin/audit-logs', icon: History, roles: ['super_admin', 'admin'] },
      ],
    },
  ];

  const isAdmin = userRole === 'super_admin' || userRole === 'admin';

  return (
    <aside
      className={cn(
        'flex h-screen w-64 flex-col border-r border-slate-800/80 bg-[#0b0d13] text-slate-300 select-none transition-all duration-300',
        className
      )}
    >
      {/* Brand Workspace Header */}
      <div className="flex h-16 items-center px-5 border-b border-slate-800/60 bg-[#0d0f17]/40 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center space-x-3 group">
          {logoUrl ? (
            <img src={logoUrl} alt={appName} className="h-8 w-8 object-contain rounded-lg" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white font-extrabold text-base shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
              B
            </div>
          )}
          <div className="flex flex-col">
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-base tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                {appName}
              </span>
              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                PRO
              </span>
            </div>
            <span className="text-[10px] font-medium tracking-wide text-slate-500">
              Construction Financials
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6">
        {sections.map((section) => {
          if (section.adminOnly && !isAdmin) return null;

          return (
            <div key={section.title} className="space-y-1">
              <h4 className="px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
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
                        'relative flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-200 group',
                        isActive
                          ? 'bg-emerald-500/10 text-emerald-300 font-semibold shadow-sm shadow-emerald-950/40 border border-emerald-500/20 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-emerald-400'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 hover:translate-x-0.5'
                      )}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon
                          className={cn(
                            'h-4 w-4 transition-colors duration-200',
                            isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'
                          )}
                        />
                        <span>{item.title}</span>
                      </div>
                      {isActive && (
                        <ChevronRight className="h-3 w-3 text-emerald-400/80 animate-pulse" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modern Status Footer */}
      <div className="p-3 border-t border-slate-800/60 bg-[#090b10]">
        <div className="flex items-center justify-between rounded-lg bg-slate-900/60 border border-slate-800/70 p-2.5">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-slate-200 capitalize">
                {userRole.replace('_', ' ')}
              </span>
              <span className="text-[9px] text-slate-500">Authorized Session</span>
            </div>
          </div>
          <span className="text-[10px] font-mono font-medium text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
            v1.0
          </span>
        </div>
      </div>
    </aside>
  );
}
