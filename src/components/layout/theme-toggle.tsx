'use client';

import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { setThemePreference, getResolvedTheme, getOriginFromEvent } from '@/lib/theme';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const syncTheme = () => {
      setIsDark(getResolvedTheme() === 'dark');
    };

    syncTheme();
    window.addEventListener('themechange', syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      window.removeEventListener('themechange', syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  const handleToggle = (dark: boolean, e?: React.MouseEvent) => {
    const current = getResolvedTheme();
    if ((dark && current === 'dark') || (!dark && current === 'light')) {
      return;
    }
    const origin = getOriginFromEvent(e);
    setThemePreference(dark ? 'dark' : 'light', origin);
  };

  if (!mounted) {
    return (
      <div
        className={cn(
          'relative inline-flex items-center p-0.5 rounded-md bg-[#F5F3FF] dark:bg-[#1A182B] border border-[#EDE9FE] dark:border-[#222038] shadow-2xs select-none w-[66px] h-8',
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'relative inline-flex items-center p-0.5 rounded-md bg-[#F5F3FF] dark:bg-[#1A182B] border border-[#EDE9FE] dark:border-[#222038] shadow-2xs select-none',
        className
      )}
      role="group"
      aria-label="Theme Mode Switcher"
    >
      {/* Sliding Active Pill Background (Synchronized with View Transition snapshot) */}
      <div
        className={cn(
          'absolute top-0.5 bottom-0.5 left-0.5 w-7 rounded-md bg-white dark:bg-[#262345] shadow-xs pointer-events-none transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
          isDark ? 'translate-x-7' : 'translate-x-0'
        )}
      />

      {/* Bright / Light Mode Button */}
      <button
        type="button"
        onClick={(e) => handleToggle(false, e)}
        className={cn(
          'relative z-10 flex h-7 w-7 items-center justify-center rounded-md cursor-pointer transition-colors',
          !isDark
            ? 'text-[#7047EB] dark:text-purple-300'
            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
        )}
        title="Switch to Bright / Light Mode"
        aria-label="Switch to Light Mode"
        aria-pressed={!isDark}
      >
        <Sun
          className={cn(
            'h-3.5 w-3.5 transition-transform duration-200',
            !isDark ? 'text-amber-500 fill-amber-500/20 scale-105' : 'text-slate-400'
          )}
        />
      </button>

      {/* Dark Mode Button */}
      <button
        type="button"
        onClick={(e) => handleToggle(true, e)}
        className={cn(
          'relative z-10 flex h-7 w-7 items-center justify-center rounded-md cursor-pointer transition-colors',
          isDark
            ? 'text-[#7C55F8] dark:text-purple-300'
            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
        )}
        title="Switch to Dark Mode"
        aria-label="Switch to Dark Mode"
        aria-pressed={isDark}
      >
        <Moon
          className={cn(
            'h-3.5 w-3.5 transition-transform duration-200',
            isDark ? 'text-[#7C55F8] dark:text-purple-300 fill-[#7C55F8]/20 scale-105' : 'text-slate-400'
          )}
        />
      </button>
    </div>
  );
}
