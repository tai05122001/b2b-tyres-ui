import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb = React.forwardRef<HTMLDivElement, BreadcrumbProps>(
  ({ items, className }, ref) => {
    return (
      <nav
        ref={ref}
        className={cn('flex items-center space-x-1 text-sm', className)}
        aria-label="Breadcrumb"
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isFirst = index === 0;
          
          return (
            <React.Fragment key={index}>
              {item.href && !isLast ? (
                <a
                  href={item.href}
                  className={cn(
                    'transition-colors',
                    isFirst ? 'breadcrumb-item-first' : 'text-muted-foreground',
                    'hover:text-foreground'
                  )}
                >
                  {item.label}
                </a>
              ) : (
                <span
                  className={cn(
                    isLast
                      ? 'breadcrumb-item-last font-medium'
                      : isFirst
                      ? 'breadcrumb-item-first'
                      : 'text-muted-foreground'
                  )}
                >
                  {item.label}
                </span>
              )}
              {!isLast && (
                <ChevronRight className={cn(
                  'h-4 w-4',
                  isFirst ? 'breadcrumb-item-first' : 'text-muted-foreground'
                )} />
              )}
            </React.Fragment>
          );
        })}
      </nav>
    );
  }
);

Breadcrumb.displayName = 'Breadcrumb';
