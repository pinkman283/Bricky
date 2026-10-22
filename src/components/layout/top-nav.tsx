'use client';

import React from 'react';
import { logoutAction } from '@/app/actions/auth-actions';
import { Button } from '@/components/ui/button';
import { useSidebar } from './sidebar-context';
import { ProjectSwitcher } from './project-switcher';
import {
  LogOut,
  PanelLeft,
  Search,
  Command,
} from 'lucide-react';
import type { AuthUser } from '@/lib/auth/types';
import type { Project } from '@/lib/db/schema/projects';

interface TopNavProps {
  user?: AuthUser | null;
  activeProject?: Project | null;
  projects?: Project[];
  provider?: string;
}

export function TopNav({
  user,
  activeProject = null,
  projects = [],
}: TopNavProps) {
  const { toggleSidebar, isOpen } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 sm:px-6 backdrop-blur-xl transition-colors dark:border-white/[0.08] dark:bg-[#090b10]/80">
      {/* Left: Sidebar Toggle & Interactive Multi-Project Switcher */}
      <div className="flex items-center space-x-3">
        {/* Sidebar Toggle Menu Button */}
        <button
          type="button"
          onClick={toggleSidebar}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-all shadow-2xs cursor-pointer"
          title={isOpen ? 'Close sidebar (Ctrl+B)' : 'Open sidebar (Ctrl+B)'}
          aria-label="Toggle Sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        {/* Dynamic Project Switcher supporting Single Buildings, Villas, & Mega Projects */}
        <ProjectSwitcher activeProject={activeProject} projects={projects} />
      </div>

      {/* Center: Search Pill */}
      <div className="hidden md:flex items-center space-x-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-400 dark:border-white/10 dark:bg-slate-900/40 w-64 shadow-2xs">
        <Search className="h-3.5 w-3.5 text-slate-400" />
        <span className="flex-1 text-slate-400 font-normal">Search...</span>
        <div className="flex items-center space-x-0.5 rounded border border-slate-200/80 bg-white px-1.5 py-0.5 text-[10px] font-mono text-slate-400 dark:border-slate-700 dark:bg-slate-800">
          <Command className="h-2.5 w-2.5" />
          <span>K</span>
        </div>
      </div>

      {/* Right: User Profile & Quick Sign Out */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-xs shadow-sm shadow-emerald-500/20">
            {user?.fullName?.charAt(0) || 'A'}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {user?.fullName || 'Super Admin'}
            </span>
            <span className="text-[10px] font-medium text-slate-500 capitalize">
              {user?.role?.replace('_', ' ') || 'Administrator'}
            </span>
          </div>
        </div>

        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </header>
  );
}
