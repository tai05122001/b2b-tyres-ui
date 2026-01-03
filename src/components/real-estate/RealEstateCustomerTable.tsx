import * as React from 'react';
import { DataTable, type ColumnDef, getSelectionColumn } from '@/components/common/DataTable';
import { FilterInput } from '@/components/form/FilterInput';
import { formatDateTime } from '@/utils/date';
import type { RealEstateCustomer, RealEstateCustomerFilters } from '@/types';

export interface RealEstateCustomerTableProps {
  customers: RealEstateCustomer[];
  isLoading?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  currentPage?: number;
  totalPages?: number;
  totalRecords?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  selectedRows?: Set<string | number>;
  onSelectionChange?: (selectedRows: Set<string | number>) => void;
  onClearSelection?: () => void;
  filters?: RealEstateCustomerFilters;
  onFiltersChange?: (filters: RealEstateCustomerFilters) => void;
  /** Sorting props */
  sortBy?: string;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: (key: string) => void;
  /** Handler for importing CSV */
  onImportCSV?: () => void;
  /** Loading state for CSV import */
  isImporting?: boolean;
  /** Handler for sending information to selected customers */
  onSendToCustomers?: () => void;
  /** Loading state for sending info */
  isSending?: boolean;
  /** Handler for opening send info modal */
  onOpenSendModal?: () => void;
}


export const RealEstateCustomerTable = React.forwardRef<HTMLDivElement, RealEstateCustomerTableProps>(
  (
    {
      customers,
      isLoading = false,
      searchValue = '',
      onSearchChange,
      currentPage = 1,
      totalPages = 1,
      totalRecords = 0,
      pageSize = 10,
      onPageChange,
      onPageSizeChange,
      selectedRows = new Set(),
      onSelectionChange,
      onClearSelection,
      filters = {},
      onFiltersChange,
      sortBy,
      sortDirection,
      onSort,
      onImportCSV,
      isImporting = false,
      onSendToCustomers,
      isSending = false,
      onOpenSendModal,
    },
    ref
  ) => {
    const handleSendToCustomers = React.useCallback(() => {
      onSendToCustomers?.();
    }, [onSendToCustomers]);

    const handleOpenSendModal = React.useCallback(() => {
      onOpenSendModal?.();
    }, [onOpenSendModal]);

    const handleFilterChange = React.useCallback(
      (key: keyof RealEstateCustomerFilters, value: string) => {
        onFiltersChange?.({
          ...filters,
          [key]: value === 'all' ? undefined : value,
        });
      },
      [filters, onFiltersChange]
    );

    const columns: ColumnDef<RealEstateCustomer>[] = React.useMemo(
      () => [
        getSelectionColumn<RealEstateCustomer>(),
        {
          key: 'name',
          header: 'Name',
          type: 'text',
          accessor: (item) => item.name,
          sortable: true,
        },
        {
          key: 'email',
          header: 'Email',
          type: 'text',
          accessor: (item) => item.email,
          sortable: true,
        },
        {
          key: 'whatsapp',
          header: 'WhatsApp',
          type: 'text',
          accessor: (item) => item.whatsapp,
          sortable: true,
        },
        {
          key: 'phone',
          header: 'Phone',
          type: 'text',
          accessor: (item) => item.phone || '-',
          sortable: true,
        },
        {
          key: 'address',
          header: 'Address',
          type: 'text',
          accessor: (item) => item.address || '-',
          sortable: true,
        },
        {
          key: 'notes',
          header: 'Notes',
          type: 'text',
          accessor: (item) => item.notes || '-',
          sortable: true,
        },
        {
          key: 'created_at',
          header: 'Created At',
          type: 'custom',
          accessor: (item) => item.created_at,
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
          key: 'name',
          label: 'By Name',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Name"
              placeholder="Enter customer name"
              value={filters.name || ''}
              onChange={(value) => handleFilterChange('name', value)}
              onClear={() => handleFilterChange('name', 'all')}
            />
          ),
          onToggle: () => {
            if (filters.name) {
              handleFilterChange('name', 'all');
            }
          },
        },
        {
          key: 'email',
          label: 'By Email',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Email"
              placeholder="Enter email address"
              value={filters.email || ''}
              onChange={(value) => handleFilterChange('email', value)}
              onClear={() => handleFilterChange('email', 'all')}
            />
          ),
          onToggle: () => {
            if (filters.email) {
              handleFilterChange('email', 'all');
            }
          },
        },
        {
          key: 'whatsapp',
          label: 'By WhatsApp',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="WhatsApp"
              placeholder="Enter WhatsApp number"
              value={filters.whatsapp || ''}
              onChange={(value) => handleFilterChange('whatsapp', value)}
              onClear={() => handleFilterChange('whatsapp', 'all')}
            />
          ),
          onToggle: () => {
            if (filters.whatsapp) {
              handleFilterChange('whatsapp', 'all');
            }
          },
        },
      ],
      [filters, handleFilterChange]
    );

    return (
      <div ref={ref}>
        <DataTable
          data={customers}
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
          selectedRows={selectedRows}
          onSelectionChange={onSelectionChange}
          onClearSelection={onClearSelection}
          onSendToCustomers={onSendToCustomers ? handleSendToCustomers : undefined}
          isSending={isSending}
          onOpenSendModal={handleOpenSendModal}
          onImportCSV={onImportCSV}
          isImporting={isImporting}
          filterOptions={filterOptions}
        />
      </div>
    );
  }
);

RealEstateCustomerTable.displayName = 'RealEstateCustomerTable';
