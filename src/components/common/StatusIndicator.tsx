import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const statusIndicatorVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap',
  {
    variants: {
      variant: {
        blue: '',
        green: '',
        red: '',
      },
    },
    defaultVariants: {
      variant: 'blue',
    },
  }
);

const dotVariants = cva('rounded-full flex-shrink-0', {
  variants: {
    variant: {
      blue: 'bg-[rgb(28,132,238)]',
      green: 'bg-[rgb(34,197,94)]',
      red: 'bg-[rgb(239,95,95)]',
    },
    size: {
      default: 'h-2 w-2',
      sm: 'h-1.5 w-1.5',
      lg: 'h-2.5 w-2.5',
    },
  },
  defaultVariants: {
    variant: 'blue',
    size: 'default',
  },
});

const textVariants = cva('text-sm font-medium', {
  variants: {
    variant: {
      blue: 'text-[rgb(28,132,238)]',
      green: 'text-[rgb(34,197,94)]',
      red: 'text-[rgb(239,95,95)]',
    },
  },
  defaultVariants: {
    variant: 'blue',
  },
});

export interface StatusIndicatorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'variant'>,
    VariantProps<typeof statusIndicatorVariants> {
  /**
   * Text label to display next to the dot
   */
  label: string;
  /**
   * Size of the dot
   * @default 'default'
   */
  dotSize?: 'sm' | 'default' | 'lg';
}

/**
 * StatusIndicator - A simple status indicator component with colored dot and text
 * 
 * Features:
 * - Colored circular dot (8-10px)
 * - Text label with matching color
 * - Three color variants: blue, green, red
 * - Adjustable dot size
 * 
 * @example
 * ```tsx
 * // Blue variant
 * <StatusIndicator variant="blue" label="Limited" />
 * 
 * // Green variant
 * <StatusIndicator variant="green" label="In Stock" />
 * 
 * // Red variant
 * <StatusIndicator variant="red" label="Out of Stock" />
 * 
 * // Different dot sizes
 * <StatusIndicator variant="blue" label="Status" dotSize="sm" />
 * <StatusIndicator variant="green" label="Status" dotSize="lg" />
 * ```
 */
export const StatusIndicator = React.forwardRef<
  HTMLDivElement,
  StatusIndicatorProps
>(({ variant = 'blue', label, dotSize = 'default', className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(statusIndicatorVariants({ variant }), className)}
      {...props}
    >
      <div className={cn(dotVariants({ variant, size: dotSize }))} />
      <span className={cn(textVariants({ variant }))}>
        {label}
      </span>
    </div>
  );
});

StatusIndicator.displayName = 'StatusIndicator';
