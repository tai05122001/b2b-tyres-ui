import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

interface SocialLoginButtonsProps {
  className?: string;
  onGoogleClick?: () => void;
  onFacebookClick?: () => void;
  onGitHubClick?: () => void;
}

export const SocialLoginButtons: React.FC<SocialLoginButtonsProps> = ({
  className,
  onGoogleClick,
  onFacebookClick,
  onGitHubClick,
}) => {
  return (
    <div className={cn('flex items-center justify-center gap-3', className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onGoogleClick}
        className="h-10 w-10 rounded-md bg-[#eef2f5] border-0"
        aria-label="Sign in with Google"
      >
        <span className="text-base font-bold text-[#383d44]">G</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onFacebookClick}
        className="h-10 w-10 rounded-md bg-[rgb(238,242,247)] border-0"
        aria-label="Sign in with Facebook"
      >
        <span className="text-base font-bold text-[#383d44]">f</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onGitHubClick}
        className="h-10 w-10 rounded-md bg-[rgb(238,242,247)] border-0"
        aria-label="Sign in with GitHub"
      >
        <svg
          className="h-5 w-5 text-[#383d44]"
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            clipRule="evenodd"
          />
        </svg>
      </Button>
    </div>
  );
};

SocialLoginButtons.displayName = 'SocialLoginButtons';
