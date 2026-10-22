'use client';

import React, { useEffect, useState } from 'react';

export interface AnimatedCounterProps {
  value: string | number;
  className?: string;
  duration?: number;
}

function parseNumericValue(raw: string | number) {
  if (typeof raw === 'number') {
    return {
      prefix: '',
      targetNum: Math.abs(raw),
      suffix: '',
      decimals: Number.isInteger(raw) ? 0 : 2,
      isNegative: raw < 0,
    };
  }

  const str = String(raw).trim();
  const isNegative = str.includes('-') || str.startsWith('(');

  const match = str.match(/^([^\d\-\+]*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) {
    return {
      prefix: '',
      targetNum: 0,
      suffix: str,
      decimals: 0,
      isNegative: false,
    };
  }

  const prefix = match[1].replace(/[-()]/g, '').trim();
  const numStr = match[2].replace(/,/g, '');
  const suffix = match[3].replace(/[-()]/g, '').trim();
  const targetNum = parseFloat(numStr) || 0;

  const decimalPart = numStr.split('.')[1];
  const decimals = decimalPart !== undefined ? decimalPart.length : 0;

  return {
    prefix,
    targetNum,
    suffix: suffix ? ` ${suffix}` : '',
    decimals,
    isNegative,
  };
}

export function AnimatedCounter({
  value,
  className,
  duration = 1200,
}: AnimatedCounterProps) {
  const { prefix, targetNum, suffix, decimals, isNegative } = parseNumericValue(value);
  const [currentNum, setCurrentNum] = useState(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || targetNum === 0) {
      setCurrentNum(targetNum);
      return;
    }

    let startTime: number | null = null;
    let animationFrameId: number;

    // Smooth quartic ease-out
    const easeOutQuart = (x: number): number => 1 - Math.pow(1 - x, 4);

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);

      setCurrentNum(easedProgress * targetNum);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setCurrentNum(targetNum);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [targetNum, duration]);

  const formatted = currentNum.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const [intPart, decPart] = formatted.split('.');

  return (
    <div className={`flex items-baseline whitespace-nowrap overflow-hidden ${className || ''}`}>
      {isNegative && (
        <span className="text-rose-500 font-bold mr-0.5 text-base sm:text-lg shrink-0">-</span>
      )}
      {prefix && (
        <span className="text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500 mr-1 select-none shrink-0">
          {prefix}
        </span>
      )}
      <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
        {intPart}
      </span>
      {decPart !== undefined && (
        <span className="text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500 tabular-nums ml-0.5 shrink-0">
          .{decPart}
        </span>
      )}
      {suffix && (
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1.5 shrink-0">
          {suffix}
        </span>
      )}
    </div>
  );
}
