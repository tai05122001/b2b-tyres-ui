import * as React from 'react';
import { cn } from '@/utils/cn';

export interface LoginIllustrationProps {
  className?: string;
}

export const LoginIllustration: React.FC<LoginIllustrationProps> = ({
  className,
}) => {
  return (
    <div
      className={cn(
        'hidden lg:flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 p-8',
        className
      )}
    >
      <div className="max-w-md space-y-6 text-center">
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4">
            <div className="h-16 w-16 rounded-lg bg-primary/20 flex items-center justify-center">
              <svg
                className="h-8 w-8 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </div>
            <div className="h-16 w-16 rounded-lg bg-primary/20 flex items-center justify-center">
              <svg
                className="h-8 w-8 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-foreground">
            Welcome to TMA Tyres Admin
          </h3>
          <p className="text-sm text-muted-foreground">
            Manage your tyre inventory, orders, and customers all in one place.
          </p>
        </div>
      </div>
    </div>
  );
};

LoginIllustration.displayName = 'LoginIllustration';
