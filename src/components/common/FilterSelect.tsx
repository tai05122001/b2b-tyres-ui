import * as React from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface FilterSelectProps {
  /**
   * Label text displayed above the select
   */
  label?: string;
  /**
   * Selected value
   */
  value: string;
  /**
   * Callback when value changes
   */
  onValueChange: (value: string) => void;
  /**
   * Placeholder text
   */
  placeholder?: string;
  /**
   * Options to display
   */
  options: Array<{ value: string; label: string }>;
  /**
   * Custom className
   */
  className?: string;
  /**
   * Height of the trigger
   * @default 'h-10'
   */
  triggerHeight?: string;
  /**
   * Preferred placement of the dropdown
   */
  placement?: 'top' | 'bottom' | 'auto';
}

/**
 * FilterSelect - A custom Select component for filters without Radix UI
 * Does not lock body scroll when open
 * 
 * @example
 * ```tsx
 * <FilterSelect
 *   value={filterValue}
 *   onValueChange={(value) => setFilterValue(value)}
 *   placeholder="Select option"
 *   options={[
 *     { value: 'all', label: 'All' },
 *     { value: 'option1', label: 'Option 1' },
 *   ]}
 * />
 * ```
 */
export const FilterSelect = React.forwardRef<
  HTMLButtonElement,
  FilterSelectProps
>(
  (
    {
      label,
      value,
      onValueChange,
      placeholder = 'Select option',
      options,
      className,
      triggerHeight = 'h-10',
      placement = 'auto',
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const contentRef = React.useRef<HTMLDivElement>(null);

    // Merge refs
    React.useImperativeHandle(ref, () => triggerRef.current!);

    // Find selected option label
    const selectedOption = options.find((opt) => opt.value === value);
    const displayValue = selectedOption?.label || placeholder;

    // Close dropdown when clicking outside
    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          contentRef.current &&
          !contentRef.current.contains(event.target as Node) &&
          triggerRef.current &&
          !triggerRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
          document.removeEventListener('click', handleClickOutside, true);
        };
      }
    }, [isOpen]);

    // Close on Escape key
    React.useEffect(() => {
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('keydown', handleEscape);
        return () => {
          document.removeEventListener('keydown', handleEscape);
        };
      }
    }, [isOpen]);

    const handleSelect = React.useCallback(
      (optionValue: string) => {
        onValueChange(optionValue);
        // Đảm bảo state cha đã cập nhật trước khi đóng dropdown
        requestAnimationFrame(() => {
          setIsOpen(false);
        });
      },
      [onValueChange]
    );

    // Calculate position for dropdown
    const [position, setPosition] = React.useState<{
      top: number;
      left: number;
      width: number;
      placement: 'bottom' | 'top';
    } | null>(null);

    const updatePosition = React.useCallback(() => {
      if (isOpen && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const dropdownHeight = 200; // Estimated height
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        
        let finalPlacement: 'top' | 'bottom' = 'bottom';
        
        if (placement === 'auto') {
          finalPlacement = spaceBelow < dropdownHeight && spaceAbove > dropdownHeight ? 'top' : 'bottom';
        } else {
          finalPlacement = placement;
        }

        setPosition({
          top: finalPlacement === 'top' ? rect.top - 4 : rect.bottom + 4,
          left: rect.left,
          width: rect.width,
          placement: finalPlacement,
        });
      }
    }, [isOpen, placement]);

    React.useEffect(() => {
      if (isOpen) {
        updatePosition();
        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);
        return () => {
          window.removeEventListener('scroll', updatePosition, true);
          window.removeEventListener('resize', updatePosition);
        };
      } else {
        setPosition(null);
      }
    }, [isOpen, updatePosition]);

    return (
      <div className="w-full" data-ignore-outside-click="true">
        {label && (
          <label className="block text-sm font-medium text-foreground mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <button
            ref={triggerRef}
            type="button"
            data-ignore-outside-click="true"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
            className={cn(
              'flex w-full items-center justify-between rounded-md border border-input table-dark-search-border bg-filter-select-bg text-table-text-color px-3 py-2 text-sm ring-offset-background focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
              triggerHeight,
              !selectedOption && 'text-muted-foreground',
              className
            )}
            aria-expanded={isOpen}
            aria-haspopup="menu"
          >
            <span className="line-clamp-1 text-left">{displayValue}</span>
            <ChevronDown
              className={cn(
                'h-4 w-4 opacity-50 transition-transform',
                isOpen && 'rotate-180'
              )}
            />
          </button>

        {isOpen && position && createPortal(
          <div
            data-ignore-outside-click="true"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Backdrop to prevent body scroll lock - transparent */}
            <div
              className="fixed inset-0 z-[9998]"
              data-ignore-outside-click="true"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
              }}
              aria-hidden="true"
            />
            {/* Dropdown content */}
            <div
              ref={contentRef}
              role="menu"
              data-ignore-outside-click="true"
              className={cn(
                "filter-select-dropdown fixed z-[9999] max-h-[300px] min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-filter-select-bg text-table-text-color shadow-md animate-in fade-in-0 zoom-in-95",
                position.placement === 'bottom' ? "slide-in-from-top-2" : "slide-in-from-bottom-2"
              )}
              style={{
                top: `${position.top}px`,
                left: `${position.left}px`,
                width: `${position.width}px`,
                transform: position.placement === 'top' ? 'translateY(-100%)' : 'none',
              }}
            >
              <div className="p-1">
                {options.map((option) => {
                  const isSelected = option.value === value;
                  return (
                    <button
                      type="button"
                      key={option.value}
                      role="menuitem"
                      aria-selected={isSelected}
                      data-ignore-outside-click="true"
                      onPointerDown={(e) => e.stopPropagation()}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(option.value);
                      }}
                      className={cn(
                        'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors text-table-text-color hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
                        isSelected && 'bg-accent text-accent-foreground'
                      )}
                    >
                      {isSelected && (
                        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
        </div>
      </div>
    );
  }
);

FilterSelect.displayName = 'FilterSelect';
