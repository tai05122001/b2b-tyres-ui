import * as React from 'react';
import { Link } from 'react-router-dom';
import { type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface UserMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  variant?: 'default' | 'danger';
}

export interface UserDropdownProps {
  /**
   * Menu items to display
   */
  items?: UserMenuItem[];
  /**
   * Custom trigger element
   */
  trigger?: React.ReactNode;
  /**
   * Custom className for trigger button
   */
  triggerClassName?: string;
  /**
   * Custom className for dropdown content
   */
  contentClassName?: string;
}

/**
 * UserDropdown - A custom dropdown component for user menu without Radix UI
 * Does not lock body scroll when open
 */
export const UserDropdown = React.forwardRef<
  HTMLButtonElement,
  UserDropdownProps
>(
  (
    {
      items = [],
      trigger,
      triggerClassName,
      contentClassName,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const contentRef = React.useRef<HTMLDivElement>(null);

    // Merge refs
    React.useImperativeHandle(ref, () => triggerRef.current!);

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
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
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

    // Calculate position for dropdown
    const [position, setPosition] = React.useState<{
      top: number;
      right: number;
      width: number;
    } | null>(null);

    React.useEffect(() => {
      if (isOpen && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setPosition({
          top: rect.bottom + 8,
          right: window.innerWidth - rect.right,
          width: 160, // Standard width for user dropdown
        });
      } else {
        setPosition(null);
      }
    }, [isOpen]);

    const handleItemClick = React.useCallback(
      (item: UserMenuItem) => {
        if (item.onClick) {
          item.onClick();
        }
        setIsOpen(false);
      },
      []
    );

    // Check if trigger is a button element to avoid nesting buttons
    const isTriggerButton = React.useMemo(() => {
      if (!trigger || !React.isValidElement(trigger)) return false;

      // Check if it's a native button element
      if (trigger.type === 'button') return true;

      // Check if it's a Button component by checking displayName or component name
      if (typeof trigger.type === 'function') {
        const componentType = trigger.type as any;
        const componentName = componentType.displayName || componentType.name;
        return componentName === 'Button' || componentName?.includes('Button');
      }

      return false;
    }, [trigger]);

    // Create stable ref callback to merge refs
    const mergedRef = React.useCallback((node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      // Handle original ref if it exists
      const originalRef = trigger && React.isValidElement(trigger) ? (trigger as any)?.ref : null;
      if (typeof originalRef === 'function') {
        originalRef(node);
      } else if (originalRef && typeof originalRef === 'object' && originalRef.current !== undefined) {
        originalRef.current = node;
      }
    }, [trigger]);

    return (
      <div className="relative">
        {trigger ? (
          isTriggerButton && React.isValidElement(trigger) ? (
            // Clone button element and merge props to avoid nesting buttons
            React.cloneElement(trigger as React.ReactElement<any>, {
              ref: mergedRef,
              onClick: (e: React.MouseEvent) => {
                e.stopPropagation();
                setIsOpen(!isOpen);
                // Call original onClick if it exists
                const originalOnClick = trigger && React.isValidElement(trigger) ? (trigger as any).props?.onClick : null;
                if (originalOnClick) {
                  originalOnClick(e);
                }
              },
              'aria-expanded': isOpen,
              'aria-haspopup': 'true',
            })
          ) : (
            // Wrap non-button trigger in button
            <button 
              ref={triggerRef}
              type="button"
              onClick={() => setIsOpen(!isOpen)} 
              className="flex items-center p-0 border-none bg-transparent cursor-pointer focus:outline-none"
              aria-expanded={isOpen}
              aria-haspopup="true"
            >
              {trigger}
            </button>
          )
        ) : (
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              'flex items-center gap-2 text-[hsl(var(--bs-topbar-item-color))] h-9 px-2 cursor-pointer rounded-md hover:bg-[hsl(var(--bs-topbar-search-bg))] transition-colors',
              triggerClassName
            )}
            aria-expanded={isOpen}
            aria-haspopup="true"
          >
            {/* Default trigger content if needed */}
          </button>
        )}

        {isOpen && position && (
          <>
            {/* Backdrop to prevent body scroll lock - transparent */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />
            {/* Dropdown content */}
            <div
              ref={contentRef}
              className={cn(
                'user-dropdown fixed z-50 overflow-hidden rounded-md border bg-filter-select-bg text-table-text-color shadow-md animate-in fade-in-0 zoom-in-95 slide-in-from-top-2',
                contentClassName
              )}
              style={{
                top: `${position.top}px`,
                right: `${position.right}px`,
                width: `${position.width}px`,
              }}
              role="menu"
            >
              <div className="p-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const content = (
                    <div
                      key={item.id}
                      role="menuitem"
                      tabIndex={0}
                      onClick={() => handleItemClick(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleItemClick(item);
                        }
                      }}
                      className={cn(
                        'relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-2 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground dark:hover:bg-[#2f3943] dark:focus:bg-[#2f3943]',
                        item.variant === 'danger' && 'text-error hover:text-error hover:bg-error/10'
                      )}
                    >
                      <Icon className="mr-2 h-[18px] w-[18px]" />
                      <span>{item.label}</span>
                    </div>
                  );

                  if (item.href) {
                    return (
                      <Link
                        key={item.id}
                        to={item.href}
                        className="block"
                        onClick={() => setIsOpen(false)}
                      >
                        {content}
                      </Link>
                    );
                  }

                  return content;
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
);

UserDropdown.displayName = 'UserDropdown';
