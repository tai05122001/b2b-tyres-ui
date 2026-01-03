import * as React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export interface NotificationItem {
  id: string;
  title: string;
  message?: string;
  time?: string;
  href?: string;
  onClick?: () => void;
}

export interface NotificationDropdownProps {
  /**
   * Notification items to display
   */
  items?: NotificationItem[];
  /**
   * Empty state message
   */
  emptyMessage?: string;
  /**
   * Label for the dropdown
   */
  label?: string;
  /**
   * "View all" link text
   */
  viewAllText?: string;
  /**
   * "View all" link href
   */
  viewAllHref?: string;
  /**
   * Custom className for trigger button
   */
  triggerClassName?: string;
  /**
   * Custom className for dropdown content
   */
  contentClassName?: string;
  /**
   * Badge count to show on trigger
   */
  badgeCount?: number;
  /**
   * Custom trigger element
   */
  trigger?: React.ReactNode;
}

/**
 * NotificationDropdown - A custom dropdown component for notifications without Radix UI
 * Does not lock body scroll when open
 * 
 * @example
 * ```tsx
 * <NotificationDropdown
 *   items={notifications}
 *   label="Thông báo"
 *   viewAllText="Xem tất cả thông báo"
 *   viewAllHref="/notifications"
 *   badgeCount={3}
 * />
 * ```
 */
export const NotificationDropdown = React.forwardRef<
  HTMLButtonElement,
  NotificationDropdownProps
>(
  (
    {
      items = [],
      emptyMessage = 'Không có thông báo mới',
      label = 'Thông báo',
      viewAllText = 'Xem tất cả thông báo',
      viewAllHref = '/notifications',
      triggerClassName,
      contentClassName,
      badgeCount,
      trigger,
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
          width: Math.min(320, window.innerWidth - 32),
        });
      } else {
        setPosition(null);
      }
    }, [isOpen]);

    const handleItemClick = React.useCallback(
      (item: NotificationItem) => {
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
              'relative text-[hsl(var(--bs-topbar-item-color))] hover:bg-[hsl(var(--bs-topbar-search-bg))] h-9 w-9 sm:h-10 sm:w-10 cursor-pointer flex items-center justify-center rounded-md transition-colors',
              triggerClassName
            )}
            aria-expanded={isOpen}
            aria-haspopup="true"
          >
            {badgeCount && badgeCount > 0 && (
              <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-error"></span>
            )}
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
                'notification-dropdown fixed z-50 max-h-[400px] overflow-y-auto overflow-x-hidden rounded-md border bg-filter-select-bg text-table-text-color shadow-md animate-in fade-in-0 zoom-in-95 slide-in-from-top-2',
                contentClassName
              )}
              style={{
                top: `${position.top}px`,
                right: `${position.right}px`,
                width: `${position.width}px`,
              }}
              role="menu"
            >
              <div className="p-2">
                <div className="px-2 py-1.5 text-sm font-semibold text-table-text-color">{label}</div>
                <div className="h-px bg-border -mx-2 my-1" />
                <div className="max-h-[300px] overflow-y-auto">
                  {items.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      {emptyMessage}
                    </div>
                  ) : (
                    <div className="py-1">
                      {items.map((item) => {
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
                            className="relative flex cursor-default select-none items-start rounded-sm px-2 py-2 text-sm outline-none transition-colors text-table-text-color hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:ring-2 focus:ring-ring"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="font-medium">{item.title}</div>
                              {item.message && (
                                <div className="text-xs text-muted-foreground mt-0.5">
                                  {item.message}
                                </div>
                              )}
                              {item.time && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {item.time}
                                </div>
                              )}
                            </div>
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
                  )}
                </div>
                {viewAllText && (
                  <>
                    <div className="h-px bg-border -mx-2 my-1" />
                    <Link
                      to={viewAllHref || '#'}
                      className="block px-2 py-1.5 text-sm cursor-pointer rounded-sm text-table-text-color hover:bg-accent hover:text-accent-foreground transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      {viewAllText}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
);

NotificationDropdown.displayName = 'NotificationDropdown';
