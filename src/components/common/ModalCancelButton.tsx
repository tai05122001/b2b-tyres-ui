import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

export interface ModalCancelButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'variant' | 'size'> {
  /**
   * Text to display on the button
   * @default 'Cancel'
   */
  children?: React.ReactNode;
  /**
   * Show loading state
   * When true, button will be disabled
   */
  isLoading?: boolean;
}

/**
 * ModalCancelButton - A standardized cancel button for modals
 * 
 * Features:
 * - Consistent styling across all modals
 * - Filter button style (bg-filter-button-bg, text-filter-button-text)
 * - Hover effect: opacity-90
 * - Standardized size: h-10 px-4
 * - Rounded corners: rounded-[3.2px]
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <ModalCancelButton onClick={handleClose}>
 *   Cancel
 * </ModalCancelButton>
 * 
 * // With custom text
 * <ModalCancelButton onClick={handleClose}>
 *   Đóng
 * </ModalCancelButton>
 * 
 * // With loading state
 * <ModalCancelButton onClick={handleClose} isLoading={isSubmitting}>
 *   Cancel
 * </ModalCancelButton>
 * ```
 */
export const ModalCancelButton = React.forwardRef<
  HTMLButtonElement,
  ModalCancelButtonProps
>(
  (
    {
      children = 'Cancel',
      isLoading = false,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <Button
        ref={ref}
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || isLoading}
        className={cn(
          'gap-2 border-0',
          'rounded-[3.2px]',
          'bg-filter-button-bg text-filter-button-text',
          'h-10 px-4',
          'hover:opacity-90',
          className
        )}
        {...props}
      >
        {children}
      </Button>
    );
  }
);

ModalCancelButton.displayName = 'ModalCancelButton';

