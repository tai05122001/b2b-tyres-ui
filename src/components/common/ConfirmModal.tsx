import * as React from 'react';
import { AlertTriangle } from 'lucide-react';
import { BaseModal } from '@/components/common/BaseModal';
import { ModalCancelButton } from '@/components/common/ModalCancelButton';
import { LoadingButton } from '@/components/common/LoadingButton';

interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  onOpenChange,
  title = 'Xác nhận',
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  variant = 'warning',
  onConfirm,
  isLoading = false,
}) => {
  const handleConfirm = React.useCallback(async () => {
    await onConfirm();
    onOpenChange(false);
  }, [onConfirm, onOpenChange]);

  const variantStyles = {
    danger: {
      icon: 'text-error',
      button: 'bg-error hover:bg-error/90 text-white',
    },
    warning: {
      icon: 'text-warning',
      button: 'bg-warning hover:bg-warning/90 text-white',
    },
    info: {
      icon: 'text-info',
      button: 'bg-info hover:bg-info/90 text-white',
    },
  };

  const styles = variantStyles[variant];

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      className="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <div className={`flex-shrink-0 ${styles.icon}`}>
            <AlertTriangle className="h-6 w-6" />
          </div>
          <p className="text-sm text-foreground flex-1">{message}</p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-table-border-color">
          <ModalCancelButton
            onClick={() => onOpenChange(false)}
            isLoading={isLoading}
          >
            {cancelText}
          </ModalCancelButton>
          <LoadingButton
            onClick={handleConfirm}
            isLoading={isLoading}
            loadingText="Đang xử lý..."
            className={`gap-2 rounded-[3.2px] h-10 px-4 ${styles.button}`}
          >
            {confirmText}
          </LoadingButton>
        </div>
      </div>
    </BaseModal>
  );
};

ConfirmModal.displayName = 'ConfirmModal';

