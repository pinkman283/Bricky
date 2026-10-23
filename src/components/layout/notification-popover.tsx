'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getNotificationsAction,
  markNotificationAsReadAction,
  markAllNotificationsAsReadAction,
  deleteNotificationAction,
} from '@/app/actions/notification-actions';
import type { Notification } from '@/lib/db/schema/notifications';
import Link from 'next/link';

function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return past.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function NotificationPopover() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'alerts'>('all');
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  // Load notifications
  const refreshNotifications = async () => {
    try {
      const data = await getNotificationsAction();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // Ignore errors
    }
  };

  useEffect(() => {
    refreshNotifications();
  }, []);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Handle Mark All Read
  const handleMarkAllRead = () => {
    // Optimistic UI update
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);

    startTransition(async () => {
      await markAllNotificationsAsReadAction();
    });
  };

  // Handle Mark Single Read & Navigate
  const handleNotificationClick = (item: Notification) => {
    if (!item.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      startTransition(async () => {
        await markNotificationAsReadAction(item.id);
      });
    }

    if (item.link) {
      setIsOpen(false);
      router.push(item.link);
    }
  };

  // Handle Dismiss
  const handleDismiss = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const item = notifications.find((n) => n.id === id);
    if (item && !item.isRead) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    setNotifications((prev) => prev.filter((n) => n.id !== id));

    startTransition(async () => {
      await deleteNotificationAction(id);
    });
  };

  // Filter items
  const filteredNotifications = notifications.filter((item) => {
    if (activeTab === 'unread') return !item.isRead;
    if (activeTab === 'alerts') return item.type === 'alert' || item.type === 'warning';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return <AlertCircle className="h-4 w-4 text-rose-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      default:
        return <Info className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />;
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'budget':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200/50';
      case 'payment':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/50';
      case 'inventory':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200/50';
      case 'project':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200/50';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200/50';
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) refreshNotifications();
        }}
        className={cn(
          'relative flex h-8 w-8 items-center justify-center rounded-md border transition-all duration-150 cursor-pointer',
          isOpen
            ? 'border-[#7047EB] bg-[#F5F3FF] text-[#7047EB] dark:border-[#7C55F8] dark:bg-[#1E1B38] dark:text-purple-300'
            : 'border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#151428] text-slate-500 hover:text-[#7047EB] hover:bg-[#F5F3FF] dark:text-slate-400 dark:hover:text-white'
        )}
        title="Notifications"
        aria-label="View notifications"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <Bell className="h-3.5 w-3.5" />

        {/* Dynamic Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded bg-[#7047EB] dark:bg-[#7C55F8] text-[9px] font-bold text-white shadow-2xs border border-white dark:border-[#100F1F] animate-fade-in">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Flyout Popover Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221] shadow-2xl z-50 overflow-hidden text-slate-800 dark:text-slate-100"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3.5 py-3 border-b border-[#EDE9FE] dark:border-[#201E35] bg-[#FBFBFF] dark:bg-[#161426]">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-xs text-[#1C1938] dark:text-white">Notifications</span>
                {unreadCount > 0 && (
                  <span className="rounded bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7C55F8]/20 dark:text-purple-300 px-2 py-0.5 text-[10px] font-bold">
                    {unreadCount} unread
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="flex items-center space-x-1 text-[11px] font-semibold text-[#7047EB] hover:text-[#5B34D1] dark:text-[#B4A6F7] dark:hover:text-white transition-colors cursor-pointer"
                  title="Mark all as read"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center space-x-1 px-3 py-1.5 border-b border-[#EDE9FE] dark:border-[#201E35] bg-white dark:bg-[#131221]">
              {(['all', 'unread', 'alerts'] as const).map((tab) => {
                const count =
                  tab === 'all'
                    ? notifications.length
                    : tab === 'unread'
                    ? unreadCount
                    : notifications.filter((n) => n.type === 'alert' || n.type === 'warning').length;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      'px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer capitalize flex items-center space-x-1',
                      activeTab === tab
                        ? 'bg-[#7047EB] text-white shadow-2xs dark:bg-[#7C55F8]'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-[#1A182B]'
                    )}
                  >
                    <span>{tab}</span>
                    <span className="text-[10px] opacity-80">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Notifications Scrollable List */}
            <div className="max-h-[340px] overflow-y-auto divide-y divide-[#EDE9FE]/50 dark:divide-[#201E35]/60 scrollbar-thin">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={cn(
                      'group relative flex items-start p-3 space-x-3 transition-colors cursor-pointer',
                      !item.isRead
                        ? 'bg-[#F9F8FE] dark:bg-[#18162A] hover:bg-[#F3EFFE] dark:hover:bg-[#1E1B38]'
                        : 'bg-white dark:bg-[#131221] hover:bg-[#FAF9FF] dark:hover:bg-[#171527]'
                    )}
                  >
                    {/* Priority Icon Pill */}
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 dark:bg-[#1E1C33] border border-slate-200/50 dark:border-[#262442] mt-0.5">
                      {getIcon(item.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center space-x-1.5 mb-0.5">
                        <span
                          className={cn(
                            'text-xs font-semibold truncate',
                            !item.isRead
                              ? 'text-[#1C1938] dark:text-white font-bold'
                              : 'text-slate-700 dark:text-slate-300'
                          )}
                        >
                          {item.title}
                        </span>
                        {!item.isRead && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#7047EB] dark:bg-[#7C55F8] shrink-0" />
                        )}
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>

                      <div className="flex items-center space-x-2 mt-1.5 text-[10px] text-slate-400">
                        <span className={cn('px-1.5 py-0.2 rounded border font-medium uppercase tracking-wider text-[9px]', getCategoryBadgeClass(item.category))}>
                          {item.category}
                        </span>
                        <span>•</span>
                        <span>{formatRelativeTime(item.createdAt)}</span>
                      </div>
                    </div>

                    {/* Dismiss Button on Hover */}
                    <button
                      type="button"
                      onClick={(e) => handleDismiss(e, item.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-800 absolute right-2.5 top-3 cursor-pointer"
                      title="Dismiss notification"
                      aria-label="Dismiss"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                /* Empty State */
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 mb-2">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    All caught up!
                  </span>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 max-w-[200px]">
                    No notifications matching this filter at the moment.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-3.5 py-2.5 border-t border-[#EDE9FE] dark:border-[#201E35] bg-[#FBFBFF] dark:bg-[#161426] flex items-center justify-between text-xs">
              <Link
                href="/admin/audit-logs"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-1 text-[11px] font-medium text-slate-500 hover:text-[#7047EB] dark:text-slate-400 dark:hover:text-[#B4A6F7] transition-colors"
              >
                <span>View System Audit Logs</span>
                <ExternalLink className="h-3 w-3" />
              </Link>

              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setNotifications([]);
                    setUnreadCount(0);
                  }}
                  className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  Clear list
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
