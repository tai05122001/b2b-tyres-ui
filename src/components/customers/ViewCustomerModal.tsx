import * as React from 'react';
import { BaseModal } from '@/components/common/BaseModal';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { formatDateTime } from '@/utils/date';
import { cn } from '@/utils/cn';
import type { Customer } from '@/types';

export interface ViewCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

/**
 * Get status indicator variant for StatusIndicator component
 */
const getStatusIndicatorVariant = (status: string): 'blue' | 'green' | 'red' => {
  switch (status) {
    case 'active':
      return 'green';
    case 'inactive':
      return 'red';
    case 'pending':
      return 'blue';
    default:
      return 'blue';
  }
};

/**
 * Get status label for display
 */
const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'inactive':
      return 'Inactive';
    case 'pending':
      return 'Pending';
    default:
      return status;
  }
};


/**
 * ViewCustomerModal - Modal component to display customer details
 */
export const ViewCustomerModal: React.FC<ViewCustomerModalProps> = ({
  open,
  onOpenChange,
  customer,
}) => {
  if (!customer) {
    return null;
  }

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onOpenChange(false)}
        className={cn(
          'gap-2 border-0',
          'rounded-[3.2px]',
          'bg-filter-button-bg text-filter-button-text',
          'h-10 px-4',
          'hover:opacity-90'
        )}
      >
        Close
      </Button>
    </div>
  );

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title="Customer Details"
      footer={footer}
      size="2xl"
    >
      <div className="space-y-6">
        {/* Basic Information Section */}
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-foreground border-b border-border pb-2">
            Basic Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Customer Name</label>
              <p className="text-sm text-foreground font-medium">{customer.name}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Email</label>
              <p className="text-sm text-foreground">{customer.email || '-'}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Phone</label>
              <p className="text-sm text-foreground">{customer.phone || '-'}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Status</label>
              <br/>
              <StatusIndicator
                variant={getStatusIndicatorVariant(customer.status)}
                label={getStatusLabel(customer.status)}
              />
            </div>
            {customer.country && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Country</label>
                <p className="text-sm text-foreground">{customer.country}</p>
              </div>
            )}
          </div>
        </div>

        {/* Company Information Section */}
        {(customer.company || customer.address || customer.country) && (
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground border-b border-border pb-2">
              Company Information
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {customer.company && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Company Name</label>
                  <p className="text-sm text-foreground">{customer.company}</p>
                </div>
              )}
              {customer.country && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Country</label>
                  <p className="text-sm text-foreground">{customer.country}</p>
                </div>
              )}
              {customer.address && (
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-muted-foreground">Address</label>
                  <p className="text-sm text-foreground">{customer.address}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timestamps Section */}
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-foreground border-b border-border pb-2">
            Timestamps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Created At</label>
              <p className="text-sm text-foreground">
                {customer.created_at ? formatDateTime(customer.created_at) : '-'}
              </p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Updated At</label>
              <p className="text-sm text-foreground">
                {customer.updated_at ? formatDateTime(customer.updated_at) : '-'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </BaseModal>
  );
};

ViewCustomerModal.displayName = 'ViewCustomerModal';

