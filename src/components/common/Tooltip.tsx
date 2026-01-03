import * as React from 'react';
import {
  Tooltip as TooltipRoot,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '@/components/ui/tooltip';
import { cn } from '@/utils/cn';

export interface TooltipProps {
  /** The element that triggers the tooltip */
  children: React.ReactNode;
  /** The content to display inside the tooltip */
  content: React.ReactNode;
  /** 
   * The side of the trigger to display the tooltip on
   * @default 'top'
   */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 
   * The alignment of the tooltip relative to the trigger
   * @default 'center'
   */
  align?: 'start' | 'center' | 'end';
  /** Optional delay before showing the tooltip in ms */
  delayDuration?: number;
  /** Optional className for the tooltip content */
  className?: string;
}

/**
 * Tooltip component - A consistent wrapper for displaying tooltips.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  side = 'top',
  align = 'center',
  delayDuration = 200,
  className,
}) => {
  if (!content) return <>{children}</>;

  return (
    <TooltipProvider delayDuration={delayDuration}>
      <TooltipRoot>
        <TooltipTrigger asChild>
          {children}
        </TooltipTrigger>
        <TooltipContent 
          side={side} 
          align={align} 
          className={cn(
            'bg-filter-select-bg text-table-text-color',
            className
          )}
        >
          {content}
        </TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
};

Tooltip.displayName = 'Tooltip';
