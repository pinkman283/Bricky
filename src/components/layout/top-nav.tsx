'use client';

import React, { useState, useEffect } from 'react';
import { useSidebar } from './sidebar-context';
import { ProjectSwitcher } from './project-switcher';
import { NotificationPopover } from './notification-popover';
import { GlobalSearchModal } from './global-search-modal';
import { UserNavDropdown } from './user-nav-dropdown';
import { ThemeToggle } from './theme-toggle';
import {
  Menu,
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
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Global keyboard shortcut: Cmd+K / Ctrl+K and '/' to trigger search palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const userInitial = user?.fullName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'U';
  const displayName = user?.fullName || user?.email?.split('@')[0] || 'User';

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-[#EDE9FE] dark:border-[#201E35] bg-white/95 dark:bg-[#100F1F]/95 px-4 sm:px-6 backdrop-blur-md">
        {/* Left: Project Switcher & Mobile Menu Trigger */}
        <div className="flex items-center space-x-2.5 min-w-0">
          {/* Mobile-Only Drawer Toggle (Hidden on Desktop) */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="lg:hidden flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#EDE9FE] bg-white text-slate-500 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:border-[#222038] dark:bg-[#151428] dark:text-slate-400 dark:hover:text-white transition-all cursor-pointer"
            title={isOpen ? 'Close menu' : 'Open menu'}
            aria-label="Toggle Menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="h-4 w-px bg-[#EDE9FE] dark:bg-[#201E35] lg:hidden" />

          {/* Project Switcher */}
          <ProjectSwitcher activeProject={activeProject} projects={projects} />
        </div>

        {/* Center: Interactive Global Search Palette Trigger */}
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="hidden md:flex items-center space-x-2 rounded-md border border-[#EDE9FE] dark:border-[#201E35] bg-[#FBFBFF] dark:bg-[#141226] px-3 py-1.5 text-xs text-slate-400 w-56 lg:w-72 hover:border-[#7047EB] hover:bg-white dark:hover:bg-[#16152B] transition-all cursor-pointer group text-left shadow-2xs"
          title="Search records, invoices, pages (Cmd+K)"
          aria-label="Open global search"
        >
          <Search className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-[#8E6BF7] transition-colors shrink-0" />
          <span className="flex-1 text-slate-400 font-normal group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors">
            Search records, invoices...
          </span>
          <div className="flex items-center space-x-0.5 rounded border border-[#EDE9FE] bg-white dark:border-[#262442] dark:bg-[#1C1A33] px-1.5 py-0.5 text-[10px] font-mono text-slate-400 group-hover:border-[#7047EB]/30 transition-colors">
            <Command className="h-2.5 w-2.5" />
            <span>K</span>
          </div>
        </button>

        {/* Right: Clean Utilities & User Info */}
        <div className="flex items-center space-x-2.5">
          {/* Mobile Search Button */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-md border border-[#EDE9FE] bg-white text-slate-500 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:border-[#222038] dark:bg-[#151428] dark:text-slate-400 dark:hover:text-white transition-all cursor-pointer"
            title="Search (Cmd+K)"
            aria-label="Open search"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Dark / Bright Mode Toggle Button (sitting on the left side of Notification icon) */}
          <ThemeToggle />

          {/* Interactive Notification Popover */}
          <NotificationPopover />

          <div className="h-4 w-px bg-[#EDE9FE] dark:bg-[#201E35]" />

          {/* User Profile Dropdown Menu */}
          <UserNavDropdown user={user} />
        </div>
      </header>

      {/* Global Command Palette / Spotlight Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
