import { cva, type VariantProps } from 'class-variance-authority';

/**
 * LoadingButton variants using class-variance-authority
 * Provides multiple color variants for easy configuration
 */
export const loadingButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[3.2px] text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // Default variant - Sign In button color
        default:
          'bg-[#1b84ef] text-white hover:bg-[#1b84ef]/90 focus-visible:ring-[#1b84ef]',
        
        // Primary variant - uses theme primary color
        primary:
          'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-primary',
        
        // Success variant - green color for success actions
        success:
          'bg-success text-success-foreground hover:bg-success/90 focus-visible:ring-success',
        
        // Warning variant - yellow/orange color for warnings
        warning:
          'bg-warning text-warning-foreground hover:bg-warning/90 focus-visible:ring-warning',
        
        // Error/Destructive variant - red color for destructive actions
        error:
          'bg-error text-error-foreground hover:bg-error/90 focus-visible:ring-error',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive',
        
        // Info variant - blue color for informational actions
        info:
          'bg-info text-info-foreground hover:bg-info/90 focus-visible:ring-info',
        
        // Secondary variant - muted/secondary color
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:ring-secondary',
        
        // Outline variant - bordered button
        outline:
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring',
        
        // Ghost variant - transparent background
        ghost:
          'hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring',
        
        // Link variant - text link style
        link: 'text-primary underline-offset-4 hover:underline focus-visible:ring-ring',
      },
      size: {
        default: 'px-4 py-2',
        sm: 'px-3 py-2 rounded-[3.2px]',
        lg: 'px-8 py-2 rounded-[3.2px]',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export type LoadingButtonVariant = VariantProps<typeof loadingButtonVariants>['variant'];
export type LoadingButtonSize = VariantProps<typeof loadingButtonVariants>['size'];
