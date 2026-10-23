'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  badge?: string;
  disabled?: boolean;
}

export interface SelectProps {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
}

export function Select({
  name,
  value: controlledValue,
  defaultValue = '',
  onChange,
  options = [],
  placeholder = 'Select an option...',
  disabled = false,
  required = false,
  className,
  triggerClassName,
  menuClassName,
}: SelectProps) {
  const [internalValue, setInternalValue] = useState<string>(defaultValue);
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === currentValue);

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

  const handleSelect = (val: string) => {
    if (!isControlled) {
      setInternalValue(val);
    }
    if (onChange) {
      onChange(val);
    }
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {/* Hidden input for HTML form submissions and Next.js Server Actions */}
      {name && (
        <input
          type="hidden"
          name={name}
          value={currentValue}
          required={required}
        />
      )}

      {/* Dropdown Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex h-8.5 w-full items-center justify-between rounded-md border border-[#EDE9FE] bg-white px-3 py-1.5 text-xs text-[#1C1938] shadow-2xs transition-all duration-150',
          'hover:border-[#DCD6FE] dark:border-[#222038] dark:bg-[#151428] dark:text-[#F4F2FF] dark:hover:border-[#2E2B4B]',
          'focus:outline-none focus:ring-1 focus:ring-[#7047EB]/30 focus:border-[#7047EB]',
          isOpen && 'border-[#7047EB] ring-1 ring-[#7047EB]/30 dark:border-[#7C55F8]',
          disabled && 'cursor-not-allowed opacity-50',
          triggerClassName
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span
          className={cn(
            'truncate text-left font-medium',
            !selectedOption || selectedOption.value === ''
              ? 'text-slate-400 dark:text-slate-500'
              : 'text-[#1C1938] dark:text-white'
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <ChevronDown
          className={cn(
            'ml-2 h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200',
            isOpen && 'rotate-180 text-[#7047EB] dark:text-[#B4A6F7]'
          )}
        />
      </button>

      {/* Animated Dropdown Menu with Boxy Corners */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={cn(
              'absolute left-0 right-0 z-50 mt-1 max-h-64 w-full overflow-hidden rounded-md border border-[#EDE9FE] bg-white p-1 shadow-xl ring-1 ring-black/5 dark:border-[#222038] dark:bg-[#131221] dark:shadow-2xl dark:shadow-black/70',
              menuClassName
            )}
            style={{ minWidth: '100%' }}
            role="listbox"
          >
            <div className="max-h-60 overflow-y-auto space-y-0.5 overscroll-contain pr-0.5 scrollbar-thin">
              {options.length === 0 ? (
                <div className="px-3 py-2 text-xs text-slate-400 text-center">
                  No options available
                </div>
              ) : (
                options.map((option) => {
                  const isSelected = option.value === currentValue;

                  return (
                    <button
                      key={option.value || '__empty'}
                      type="button"
                      disabled={option.disabled}
                      onClick={() => handleSelect(option.value)}
                      className={cn(
                        'relative flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs font-medium text-left transition-colors cursor-pointer',
                        isSelected
                          ? 'bg-[#F5F3FF] text-[#7047EB] dark:bg-[#1E1B38] dark:text-purple-300 font-semibold'
                          : 'text-slate-700 hover:bg-[#FAF9FE] dark:text-slate-300 dark:hover:bg-[#1A182B] dark:hover:text-white',
                        option.disabled && 'cursor-not-allowed opacity-40'
                      )}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <span className="truncate">{option.label}</span>
                        {option.badge && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            {option.badge}
                          </span>
                        )}
                      </div>

                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#7047EB] dark:text-[#B4A6F7] ml-2" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
