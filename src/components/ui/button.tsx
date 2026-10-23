import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-xs font-semibold tracking-tight transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#7047EB] disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-[#7047EB] text-white shadow-xs hover:bg-[#5E35DC] active:bg-[#4E27CE]',
        destructive:
          'bg-[#F43F5E] text-white shadow-xs hover:bg-[#E11D48] active:bg-rose-700',
        outline:
          'border border-[#EDE9FE] bg-white text-slate-700 shadow-2xs hover:bg-[#F5F3FF] hover:border-[#DCD6FE] hover:text-[#7047EB] dark:border-[#222038] dark:bg-[#151428] dark:text-slate-200 dark:hover:bg-[#1E1B38] dark:hover:text-purple-300',
        secondary:
          'bg-[#F4F2FF] text-[#7047EB] shadow-2xs hover:bg-[#EDE9FE] dark:bg-[#1E1B38] dark:text-purple-300 dark:hover:bg-[#262345]',
        ghost:
          'text-slate-600 hover:bg-[#F5F3FF] hover:text-[#7047EB] dark:text-slate-400 dark:hover:bg-[#1E1B38] dark:hover:text-purple-300',
        link:
          'text-[#7047EB] underline-offset-4 hover:underline dark:text-purple-400',
      },
      size: {
        default: 'h-8 px-3.5 py-1.5 rounded-md',
        sm: 'h-7 rounded px-2.5 text-xs',
        lg: 'h-9 rounded-md px-4 text-sm',
        icon: 'h-7.5 w-7.5 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
