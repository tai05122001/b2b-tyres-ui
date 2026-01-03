import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { tableActionButtonVariants, type TableActionButtonVariant, type TableActionButtonSize } from './variants/table-action-button-variants';
import { Tooltip } from './Tooltip';

export interface TableActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'variant' | 'size'> {
  /**
   * Color variant of the button
   * @default 'default'
   */
  variant?: TableActionButtonVariant;
  /**
   * Size of the button
   * @default 'default'
   */
  size?: TableActionButtonSize;
  /**
   * Show loading state
   * When true, button will be disabled and show loading spinner
   */
  isLoading?: boolean;
  /**
   * Custom loading icon component
   * Default: Loader2 from lucide-react
   */
  loadingIcon?: React.ComponentType<{ className?: string }>;
  /**
   * Icon to display in the button
   * Required for icon-only action buttons
   */
  icon?: React.ComponentType<{ className?: string }>;
  /**
   * Accessible label for the button
   * Required for icon-only buttons for accessibility
   */
  'aria-label': string;
}

/**
 * TableActionButton - A specialized button component for table actions
 * 
 * Features:
 * - Soft button styles (light background with colored text)
 * - Hover effect: transitions to solid background with white text
 * - Icon-only design optimized for table rows
 * - Loading state support
 * 
 * @example
 * ```tsx
 * // Default variant (soft secondary)
 * <TableActionButton
 *   icon={Pencil}
 *   aria-label="Edit item"
 *   onClick={handleEdit}
 * />
 * 
 * // Danger variant (soft danger)
 * <TableActionButton
 *   variant="danger"
 *   icon={Trash2}
 *   aria-label="Delete item"
 *   onClick={handleDelete}
 * />
 * 
 * // With loading state
 * <TableActionButton
 *   variant="danger"
 *   icon={Trash2}
 *   aria-label="Delete item"
 *   isLoading={isDeleting}
 *   onClick={handleDelete}
 * />
 * 
 * // Different sizes
 * <TableActionButton size="sm" icon={Edit} aria-label="Edit" />
 * <TableActionButton size="lg" icon={Edit} aria-label="Edit" />
 * ```
 */
export const TableActionButton = React.forwardRef<
  HTMLButtonElement,
  TableActionButtonProps
>(
  (
    {
      variant = 'default',
      size = 'default',
      isLoading = false,
      loadingIcon: LoadingIcon = Loader2,
      icon: Icon,
      className,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const renderContent = React.useCallback(() => {
      if (isLoading) {
        return <LoadingIcon className="h-4 w-4 animate-spin" />;
      }
      
      if (Icon) {
        return <Icon className="h-4 w-4" />;
      }
      
      return children;
    }, [isLoading, Icon, LoadingIcon, children]);

    const button = (
      <button
        ref={ref}
        className={cn(
          tableActionButtonVariants({ variant, size }),
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {renderContent()}
      </button>
    );

    return (
      <Tooltip content={props['aria-label']}>
        {button}
      </Tooltip>
    );
  }
);

TableActionButton.displayName = 'TableActionButton';
