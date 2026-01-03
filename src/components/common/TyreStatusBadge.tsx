import * as React from 'react';
import { StatusIndicator } from './StatusIndicator';
import type { TyreStatus } from '@/types';
import type { StatusIndicatorProps } from './StatusIndicator';

export interface TyreStatusBadgeProps {
  status: TyreStatus;
  className?: string;
}

const statusConfig: Record<
  TyreStatus,
  { label: string; variant: StatusIndicatorProps['variant'] }
> = {
  in_stock: {
    label: 'In Stock',
    variant: 'green',
  },
  low_stock: {
    label: 'Low Stock',
    variant: 'blue',
  },
  out_of_stock: {
    label: 'Out of Stock',
    variant: 'red',
  },
  on_order: {
    label: 'On Order',
    variant: 'blue',
  },
  discontinued: {
    label: 'Discontinued',
    variant: 'red',
  },
};

export const TyreStatusBadge = React.forwardRef<
  HTMLDivElement,
  TyreStatusBadgeProps
>(({ status, className }, ref) => {
  const config = statusConfig[status];

  return (
    <StatusIndicator
      ref={ref}
      variant={config.variant}
      label={config.label}
      className={className}
    />
  );
});

TyreStatusBadge.displayName = 'TyreStatusBadge';
