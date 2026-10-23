'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Moon,
  Monitor,
  User,
  Building2,
  BookOpen,
  Settings,
  LogOut,
  Shield,
  ChevronDown,
} from 'lucide-react';
import { logoutAction } from '@/app/actions/auth-actions';
import type { AuthUser } from '@/lib/auth/types';
import { cn } from '@/lib/utils';
import { setThemePreference, getThemePreference, getOriginFromEvent, type ThemePreference } from '@/lib/theme';

interface UserNavDropdownProps {
  user?: AuthUser | null;
}

type ThemeMode = ThemePreference;

export function UserNavDropdown({ user }: UserNavDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Initialize and sync theme mode
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setThemeMode(getThemePreference());

      const handleSync = () => {
        setThemeMode(getThemePreference());
      };

      window.addEventListener('themechange', handleSync);
      window.addEventListener('storage', handleSync);
      return () => {
        window.removeEventListener('themechange', handleSync);
        window.removeEventListener('storage', handleSync);
      };
    }
  }, []);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const applyThemeMode = (mode: ThemeMode, e?: React.MouseEvent) => {
    const origin = getOriginFromEvent(e);
    setThemePreference(mode, origin);
  };

  const userInitial = user?.fullName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'U';
  const displayName = user?.fullName || user?.email?.split('@')[0] || 'User';
  const userEmail = user?.email || 'user@bricky.io';
  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  return (
    <div ref={dropdownRef} className="relative">
      {/* Profile Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center space-x-2 pl-0.5 group rounded-md p-1 -m-1 transition-all cursor-pointer select-none focus:outline-none',
          isOpen
            ? 'bg-[#F4F2FF] dark:bg-[#1E1B38]'
            : 'hover:bg-[#F4F2FF] dark:hover:bg-[#1E1B38]'
        )}
        title="Account & Profile"
        aria-label="User Account Menu"
        aria-expanded={isOpen}
      >
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={displayName}
            className={cn(
              'h-7.5 w-7.5 rounded-full object-cover border border-[#EDE9FE] dark:border-[#262442] shadow-2xs transition-all',
              isOpen
                ? 'ring-2 ring-[#7047EB] dark:ring-[#7C55F8] ring-offset-1 ring-offset-white dark:ring-offset-[#100F1F]'
                : 'group-hover:border-[#7047EB]/50'
            )}
          />
        ) : (
          <div
            className={cn(
              'flex h-7.5 w-7.5 items-center justify-center rounded-full bg-gradient-to-tr from-[#7047EB] to-[#9A75F8] text-white font-bold text-xs border border-white/20 shadow-xs transition-all',
              isOpen
                ? 'ring-2 ring-[#7047EB] dark:ring-[#7C55F8] ring-offset-1 ring-offset-white dark:ring-offset-[#100F1F]'
                : 'group-hover:scale-105'
            )}
          >
            {userInitial}
          </div>
        )}

        <div className="hidden sm:flex flex-col text-left">
          <span
            className={cn(
              'text-xs font-semibold leading-tight transition-colors',
              isOpen
                ? 'text-[#7047EB] dark:text-purple-300'
                : 'text-[#1C1938] dark:text-[#F4F2FF] group-hover:text-[#7047EB] dark:group-hover:text-purple-300'
            )}
          >
            {displayName}
          </span>
          <span className="text-[10px] text-slate-400 capitalize">
            {user?.role?.replace('_', ' ') || 'admin'}
          </span>
        </div>

        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-slate-400 transition-transform duration-200 hidden sm:block',
            isOpen && 'rotate-180 text-[#7047EB] dark:text-purple-300'
          )}
        />
      </button>

      {/* Dropdown Menu Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full mt-2 w-72 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221] shadow-2xl z-50 p-2.5 text-slate-800 dark:text-slate-100 divide-y divide-[#EDE9FE]/70 dark:divide-[#201E35]"
          >
            {/* Top User Info Section */}
            <div className="pb-2.5">
              <Link
                href="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-3 p-1.5 rounded-md hover:bg-[#F8F7FD] dark:hover:bg-[#18162E] transition-colors group"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={displayName}
                    className="h-10 w-10 rounded-full object-cover border border-[#EDE9FE] dark:border-[#262442] shadow-2xs shrink-0"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#7047EB] to-[#9A75F8] text-white font-bold text-sm shadow-xs border border-white/20">
                    {userInitial}
                  </div>
                )}

                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1C1938] dark:text-white truncate group-hover:text-[#7047EB] dark:group-hover:text-purple-300 transition-colors">
                      {displayName}
                    </span>
                    <span className="text-[9px] font-mono uppercase bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 px-1.5 py-0.2 rounded font-bold shrink-0">
                      {user?.role?.replace('_', ' ') || 'admin'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                    {userEmail}
                  </span>
                </div>
              </Link>

              {/* 3-Way Segmented Theme Toggle (Matching User's Reference Image) */}
              <div className="mt-2.5">
                <div className="relative flex items-center p-1 rounded-md bg-[#F5F3FF] dark:bg-[#18162E] border border-[#EDE9FE] dark:border-[#222038]">
                  {/* Sliding Active Indicator (Zero-flicker sync with View Transition) */}
                  <div
                    className={cn(
                      'absolute top-1 bottom-1 w-[calc((100%-8px)/3)] rounded bg-white dark:bg-[#262345] shadow-xs pointer-events-none transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      themeMode === 'light' && 'translate-x-0',
                      themeMode === 'dark' && 'translate-x-full',
                      themeMode === 'system' && 'translate-x-[200%]'
                    )}
                  />

                  {/* Light Button */}
                  <button
                    type="button"
                    onClick={(e) => applyThemeMode('light', e)}
                    className={cn(
                      'relative z-10 flex flex-1 items-center justify-center py-1.5 text-xs font-medium transition-colors cursor-pointer rounded',
                      themeMode === 'light'
                        ? 'text-[#7047EB] font-bold'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    )}
                    title="Light theme"
                    aria-label="Light theme"
                  >
                    <Sun
                      className={cn(
                        'h-3.5 w-3.5',
                        themeMode === 'light' && 'text-[#7047EB] fill-[#7047EB]/20'
                      )}
                    />
                  </button>

                  {/* Dark Button */}
                  <button
                    type="button"
                    onClick={(e) => applyThemeMode('dark', e)}
                    className={cn(
                      'relative z-10 flex flex-1 items-center justify-center py-1.5 text-xs font-medium transition-colors cursor-pointer rounded',
                      themeMode === 'dark'
                        ? 'text-[#7C55F8] dark:text-purple-300 font-bold'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    )}
                    title="Dark theme"
                    aria-label="Dark theme"
                  >
                    <Moon
                      className={cn(
                        'h-3.5 w-3.5',
                        themeMode === 'dark' && 'text-[#7C55F8] dark:text-purple-300 fill-[#7C55F8]/20'
                      )}
                    />
                  </button>

                  {/* System Button */}
                  <button
                    type="button"
                    onClick={(e) => applyThemeMode('system', e)}
                    className={cn(
                      'relative z-10 flex flex-1 items-center justify-center py-1.5 text-xs font-medium transition-colors cursor-pointer rounded',
                      themeMode === 'system'
                        ? 'text-[#7047EB] dark:text-purple-300 font-bold'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    )}
                    title="System theme preference"
                    aria-label="System theme preference"
                  >
                    <Monitor
                      className={cn(
                        'h-3.5 w-3.5',
                        themeMode === 'system' && 'text-[#7047EB] dark:text-purple-300'
                      )}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Navigation Menu Links */}
            <div className="py-1.5 space-y-0.5">
              <Link
                href="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-2.5 px-2.5 py-1.5 text-xs rounded-md text-slate-700 dark:text-slate-300 hover:bg-[#F4F2FF] dark:hover:bg-[#1E1B38] hover:text-[#7047EB] dark:hover:text-purple-300 transition-colors group cursor-pointer"
              >
                <User className="h-4 w-4 text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-purple-300 transition-colors" />
                <span className="font-medium">My Profile</span>
              </Link>

              <Link
                href="/projects"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-2.5 px-2.5 py-1.5 text-xs rounded-md text-slate-700 dark:text-slate-300 hover:bg-[#F4F2FF] dark:hover:bg-[#1E1B38] hover:text-[#7047EB] dark:hover:text-purple-300 transition-colors group cursor-pointer"
              >
                <Building2 className="h-4 w-4 text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-purple-300 transition-colors" />
                <span className="font-medium">Projects & Sites</span>
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2.5 px-2.5 py-1.5 text-xs rounded-md text-slate-700 dark:text-slate-300 hover:bg-[#F4F2FF] dark:hover:bg-[#1E1B38] hover:text-[#7047EB] dark:hover:text-purple-300 transition-colors group cursor-pointer"
                >
                  <Shield className="h-4 w-4 text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-purple-300 transition-colors" />
                  <span className="font-medium">Admin Console</span>
                </Link>
              )}

              <Link
                href="/admin/settings"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-2.5 px-2.5 py-1.5 text-xs rounded-md text-slate-700 dark:text-slate-300 hover:bg-[#F4F2FF] dark:hover:bg-[#1E1B38] hover:text-[#7047EB] dark:hover:text-purple-300 transition-colors group cursor-pointer"
              >
                <Settings className="h-4 w-4 text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-purple-300 transition-colors" />
                <span className="font-medium">Settings & Preferences</span>
              </Link>

              <Link
                href="/admin/settings"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-2.5 px-2.5 py-1.5 text-xs rounded-md text-slate-700 dark:text-slate-300 hover:bg-[#F4F2FF] dark:hover:bg-[#1E1B38] hover:text-[#7047EB] dark:hover:text-purple-300 transition-colors group cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-slate-400 group-hover:text-[#7047EB] dark:group-hover:text-purple-300 transition-colors" />
                <span className="font-medium">Documentation & Help</span>
              </Link>
            </div>

            {/* Bottom Log Out Action */}
            <div className="pt-1.5">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center space-x-2.5 px-2.5 py-1.5 text-xs rounded-md text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer group"
                >
                  <LogOut className="h-4 w-4 text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
                  <span className="font-medium">Log Out</span>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
