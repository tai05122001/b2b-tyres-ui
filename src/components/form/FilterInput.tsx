import * as React from 'react';
import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils/cn';

export interface FilterInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  /**
   * Label text displayed above the input
   */
  label?: string;
  /**
   * Value of the input
   */
  value: string;
  /**
   * Callback when value changes
   */
  onChange: (value: string) => void;
  /**
   * Callback when clear button is clicked
   */
  onClear?: () => void;
  /**
   * Show clear button when input has value
   * @default true
   */
  showClearButton?: boolean;
}

/**
 * FilterInput - Input component with clear button for filter fields
 * 
 * @example
 * ```tsx
 * <FilterInput
 *   placeholder="Product Name"
 *   value={filterValue}
 *   onChange={(value) => setFilterValue(value)}
 *   onClear={() => setFilterValue('')}
 * />
 * ```
 */
export const FilterInput = React.forwardRef<HTMLInputElement, FilterInputProps>(
  (
    {
      label,
      value,
      onChange,
      onClear,
      showClearButton = true,
      className,
      ...props
    },
    ref
  ) => {
    const hasValue = value && value.length > 0;

    const handleClear = React.useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        if (onClear) {
          onClear();
        } else {
          onChange('');
        }
      },
      [onChange, onClear]
    );

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-table-text-color mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <Input
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              'h-10 pr-9 table-dark-search-border bg-filter-select-bg text-table-text-color focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none',
              className
            )}
            {...props}
          />
          {showClearButton && hasValue && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Clear input"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

FilterInput.displayName = 'FilterInput';
