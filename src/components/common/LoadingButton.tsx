import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { cn } from '@/utils/cn';
import { loadingButtonVariants, type LoadingButtonVariant, type LoadingButtonSize } from './variants/loading-button-variants';
import { Tooltip } from './Tooltip';

export interface LoadingButtonProps extends Omit<ButtonProps, 'variant' | 'size'> {
  /**
   * Color variant of the button
   * @default 'default'
   */
  variant?: LoadingButtonVariant;
  /**
   * Size of the button
   * @default 'default'
   */
  size?: LoadingButtonSize;
  /**
   * Show loading state
   * When true, button will be disabled and show loading spinner
   */
  isLoading?: boolean;
  /**
   * Text to show when loading
   * If not provided, will show "Loading..." or keep original children text
   */
  loadingText?: string;
  /**
   * Make button full width
   */
  fullWidth?: boolean;
  /**
   * Show loading spinner only (hide text when loading)
   * Useful for icon-only buttons
   */
  loadingSpinnerOnly?: boolean;
  /**
   * Custom loading icon component
   * Default: Loader2 from lucide-react
   */
  loadingIcon?: React.ComponentType<{ className?: string }>;
  /**
   * Content for the tooltip
   */
  tooltip?: React.ReactNode;
}

/**
 * LoadingButton - A reusable button component with loading state
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <LoadingButton isLoading={isSubmitting}>
 *   Submit
 * </LoadingButton>
 * 
 * // With custom loading text
 * <LoadingButton 
 *   isLoading={isSaving}
 *   loadingText="Saving..."
 * >
 *   Save Changes
 * </LoadingButton>
 * 
 * // Full width button
 * <LoadingButton 
 *   isLoading={isLoading}
 *   fullWidth
 *   size="lg"
 * >
 *   Sign In
 * </LoadingButton>
 * 
 * // Icon button with loading
 * <LoadingButton 
 *   isLoading={isDeleting}
 *   variant="destructive"
 *   size="icon"
 *   loadingSpinnerOnly
 * >
 *   <Trash2 />
 * </LoadingButton>
 * 
 * // Different color variants
 * <LoadingButton variant="success" isLoading={isSaving}>Save</LoadingButton>
 * <LoadingButton variant="error" isLoading={isDeleting}>Delete</LoadingButton>
 * <LoadingButton variant="warning" isLoading={isProcessing}>Process</LoadingButton>
 * <LoadingButton variant="info" isLoading={isLoading}>Load</LoadingButton>
 * ```
 */
export const LoadingButton = React.forwardRef<
  HTMLButtonElement,
  LoadingButtonProps
>(
  (
    {
      isLoading = false,
      loadingText,
      fullWidth = false,
      loadingSpinnerOnly = false,
      loadingIcon: LoadingIcon = Loader2,
      variant = 'default',
      size = 'default',
      tooltip,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    // Determine what to show when loading
    const getLoadingContent = React.useCallback(() => {
      if (loadingSpinnerOnly) {
        return <LoadingIcon className="h-4 w-4 animate-spin" />;
      }
      
      if (loadingText) {
        return (
          <>
            <LoadingIcon className="mr-2 h-4 w-4 animate-spin" />
            {loadingText}
          </>
        );
      }
      
      // If no loadingText provided, try to keep original text with spinner
      if (typeof children === 'string') {
        return (
          <>
            <LoadingIcon className="mr-2 h-4 w-4 animate-spin" />
            {children}
          </>
        );
      }
      
      // For complex children, show spinner with default text
      return (
        <>
          <LoadingIcon className="mr-2 h-4 w-4 animate-spin" />
          Loading...
        </>
      );
    }, [isLoading, loadingText, loadingSpinnerOnly, LoadingIcon, children]);

    const button = (
      <Button
        ref={ref}
        className={cn(
          loadingButtonVariants({ variant, size }),
          fullWidth && 'w-full',
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? getLoadingContent() : children}
      </Button>
    );

    if (tooltip) {
      return <Tooltip content={tooltip}>{button}</Tooltip>;
    }

    return button;
  }
);

LoadingButton.displayName = 'LoadingButton';
