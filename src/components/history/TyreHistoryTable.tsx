import * as React from 'react';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { FilterInput } from '@/components/form/FilterInput';
import { FilterSelect } from '@/components/common/FilterSelect';
import { formatDateTime } from '@/utils/date';
import type { TyreSendHistory, TyreSendHistoryFilters } from '@/types';
import { Mail, MessageCircle } from 'lucide-react';

export interface TyreHistoryTableProps {
  data: TyreSendHistory[];
  isLoading?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  currentPage?: number;
  totalPages?: number;
  totalRecords?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  filters?: TyreSendHistoryFilters;
  onFiltersChange?: (filters: TyreSendHistoryFilters) => void;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: (key: string) => void;
  tabs?: React.ReactNode;
}


export const TyreHistoryTable: React.FC<TyreHistoryTableProps> = ({
  data,
  isLoading = false,
  searchValue = '',
  onSearchChange,
  currentPage = 1,
  totalPages = 1,
  totalRecords = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  filters = {},
  onFiltersChange,
  sortBy,
  sortDirection,
  onSort,
  tabs,
}) => {
  const columns: ColumnDef<TyreSendHistory>[] = React.useMemo(
    () => [
      {
        key: 'customer_name',
        header: 'Customer Name',
        type: 'text',
        accessor: (item) => item.customer_name,
        sortable: true,
      },
      {
        key: 'contact',
        header: 'Contact Info',
        type: 'custom',
        accessor: (item) => item.customer_email,
        render: (_, item) => (
          <div className="flex flex-col gap-1">
            <span className="text-sm table-dark-text">{item.customer_email}</span>
            <span className="text-xs text-muted-foreground">{item.customer_whatsapp}</span>
          </div>
        ),
      },
      {
        key: 'tyres',
        header: 'Sent Tyres',
        type: 'custom',
        accessor: (item) => item.tyres.length,
        render: (_, item) => (
          <div className="flex flex-col gap-1 py-1">
            {item.tyres.map((tyre, index) => (
              <div key={`${tyre.product_name}-${index}`} className="text-xs border-b border-border/50 pb-1 last:border-0 last:pb-0">
                <span className="font-medium">{tyre.product_name}</span>
                <span className="text-muted-foreground ml-1">({tyre.brand} - {tyre.pattern})</span>
              </div>
            ))}
          </div>
        ),
      },
      {
        key: 'source',
        header: 'Source',
        type: 'custom',
        accessor: (item) => item.source,
        sortable: true,
        render: (source) => (
          <div className="flex items-center gap-2">
            {source === 'email' ? (
              <Mail className="w-4 h-4 text-blue-500" />
            ) : (
              <MessageCircle className="w-4 h-4 text-green-500" />
            )}
            <span className="capitalize text-sm">{source}</span>
          </div>
        ),
      },
      {
        key: 'sent_at',
        header: 'Sent At',
        type: 'custom',
        accessor: (item) => item.sent_at,
        sortable: true,
        render: (date) => (
          <span className="text-sm text-table-text-color">{formatDateTime(date)}</span>
        ),
      },
    ],
    []
  );

  const filterOptions = React.useMemo(
    () => [
      {
        key: 'customer_name',
        label: 'By Customer Name',
        render: () => (
          <FilterInput
            label="Customer Name"
            placeholder="Search customer..."
            value={filters.customer_name || ''}
            onChange={(value) => onFiltersChange?.({ ...filters, customer_name: value })}
            onClear={() => {
              const updatedFilters = { ...filters };
              delete updatedFilters.customer_name;
              onFiltersChange?.(updatedFilters);
            }}
          />
        ),
      },
      {
        key: 'source',
        label: 'By Source',
        render: () => (
          <FilterSelect
            label="Source"
            value={filters.source || 'all'}
            onValueChange={(value) => {
              const newValue = value === 'all' ? undefined : (value as 'email' | 'whatsapp');
              onFiltersChange?.({ ...filters, source: newValue });
            }}
            options={[
              { value: 'all', label: 'All Sources' },
              { value: 'email', label: 'Email' },
              { value: 'whatsapp', label: 'WhatsApp' },
            ]}
          />
        ),
      },
    ],
    [filters, onFiltersChange]
  );

  return (
    <DataTable<TyreSendHistory>
      data={data}
      columns={columns}
      isLoading={isLoading}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      currentPage={currentPage}
      totalPages={totalPages}
      totalRecords={totalRecords}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSort={onSort}
      filterOptions={filterOptions}
      getRowKey={(item) => item.id}
      tabs={tabs}
    />
  );
};
