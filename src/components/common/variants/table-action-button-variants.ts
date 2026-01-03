import { cva, type VariantProps } from 'class-variance-authority';

/**
 * TableActionButton variants using class-variance-authority
 * Provides soft button styles for table action buttons
 */
export const tableActionButtonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-[4px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed border border-transparent [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // Default variant - soft secondary style
        // --bs-btn-color: #5d7186
        // --bs-btn-bg: rgba(93, 113, 134, 0.1)
        // --bs-btn-hover-color: #ffffff
        // --bs-btn-hover-bg: #5d7186
        default:
          'text-[#5d7186] bg-[rgba(93,113,134,0.1)] hover:text-white hover:bg-[#5d7186] hover:border-[#5d7186] active:text-white active:bg-[#5d7186] active:border-[#5d7186] focus-visible:ring-[rgba(93,113,134,0.5)]',
        
        // Danger variant - soft danger style
        // --bs-btn-color: #ef5f5f
        // --bs-btn-bg: rgba(239, 95, 95, 0.1)
        // --bs-btn-hover-color: #ffffff
        // --bs-btn-hover-bg: #ef5f5f
        danger:
          'text-[#ef5f5f] bg-[rgba(239,95,95,0.1)] hover:text-white hover:bg-[#ef5f5f] hover:border-[#ef5f5f] active:text-white active:bg-[#ef5f5f] active:border-[#ef5f5f] focus-visible:ring-[rgba(239,95,95,0.5)]',
        
        // Info variant - soft info style (for View/Read actions)
        // --bs-btn-color: #1c84ee
        // --bs-btn-bg: rgba(28, 132, 238, 0.1)
        // --bs-btn-hover-color: #ffffff
        // --bs-btn-hover-bg: #1c84ee
        info:
          'text-[#1c84ee] bg-[rgba(28,132,238,0.1)] hover:text-white hover:bg-[#1c84ee] hover:border-[#1c84ee] active:text-white active:bg-[#1c84ee] active:border-[#1c84ee] focus-visible:ring-[rgba(28,132,238,0.5)]',
        
        // Success variant - soft success style (for Edit/Update actions)
        // --bs-btn-color: #22c55e
        // --bs-btn-bg: rgba(34, 197, 94, 0.1)
        // --bs-btn-hover-color: #ffffff
        // --bs-btn-hover-bg: #22c55e
        success:
          'text-[#22c55e] bg-[rgba(34,197,94,0.1)] hover:text-white hover:bg-[#22c55e] hover:border-[#22c55e] active:text-white active:bg-[#22c55e] active:border-[#22c55e] focus-visible:ring-[rgba(34,197,94,0.5)]',
        
        // Warning variant - soft warning style
        // --bs-btn-color: #f59e0b
        // --bs-btn-bg: rgba(245, 158, 11, 0.1)
        // --bs-btn-hover-color: #ffffff
        // --bs-btn-hover-bg: #f59e0b
        warning:
          'text-[#f59e0b] bg-[rgba(245,158,11,0.1)] hover:text-white hover:bg-[#f59e0b] hover:border-[#f59e0b] active:text-white active:bg-[#f59e0b] active:border-[#f59e0b] focus-visible:ring-[rgba(245,158,11,0.5)]',
        
        // Confirm variant - soft confirm style (for confirmation actions like "Mark as ordered")
        // --bs-btn-color: #10b981
        // --bs-btn-bg: rgba(16, 185, 129, 0.1)
        // --bs-btn-hover-color: #ffffff
        // --bs-btn-hover-bg: #10b981
        confirm:
          'text-[#10b981] bg-[rgba(16,185,129,0.1)] hover:text-white hover:bg-[#10b981] hover:border-[#10b981] active:text-white active:bg-[#10b981] active:border-[#10b981] focus-visible:ring-[rgba(16,185,129,0.5)]',
      },
      size: {
        default: 'h-[33.03px] w-[40px]',
        sm: 'h-7 w-7',
        lg: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export type TableActionButtonVariant = VariantProps<typeof tableActionButtonVariants>['variant'];
export type TableActionButtonSize = VariantProps<typeof tableActionButtonVariants>['size'];
