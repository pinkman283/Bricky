'use client';

import React from 'react';
import { logoutAction } from '@/app/actions/auth-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Database,
  Building2,
  Clock,
  LogOut,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import type { AuthUser } from '@/lib/auth/types';

interface TopNavProps {
  user?: AuthUser | null;
  activeProjectName?: string;
  provider?: string;
}

export function TopNav({
  user,
  activeProjectName = 'Gulshan Luxury Villa Residence',
  provider = 'local',
}: TopNavProps) {
  const now = new Date();
  const dhakaTime = now.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/70 bg-white/75 px-6 backdrop-blur-xl transition-colors dark:border-slate-800/80 dark:bg-[#0b0d13]/75">
      {/* Left: Active Project Selector Pill */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-800 shadow-sm transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
          <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Building2 className="h-3.5 w-3.5" />
          </div>
          <span className="font-semibold tracking-tight">{activeProjectName}</span>
          <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 shadow-2xs border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400">
            PRJ-GULSHAN-01
          </span>
        </div>
      </div>

      {/* Right: Environment, Timezone, and User Profile */}
      <div className="flex items-center space-x-4">
        {/* Date in Asia/Dhaka */}
        <div className="hidden lg:flex items-center space-x-2 rounded-lg border border-slate-200/60 bg-white/60 px-2.5 py-1 text-xs text-slate-500 shadow-2xs dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-medium">Dhaka: {dhakaTime}</span>
        </div>

        {/* Database Provider Pill with Live Pulse */}
        <div className="flex items-center space-x-1.5">
          <div className="flex items-center space-x-2 rounded-full border border-emerald-500/20 bg-emerald-50/60 px-3 py-1 text-xs text-emerald-800 shadow-2xs dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Database className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            <span className="font-medium capitalize text-[11px]">
              {provider === 'supabase' ? 'Supabase Managed' : provider === 'pglite' ? 'PGlite Memory' : 'Local PostgreSQL'}
            </span>
          </div>
        </div>

        {/* User Profile & Quick Sign Out */}
        <div className="flex items-center space-x-3 border-l border-slate-200 pl-4 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-xs shadow-sm shadow-emerald-500/20">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {user?.fullName || 'Bricky User'}
              </span>
              <span className="text-[10px] font-medium text-slate-500 capitalize">
                {user?.role?.replace('_', ' ') || 'Viewer'}
              </span>
            </div>
          </div>

          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
