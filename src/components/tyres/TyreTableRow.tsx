import * as React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import {
  TableRow,
  TableCell,
} from '@/components/ui/table';
import { TableActionButton } from '@/components/common/TableActionButton';
import { TyreStatusBadge } from '@/components/common/TyreStatusBadge';
import { cn } from '@/utils/cn';
import { formatCurrencyUSD } from '@/utils/string';
import type { Tyre } from '@/types';
import defaultTyreImage from '@/assets/default.png';

export interface TyreTableRowProps {
  tyre: Tyre;
  onEdit?: (tyre: Tyre) => void;
  onDelete?: (tyre: Tyre) => void;
  className?: string;
}

export const TyreTableRow = React.forwardRef<
  HTMLTableRowElement,
  TyreTableRowProps
>(({ tyre, onEdit, onDelete, className }, ref) => {
  const handleEdit = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onEdit?.(tyre);
    },
    [tyre, onEdit]
  );

  const handleDelete = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onDelete?.(tyre);
    },
    [tyre, onDelete]
  );


  return (
    <TableRow
      ref={ref}
      className={cn(
        'table-dark-bg table-dark-row-border table-dark-no-hover',
        className
      )}
    >
      <TableCell className="py-4 table-dark-text">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
              <img
              src={tyre.imageUrl || defaultTyreImage}
                alt={tyre.name}
              className="max-h-full max-w-full object-contain object-center"
              />
          </div>
          <div className="flex flex-col min-w-0">
            <span 
              className="font-semibold leading-tight table-dark-text" 
              style={{ fontSize: '15px' }}
            >
              {tyre.name}
            </span>
            <span 
              className="line-clamp-1 mt-0.5 table-dark-text" 
              style={{ fontSize: '13px', opacity: 0.8 }}
            >
              {tyre.description || `${tyre.brand} - ${tyre.size}`}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell className="py-4 table-dark-text">
        <span className="text-sm table-dark-text">{tyre.category}</span>
      </TableCell>
      <TableCell className="py-4 table-dark-text">
        <span className="font-medium table-dark-text text-sm">
          {formatCurrencyUSD(tyre.price)}
        </span>
      </TableCell>
      <TableCell className="py-4">
        <TyreStatusBadge status={tyre.status} />
      </TableCell>
      <TableCell className="py-4 text-right">
        <div className="flex items-center justify-start gap-2">
          <TableActionButton
            variant="default"
            icon={Pencil}
            onClick={handleEdit}
            aria-label={`Edit ${tyre.name}`}
          />
          <TableActionButton
            variant="danger"
            icon={Trash2}
            onClick={handleDelete}
            aria-label={`Delete ${tyre.name}`}
          />
        </div>
      </TableCell>
    </TableRow>
  );
});

TyreTableRow.displayName = 'TyreTableRow';
