'use client';

import React, { useState, useRef, useEffect, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, ChevronDown, Check, Plus, ArrowRight } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { setActiveProjectAction } from '@/app/actions/project-actions';
import Link from 'next/link';
import type { Project } from '@/lib/db/schema/projects';

interface ProjectSwitcherProps {
  activeProject: Project | null;
  projects: Project[];
}

export function ProjectSwitcher({ activeProject, projects = [] }: ProjectSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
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

  const handleSelectProject = (projectId: string) => {
    if (projectId === activeProject?.id) {
      setIsOpen(false);
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('projectId', projectId);
      await setActiveProjectAction(formData);
      setIsOpen(false);
    });
  };

  const getProjectScaleTag = (name: string, budgetStr?: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('villa') || lower.includes('residence') || lower.includes('house') || lower.includes('home')) {
      return { label: 'Single Building / Villa', color: 'text-[#7047EB] bg-[#F5F3FF] border-[#EDE9FE]' };
    }
    if (lower.includes('renovation') || lower.includes('interior') || lower.includes('fit-out')) {
      return { label: 'Renovation / Fit-Out', color: 'text-sky-600 bg-sky-50 border-sky-100' };
    }
    const budgetNum = Number(budgetStr || 0);
    if (budgetNum > 20000000) {
      return { label: 'Commercial Complex', color: 'text-purple-700 bg-purple-50 border-purple-200' };
    }
    return { label: 'General Project', color: 'text-slate-600 bg-slate-50 border-slate-200' };
  };

  const activeScale = activeProject ? getProjectScaleTag(activeProject.name, activeProject.totalBudget) : null;

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center space-x-2 rounded-md border border-[#EDE9FE] bg-[#FBFBFF] px-2.5 py-1.5 text-xs text-slate-800 shadow-2xs transition-all duration-150 cursor-pointer',
          'hover:bg-white hover:border-[#DCD6FE] dark:border-[#222038] dark:bg-[#151428] dark:text-slate-200 dark:hover:bg-[#1E1B38]',
          isOpen && 'border-[#7047EB] ring-1 ring-[#7047EB]/25'
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/25 dark:text-purple-300">
          <Building2 className="h-3 w-3" />
        </div>
        <div className="flex items-center space-x-1.5 max-w-[160px] sm:max-w-[240px] truncate text-left">
          <span className="font-semibold tracking-tight truncate text-[#1C1938] dark:text-white">
            {activeProject ? activeProject.name : 'Select Project'}
          </span>
          {activeScale && (
            <span
              className={cn(
                'hidden xl:inline-flex rounded px-1.5 py-0.2 text-[9px] font-semibold border shrink-0',
                activeScale.color
              )}
            >
              {activeScale.label}
            </span>
          )}
        </div>
        <ChevronDown
          className={cn(
            'h-3 w-3 text-slate-400 transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180 text-[#7047EB]'
          )}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.99 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.12, ease: 'easeOut' }}
            className="absolute left-0 z-50 mt-1 w-80 sm:w-96 rounded-md border border-[#EDE9FE] bg-white p-1.5 shadow-xl shadow-[#7047EB]/10 backdrop-blur-xl ring-1 ring-black/5 dark:border-[#262442] dark:bg-[#131224] dark:shadow-2xl dark:shadow-black/70"
            role="listbox"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-[#EDE9FE] dark:border-[#222038] mb-1">
              <p className="text-xs font-bold text-[#1C1938] dark:text-white">
                Switch Project
              </p>
              <span className="rounded-md bg-[#F5F3FF] dark:bg-[#1E1B38] px-2 py-0.5 text-[10px] font-mono font-bold text-[#7047EB] dark:text-purple-300">
                {projects.length} Total
              </span>
            </div>

            {/* Project List */}
            <div className="max-h-60 overflow-y-auto space-y-1 pr-0.5 overscroll-contain">
              {projects.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-400">
                  No projects configured yet.
                </div>
              ) : (
                projects.map((proj) => {
                  const isSelected = proj.id === activeProject?.id;
                  const scaleTag = getProjectScaleTag(proj.name, proj.totalBudget);

                  return (
                    <button
                      key={proj.id}
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSelectProject(proj.id)}
                      className={cn(
                        'flex w-full items-start justify-between rounded-md px-2.5 py-2 text-xs text-left transition-all duration-150 cursor-pointer',
                        isSelected
                          ? 'bg-[#F5F3FF] border border-[#EDE9FE] text-[#7047EB] dark:bg-[#1E1B38] dark:border-[#2C294D] dark:text-purple-200'
                          : 'hover:bg-[#F9F8FF] dark:hover:bg-[#1A182E] text-slate-700 dark:text-slate-300 border border-transparent'
                      )}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="space-y-1 min-w-0 pr-2">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                            {proj.code}
                          </span>
                          <span className="font-bold truncate text-[#1C1938] dark:text-white">
                            {proj.name}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-[10px]">
                          <span className={cn('rounded px-1.5 py-0.2 font-semibold border', scaleTag.color)}>
                            {scaleTag.label}
                          </span>
                          <span className="font-mono text-slate-400">
                            {formatCurrency(proj.totalBudget)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center pt-1 shrink-0">
                        {isSelected ? (
                          <div className="flex h-4.5 w-4.5 items-center justify-center rounded-md bg-[#7047EB] text-white shadow-xs">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 hover:text-[#7047EB]">Switch</span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer: Create Project Direct Link */}
            <div className="border-t border-[#EDE9FE] dark:border-[#222038] mt-1 pt-1 px-1">
              <Link
                href="/projects"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#7047EB] hover:bg-[#F5F3FF] dark:text-purple-300 dark:hover:bg-[#1E1B38] transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-md bg-[#7047EB]/15">
                    <Plus className="h-3 w-3 text-[#7047EB] dark:text-purple-300" />
                  </div>
                  <span>New Project</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
