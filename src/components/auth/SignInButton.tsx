import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

export interface SignInButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  children?: React.ReactNode;
}

export const SignInButton: React.FC<SignInButtonProps> = ({
  isLoading = false,
  children,
  className,
  disabled,
  ...props
}) => {
  return (
    <Button
      type="submit"
      className={cn(
        'w-full',
        'bg-[#1b84ef] text-white hover:bg-[#1b84ef]/90',
        'focus-visible:ring-[#1b84ef]',
        'transition-colors',
        className
      )}
      size="lg"
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? 'Signing in...' : children || 'Sign In'}
    </Button>
  );
};

SignInButton.displayName = 'SignInButton';
