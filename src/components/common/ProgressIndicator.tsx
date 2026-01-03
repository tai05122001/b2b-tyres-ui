import * as React from 'react';
import { cn } from '@/utils/cn';

export interface ProgressStep {
  /** Step number */
  number: number;
  /** Step label */
  label: string;
}

export interface ProgressIndicatorProps {
  /** Array of steps */
  steps: ProgressStep[];
  /** Current active step (1-based) */
  currentStep: number;
  /** Optional className for container */
  className?: string;
}

/**
 * ProgressIndicator - A reusable progress indicator component with steps
 * 
 * Features:
 * - Visual step indicators with numbers
 * - Connecting lines between steps
 * - Active/inactive state styling
 * - Centered text labels below each step
 * 
 * @example
 * ```tsx
 * <ProgressIndicator
 *   steps={[
 *     { number: 1, label: 'Select Customer' },
 *     { number: 2, label: 'Select Supplier' },
 *   ]}
 *   currentStep={1}
 * />
 * ```
 */
export const ProgressIndicator = React.forwardRef<
  HTMLDivElement,
  ProgressIndicatorProps
>(({ steps, currentStep, className, ...props }, ref) => {
  if (steps.length === 0) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={cn('w-full', className)}
      {...props}
    >
      <div className="flex items-start justify-center">
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            {/* Step block - contains circle and label */}
            <div className="flex flex-col items-center">
              {/* Step circle */}
              <div
                className={cn(
                  'flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors',
                  currentStep >= step.number
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'bg-muted border-muted-foreground text-muted-foreground'
                )}
              >
                <span className="text-sm font-semibold">{step.number}</span>
              </div>
              
              {/* Step label - centered below circle */}
              <div
                className={cn(
                  'mt-2 text-sm font-medium transition-colors text-center',
                  currentStep >= step.number ? 'text-primary' : 'text-muted-foreground'
                )}
                style={{
                  width: 'max-content',
                  maxWidth: '120px',
                }}
              >
                {step.label}
              </div>
            </div>

            {/* Connecting line (not shown after last step) */}
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'w-24 h-1 mx-2 mt-5 transition-colors flex-shrink-0',
                  currentStep > step.number ? 'bg-primary' : 'bg-muted'
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
});

ProgressIndicator.displayName = 'ProgressIndicator';

