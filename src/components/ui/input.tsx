import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-8 w-full rounded-md border border-[#EDE9FE] bg-white px-3 py-1.5 text-xs text-[#1C1938] shadow-2xs transition-all duration-150',
          'placeholder:text-slate-400 file:border-0 file:bg-transparent file:text-xs file:font-semibold',
          'focus-visible:border-[#7047EB] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#7047EB]/30',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'dark:border-[#222038] dark:bg-[#151428] dark:text-[#F4F2FF] dark:placeholder:text-slate-500 dark:focus-visible:border-[#7C55F8] dark:focus-visible:ring-[#7C55F8]/30',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
