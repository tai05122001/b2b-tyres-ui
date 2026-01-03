import * as React from 'react';
import { BaseModal } from '@/components/common/BaseModal';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { useDeleteCustomer } from '@/hooks/useCustomerService';
import type { CustomerResponse } from '@/services/customerService';
import { cn } from '@/utils/cn';
import { AlertTriangle } from 'lucide-react';

export interface DeleteCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: CustomerResponse | null;
  onSuccess?: () => void;
}

/**
 * DeleteCustomerModal - Confirmation modal for deleting a customer
 */
export const DeleteCustomerModal: React.FC<DeleteCustomerModalProps> = ({
  open,
  onOpenChange,
  customer,
  onSuccess,
}) => {
  // Mutation for deleting customer using hook
  const deleteCustomerMutation = useDeleteCustomer({
    onSuccess: () => {
      // Close modal first
      onOpenChange(false);
      // Then call onSuccess callback to reset table state
      onSuccess?.();
    },
  });

  const handleClose = () => {
    if (!deleteCustomerMutation.isPending) {
      onOpenChange(false);
    }
  };

  const handleDelete = () => {
    if (!customer?.id) {
      return;
    }
    deleteCustomerMutation.mutate(customer.id);
  };

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleClose}
        disabled={deleteCustomerMutation.isPending}
        className={cn(
          'gap-2 border-0',
          'rounded-[3.2px]',
          'bg-filter-button-bg text-filter-button-text',
          'h-10 px-4',
          'hover:opacity-90'
        )}
      >
        Cancel
      </Button>
      <LoadingButton
        type="button"
        onClick={handleDelete}
        isLoading={deleteCustomerMutation.isPending}
        loadingText="Deleting..."
        className="rounded-[4px] min-w-[120px] bg-error text-white hover:bg-error/90"
      >
        Delete Customer
      </LoadingButton>
    </div>
  );

  if (!customer) {
    return null;
  }

  return (
    <BaseModal
      open={open}
      onOpenChange={handleClose}
      title="Delete Customer"
      footer={footer}
      size="md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error/10">
              <AlertTriangle className="h-5 w-5 text-error" />
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="text-base font-semibold text-foreground">
              Are you sure you want to delete this customer?
            </h3>
            <p className="text-sm text-muted-foreground">
              This action cannot be undone. The customer <span className="font-medium text-foreground">{customer.name}</span> will be permanently deleted.
            </p>
            {customer.customerCode && (
              <p className="text-xs text-muted-foreground">
                Customer Code: <span className="font-medium">{customer.customerCode}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </BaseModal>
  );
};

DeleteCustomerModal.displayName = 'DeleteCustomerModal';

