import * as React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/utils/cn';

export interface TableCheckboxProps
  extends React.ComponentPropsWithoutRef<typeof Checkbox> {
  /** Optional label for accessibility */
  'aria-label'?: string;
}

/**
 * TableCheckbox - A specialized checkbox for use within DataTables
 * applies consistent styling and accessibility properties.
 */
export const TableCheckbox = React.forwardRef<
  React.ElementRef<typeof Checkbox>,
  TableCheckboxProps
>(({ className, ...props }, ref) => {
  return (
    <Checkbox
      ref={ref}
      className={cn(
        'border-table-text-color data-[state=checked]:bg-table-text-color data-[state=checked]:border-table-text-color data-[state=checked]:text-white rounded-[2px] cursor-pointer',
        className
      )}
      {...props}
    />
  );
});

TableCheckbox.displayName = 'TableCheckbox';
