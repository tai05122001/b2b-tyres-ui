import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 uppercase tracking-wider',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground',
        primary:
          'border-transparent bg-bs-primary text-white',
        secondary:
          'border-transparent bg-bs-secondary text-white',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground',
        success:
          'border-transparent bg-bs-success text-white',
        warning:
          'border-transparent bg-bs-warning text-white',
        info:
          'border-transparent bg-bs-info text-white',
        danger:
          'border-transparent bg-bs-danger text-white',
        dark:
          'border-transparent bg-bs-dark text-white',
        purple:
          'border-transparent bg-bs-purple text-white',
        pink:
          'border-transparent bg-bs-pink text-white',
        orange:
          'border-transparent bg-bs-orange text-white',
        outline: 'text-foreground border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);
