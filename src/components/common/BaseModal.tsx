import * as React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface BaseModalProps {
  /** Trạng thái đóng/mở của modal */
  open: boolean;
  /** Callback khi trạng thái mở thay đổi */
  onOpenChange: (open: boolean) => void;
  /** Tiêu đề của modal */
  title?: React.ReactNode;
  /** Nội dung bên trong modal */
  children: React.ReactNode;
  /** Nội dung footer (nếu có) */
  footer?: React.ReactNode;
  /** Class tùy chỉnh cho container chính */
  className?: string;
  /** Class tùy chỉnh cho phần body */
  contentClassName?: string;
  /** Kích thước của modal */
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full';
  /** Ẩn header nhưng vẫn hiển thị close button */
  hideHeader?: boolean;
  /** Class tùy chỉnh cho close button */
  closeButtonClassName?: string;
}

/**
 * BaseModal - Component Modal tùy chỉnh hoàn toàn (không dùng Radix UI)
 * Hỗ trợ Light/Dark mode, Animation mượt mà và Portal.
 */
export const BaseModal: React.FC<BaseModalProps> = ({
  open,
  onOpenChange,
  title,
  children,
  footer,
  className,
  contentClassName,
  size = 'md',
  hideHeader = false,
  closeButtonClassName,
}) => {
  const contentRef = React.useRef<HTMLDivElement>(null);

  // Đóng modal khi nhấn phím Escape
  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };

    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden'; // Ngăn scroll body khi mở modal
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onOpenChange]);

  const handleOverlayClick = React.useCallback(
    (e: React.MouseEvent) => {
      // Chỉ đóng khi click trực tiếp vào lớp nền (overlay)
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
    full: 'max-w-full w-full h-full m-0 rounded-none',
  };

  const modalUI = (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Lớp nền mờ */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleOverlayClick}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          {/* Nội dung Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            ref={contentRef}
            data-ignore-outside-click="true"
            className={cn(
              'relative w-full flex flex-col bg-table-bg text-table-text-color shadow-2xl overflow-hidden rounded-[4px] border border-table-border-color',
              sizeClasses[size],
              className
            )}
          >
            {/* Header */}
            {!hideHeader && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-table-border-color bg-table-bg">
                {title ? (
                  <h2 className="text-[15px] font-bold text-table-text-color">
                    {title}
                  </h2>
                ) : <div />}
                
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    'p-1 rounded-sm opacity-70 hover:opacity-100 transition-opacity focus:outline-none text-table-text-color',
                    closeButtonClassName
                  )}
                >
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </button>
              </div>
            )}

            {/* Body */}
            <div
              className={cn(
                'flex-1 overflow-y-auto custom-scrollbar text-table-text-color',
                !hideHeader && 'px-6 py-5',
                contentClassName
              )}
            >
              {hideHeader && (
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    'absolute top-4 right-4 z-10 p-2 rounded-sm opacity-70 hover:opacity-100 transition-opacity focus:outline-none text-table-text-color',
                    closeButtonClassName
                  )}
                >
                  <X className="h-5 w-5" />
                  <span className="sr-only">Close</span>
                </button>
              )}
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="px-6 py-4 border-t border-table-border-color flex items-center justify-end gap-2 bg-table-bg">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalUI, document.body);
};

BaseModal.displayName = 'BaseModal';
