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
  User,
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
  // Asia/Dhaka time formatting
  const now = new Date();
  const dhakaTime = now.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Left: Active Project Indicator */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 text-sm text-slate-700 dark:text-slate-200">
          <Building2 className="h-4 w-4 text-teal-600" />
          <span className="font-semibold">{activeProjectName}</span>
          <Badge variant="outline" className="text-xs bg-slate-50 border-slate-300">
            PRJ-GULSHAN-01
          </Badge>
        </div>
      </div>

      {/* Right: Environment, Timezone, and User Profile */}
      <div className="flex items-center space-x-5">
        {/* Date in Asia/Dhaka */}
        <div className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>Dhaka: {dhakaTime}</span>
        </div>

        {/* Database Provider Pill */}
        <div className="flex items-center space-x-1.5">
          <div className="flex items-center space-x-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <Database className="h-3 w-3 text-slate-500" />
            <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">
              {provider === 'supabase' ? 'Supabase' : provider === 'pglite' ? 'PGlite Memory' : 'Local Postgres'}
            </span>
          </div>
        </div>

        {/* User Profile & Logout */}
        <div className="flex items-center space-x-3 border-l border-slate-200 pl-4 dark:border-slate-700">
          <div className="flex items-center space-x-2 text-xs">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-100 text-teal-800 font-bold dark:bg-teal-900 dark:text-teal-200">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {user?.fullName || 'Bricky User'}
              </span>
              <span className="text-[10px] text-slate-500 capitalize">
                {user?.role?.replace('_', ' ') || 'Viewer'}
              </span>
            </div>
          </div>

          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="text-slate-500 hover:text-red-600 dark:text-slate-400"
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
