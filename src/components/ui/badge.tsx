import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded border px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold tracking-tight transition-colors focus:outline-none',
  {
    variants: {
      variant: {
        default:
          'border-[#EDE9FE] bg-[#F5F3FF] text-[#7047EB] dark:border-[#262442] dark:bg-[#1E1B38] dark:text-purple-300',
        secondary:
          'border-[#EDE9FE] bg-white text-slate-700 dark:border-[#222038] dark:bg-[#151428] dark:text-slate-300',
        destructive:
          'border-[#FFE4E6] bg-[#FFF1F2] text-[#E11D48] dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-300',
        outline:
          'border-[#EDE9FE] bg-white text-slate-700 shadow-2xs dark:border-[#222038] dark:bg-[#151428] dark:text-slate-300',
        success:
          'border-[#D1FAE5] bg-[#ECFDF5] text-[#059669] dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-300',
        warning:
          'border-[#FEF3C7] bg-[#FFFBEB] text-[#D97706] dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-300',
        info:
          'border-[#E0E7FF] bg-[#EEF2FF] text-[#4F46E5] dark:border-indigo-900/40 dark:bg-indigo-950/40 dark:text-indigo-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
