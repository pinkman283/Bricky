'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Command,
  X,
  Compass,
  Building2,
  Receipt,
  HardHat,
  ShoppingCart,
  Package,
  BookOpen,
  Layers,
  ArrowRight,
  Loader2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { globalSearchAction } from '@/app/actions/search-actions';
import type { GlobalSearchResultItem, SearchResultsGroup } from '@/lib/search/types';
import { APP_NAVIGATION_ITEMS } from '@/lib/search/types';
import { cn } from '@/lib/utils';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FilterCategory = 'all' | 'pages' | 'projects' | 'expenses' | 'people' | 'accounting';

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState<SearchResultsGroup[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Focus input when modal opens & reset query
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedCategory('all');
      setSelectedIndex(0);
      // Load initial quick access pages
      setGroups([
        {
          category: 'pages',
          label: 'Quick Access Pages',
          items: APP_NAVIGATION_ITEMS.slice(0, 8),
        },
      ]);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Debounced search query
  const executeSearch = useCallback(async (searchTerm: string) => {
    setIsLoading(true);
    try {
      const results = await globalSearchAction(searchTerm);
      setGroups(results);
      setSelectedIndex(0);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!value.trim()) {
      setIsLoading(false);
      setGroups([
        {
          category: 'pages',
          label: 'Quick Access Pages',
          items: APP_NAVIGATION_ITEMS.slice(0, 8),
        },
      ]);
      setSelectedIndex(0);
      return;
    }

    // Instant local filtering of navigation items while waiting for server
    const localPages = APP_NAVIGATION_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(value.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(value.toLowerCase())
    ).slice(0, 5);

    if (localPages.length > 0) {
      setGroups((prev) => {
        const withoutPages = prev.filter((g) => g.category !== 'pages');
        return [
          {
            category: 'pages',
            label: 'Matched Pages',
            items: localPages,
          },
          ...withoutPages,
        ];
      });
    }

    debounceTimerRef.current = setTimeout(() => {
      executeSearch(value);
    }, 180);
  };

  // Filter groups according to selected category tab
  const filteredGroups = useMemo(() => {
    if (selectedCategory === 'all') return groups;
    if (selectedCategory === 'people') {
      return groups.filter((g) => g.category === 'contractors' || g.category === 'suppliers');
    }
    return groups.filter((g) => g.category === selectedCategory);
  }, [groups, selectedCategory]);

  // Flat list of visible items for keyboard navigation
  const flatItems = useMemo(() => {
    const items: GlobalSearchResultItem[] = [];
    filteredGroups.forEach((g) => {
      items.push(...g.items);
    });
    return items;
  }, [filteredGroups]);

  // Navigate to item href
  const handleSelectItem = useCallback(
    (item: GlobalSearchResultItem) => {
      onClose();
      router.push(item.href);
    },
    [onClose, router]
  );

  // Keyboard controls: ArrowUp, ArrowDown, Enter, Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (flatItems.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % flatItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const currentItem = flatItems[selectedIndex];
        if (currentItem) {
          handleSelectItem(currentItem);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, flatItems, selectedIndex, handleSelectItem, onClose]);

  // Auto scroll active item into view
  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector('[data-active="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  // Render appropriate icon per category
  const renderItemIcon = (category: string) => {
    switch (category) {
      case 'pages':
        return <Compass className="h-4 w-4 text-[#7047EB] dark:text-[#8E6BF7]" />;
      case 'projects':
        return <Building2 className="h-4 w-4 text-sky-500" />;
      case 'expenses':
        return <Receipt className="h-4 w-4 text-emerald-500" />;
      case 'contractors':
        return <HardHat className="h-4 w-4 text-amber-500" />;
      case 'suppliers':
        return <ShoppingCart className="h-4 w-4 text-indigo-500" />;
      case 'materials':
        return <Package className="h-4 w-4 text-violet-500" />;
      case 'accounting':
        return <BookOpen className="h-4 w-4 text-blue-500" />;
      case 'phases':
        return <Layers className="h-4 w-4 text-teal-500" />;
      default:
        return <Sparkles className="h-4 w-4 text-[#7047EB]" />;
    }
  };

  if (!isOpen) return null;

  let currentFlatCounter = 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] sm:pt-[12vh] px-3 sm:px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Palette Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl overflow-hidden rounded-md border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#131221] shadow-2xl z-10 text-slate-800 dark:text-slate-100 flex flex-col max-h-[80vh]"
        >
          {/* Top Search Bar */}
          <div className="relative flex items-center border-b border-[#EDE9FE] dark:border-[#222038] px-4 py-3 bg-[#FBFBFF] dark:bg-[#141226]">
            {isLoading ? (
              <Loader2 className="h-5 w-5 text-[#7047EB] animate-spin shrink-0 mr-3" />
            ) : (
              <Search className="h-5 w-5 text-[#7047EB] dark:text-[#8E6BF7] shrink-0 mr-3" />
            )}

            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleInputChange}
              placeholder="Search records, projects, expenses, vendors, accounts..."
              className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />

            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setGroups([
                    {
                      category: 'pages',
                      label: 'Quick Access Pages',
                      items: APP_NAVIGATION_ITEMS.slice(0, 8),
                    },
                  ]);
                  inputRef.current?.focus();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded transition-colors mr-1 cursor-pointer"
                title="Clear query"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="hidden sm:flex items-center space-x-1 rounded border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#1C1A33] px-1.5 py-0.5 text-[10px] font-mono text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <span>ESC</span>
            </button>
          </div>

          {/* Filter Pills Bar */}
          <div className="flex items-center space-x-1.5 px-4 py-2 border-b border-[#EDE9FE]/70 dark:border-[#222038]/70 bg-white dark:bg-[#131221] overflow-x-auto text-xs no-scrollbar">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'pages', label: 'Pages' },
                { id: 'projects', label: 'Projects' },
                { id: 'expenses', label: 'Expenses' },
                { id: 'people', label: 'People' },
                { id: 'accounting', label: 'Accounting' },
              ] as const
            ).map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(tab.id);
                    setSelectedIndex(0);
                  }}
                  className={cn(
                    'px-2.5 py-1 rounded text-xs font-semibold transition-all shrink-0 cursor-pointer',
                    isActive
                      ? 'bg-[#7047EB] text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-[#F4F2FF] dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#1E1B38]'
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Results List Area */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-2 space-y-4 max-h-[420px]">
            {flatItems.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <Search className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  No results found for &ldquo;{query}&rdquo;
                </p>
                <p className="text-xs text-slate-400">
                  Try searching for projects like &quot;Skyline&quot;, categories like &quot;cement&quot;, or pages like &quot;reports&quot;.
                </p>
              </div>
            ) : (
              filteredGroups.map((group) => {
                if (group.items.length === 0) return null;
                return (
                  <div key={group.category} className="space-y-1">
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                      <span>{group.label}</span>
                      <span className="text-[9px] font-mono opacity-60">
                        {group.items.length} {group.items.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const itemIndex = currentFlatCounter++;
                        const isSelected = itemIndex === selectedIndex;

                        return (
                          <div
                            key={item.id}
                            data-active={isSelected ? 'true' : 'false'}
                            onClick={() => handleSelectItem(item)}
                            onMouseEnter={() => setSelectedIndex(itemIndex)}
                            className={cn(
                              'group flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors cursor-pointer',
                              isSelected
                                ? 'bg-[#F4F2FF] dark:bg-[#1E1B38] text-[#7047EB] dark:text-[#C4B5FD]'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#16152B]'
                            )}
                          >
                            <div className="flex items-center space-x-3 min-w-0 pr-3">
                              <div
                                className={cn(
                                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors',
                                  isSelected
                                    ? 'border-[#7047EB]/30 bg-white dark:bg-[#151428]'
                                    : 'border-[#EDE9FE] bg-[#FBFBFF] dark:border-[#222038] dark:bg-[#1A182E]'
                                )}
                              >
                                {renderItemIcon(item.category)}
                              </div>

                              <div className="flex flex-col min-w-0">
                                <div className="flex items-center space-x-2">
                                  <span className="font-semibold text-slate-900 dark:text-white truncate">
                                    {item.title}
                                  </span>
                                  {item.badge && (
                                    <span
                                      className={cn(
                                        'rounded px-1.5 py-0.2 text-[9px] font-semibold tracking-wide border',
                                        isSelected
                                          ? 'bg-[#7047EB] text-white border-transparent'
                                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                                      )}
                                    >
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                                  {item.subtitle}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2 shrink-0">
                              <span
                                className={cn(
                                  'text-[10px] uppercase font-mono font-bold tracking-wider hidden sm:inline-block',
                                  isSelected ? 'opacity-100 text-[#7047EB] dark:text-purple-300' : 'opacity-0'
                                )}
                              >
                                Jump to
                              </span>
                              <ArrowRight
                                className={cn(
                                  'h-3.5 w-3.5 transition-transform duration-150',
                                  isSelected
                                    ? 'translate-x-0.5 text-[#7047EB] dark:text-purple-300 opacity-100'
                                    : 'opacity-0 text-slate-400'
                                )}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Bar */}
          <div className="flex items-center justify-between border-t border-[#EDE9FE] dark:border-[#222038] px-4 py-2 bg-[#FBFBFF] dark:bg-[#100F1F] text-[11px] text-slate-400">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <kbd className="rounded border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#18162E] px-1 py-0.5 font-mono text-[9px]">
                  ↑
                </kbd>
                <kbd className="rounded border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#18162E] px-1 py-0.5 font-mono text-[9px]">
                  ↓
                </kbd>
                <span className="hidden sm:inline">to navigate</span>
              </span>
              <span className="flex items-center space-x-1">
                <kbd className="rounded border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#18162E] px-1.5 py-0.5 font-mono text-[9px]">
                  ↵
                </kbd>
                <span className="hidden sm:inline">to open</span>
              </span>
              <span className="flex items-center space-x-1">
                <kbd className="rounded border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#18162E] px-1.5 py-0.5 font-mono text-[9px]">
                  esc
                </kbd>
                <span className="hidden sm:inline">to close</span>
              </span>
            </div>

            <div className="flex items-center space-x-1 text-[10px] font-mono text-slate-400">
              <Command className="h-3 w-3" />
              <span>Bricky Spotlight</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
