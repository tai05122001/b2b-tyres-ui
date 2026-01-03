import * as React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ModalProps {
  /** Whether the modal is open */
  open: boolean;
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void;
  /** Modal title */
  title?: React.ReactNode;
  /** Modal body content */
  children: React.ReactNode;
  /** Optional modal footer content */
  footer?: React.ReactNode;
  /** Optional className for the dialog content */
  className?: string;
  /** Optional className for the body content wrapper */
  contentClassName?: string;
  /** Optional className for the close button */
  closeClassName?: string;
  /** Modal size */
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full';
}

/**
 * Modal - A custom modal component without Radix UI.
 * Uses Framer Motion for animations and React Portal for rendering.
 */
export const Modal: React.FC<ModalProps> = ({
  open,
  onOpenChange,
  title,
  children,
  footer,
  className,
  contentClassName,
  closeClassName,
  size = 'md',
}) => {
  const contentRef = React.useRef<HTMLDivElement>(null);

  // Close on Escape key
  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };

    if (open) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onOpenChange]);

  const handleOverlayClick = React.useCallback(
    (e: React.MouseEvent) => {
      // If click is on the overlay itself (the backdrop), close the modal
      if (e.target === e.currentTarget) {
        onOpenChange(false);
      }
    },
    [onOpenChange]
  );

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    full: 'max-w-full w-full h-full',
  };

  const modalContent = (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleOverlayClick}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            ref={contentRef}
            className={cn(
              'relative w-full flex flex-col modal-custom-bg shadow-xl overflow-hidden rounded-none border table-dark-border',
              sizeClasses[size],
              className
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b table-dark-border-bottom">
              {title ? (
                <h2 className="text-[15px] font-bold table-dark-text">
                  {title}
                </h2>
              ) : <div />}
              
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className={cn(
                  'p-1 rounded-sm opacity-70 hover:opacity-100 transition-opacity focus:outline-none table-dark-text',
                  closeClassName
                )}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </button>
            </div>

            {/* Body */}
            <div
              className={cn(
                'flex-1 overflow-y-auto custom-scrollbar',
                !title && !footer ? 'p-0' : 'px-6 py-5',
                contentClassName
              )}
            >
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="px-6 py-4 border-t table-dark-border-top flex items-center justify-end gap-2">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  // Use portal to render at the end of body
  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
};

Modal.displayName = 'Modal';
