'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface SidebarContextType {
  // Desktop rail mode (compact 72px vs full 260px)
  isCollapsed: boolean;
  toggleCollapse: () => void;
  setIsCollapsed: (collapsed: boolean) => void;

  // Mobile overlay drawer
  isMobileOpen: boolean;
  toggleMobile: () => void;
  closeMobile: () => void;
  openMobile: () => void;

  // General toggle for top nav button (handles mobile vs desktop automatically)
  toggleSidebar: () => void;
  isOpen: boolean; // alias: !isCollapsed on desktop, isMobileOpen on mobile
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsedState] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [isMobileView, setIsMobileView] = useState<boolean>(false);

  // Initialize from localStorage and detect mobile viewport
  useEffect(() => {
    try {
      const saved = localStorage.getItem('bricky_sidebar_collapsed');
      if (saved !== null) {
        setIsCollapsedState(saved === 'true');
      }

      const checkMobile = () => {
        const mobile = window.innerWidth < 1024;
        setIsMobileView(mobile);
        if (!mobile) {
          setIsMobileOpen(false);
        }
      };

      checkMobile();
      window.addEventListener('resize', checkMobile);
      return () => window.removeEventListener('resize', checkMobile);
    } catch {
      // Fallback if localStorage or window is restricted
    }
  }, []);

  const setIsCollapsed = useCallback((collapsed: boolean) => {
    setIsCollapsedState(collapsed);
    try {
      localStorage.setItem('bricky_sidebar_collapsed', String(collapsed));
      document.cookie = `bricky_sidebar_collapsed=${collapsed}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {}
  }, []);

  const toggleCollapse = useCallback(() => {
    setIsCollapsedState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('bricky_sidebar_collapsed', String(next));
        document.cookie = `bricky_sidebar_collapsed=${next}; path=/; max-age=31536000; SameSite=Lax`;
      } catch {}
      return next;
    });
  }, []);

  const toggleMobile = useCallback(() => {
    setIsMobileOpen((prev) => !prev);
  }, []);

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  const openMobile = useCallback(() => {
    setIsMobileOpen(true);
  }, []);

  // Universal toggle button (used by TopNav hamburger / panel button)
  const toggleSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileOpen((prev) => !prev);
    } else {
      toggleCollapse();
    }
  }, [toggleCollapse]);

  // Global Keyboard shortcut Ctrl+B / Cmd+B
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  return (
    <SidebarContext.Provider
      value={{
        isCollapsed,
        toggleCollapse,
        setIsCollapsed,
        isMobileOpen,
        toggleMobile,
        closeMobile,
        openMobile,
        toggleSidebar,
        isOpen: isMobileView ? isMobileOpen : !isCollapsed,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
}
