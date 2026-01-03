import * as React from 'react';
import { Eye, Pencil, Trash2, CheckCircle } from 'lucide-react';
import { DataTable, type ColumnDef, getSelectionColumn } from '@/components/common/DataTable';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { FilterInput } from '@/components/form/FilterInput';
import { FilterSelect } from '@/components/common/FilterSelect';
import { formatDateTime } from '@/utils/date';
import type { Order, OrderFilters } from '@/types';

export interface OrderTableProps {
  orders: Order[];
  isLoading?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  currentPage?: number;
  totalPages?: number;
  totalRecords?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  selectedRows?: Set<string | number>;
  onSelectionChange?: (selectedRows: Set<string | number>) => void;
  onClearSelection?: () => void;
  filters?: OrderFilters;
  onFiltersChange?: (filters: OrderFilters) => void;
  /** Sorting props */
  sortBy?: string;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: (key: string) => void;
  /** Handler for viewing order details */
  onView?: (order: Order) => void;
  /** Handler for editing order */
  onEdit?: (order: Order) => void;
  /** Handler for deleting order */
  onDelete?: (order: Order) => void;
  /** Handler for marking order as completed */
  onMarkCompleted?: (order: Order) => void;
  /** Loading states for actions */
  actionLoadingStates?: {
    viewing?: string | null;
    editing?: string | null;
    deleting?: string | null;
    completing?: string | null;
  };
}

/**
 * Get status indicator variant for StatusIndicator component
 * Maps UI status to color variant
 */
const getStatusIndicatorVariant = (status: string): 'blue' | 'green' | 'red' => {
  switch (status) {
    case 'ordered':
      return 'green';
    case 'new':
      return 'blue';
    case 'pending':
      return 'blue';
    case 'cancelled':
      return 'red';
    default:
      return 'blue';
  }
};

/**
 * Get status label for display
 * Maps UI status to display label
 */
const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'new':
      return 'New';
    case 'ordered':
      return 'Ordered';
    case 'pending':
      return 'Pending';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
};


export const OrderTable: React.FC<OrderTableProps> = ({
      orders,
      isLoading = false,
      searchValue = '',
      onSearchChange,
      currentPage = 1,
      totalPages = 1,
      totalRecords = 0,
      pageSize = 10,
      onPageChange,
      selectedRows = new Set(),
      onSelectionChange,
      onClearSelection,
      filters = {},
      onFiltersChange,
      sortBy,
      sortDirection,
      onSort,
      onView,
      onEdit,
      onDelete,
      onMarkCompleted,
      actionLoadingStates,
  }) => {
    const handleFilterChange = React.useCallback(
      (key: keyof OrderFilters, value: string) => {
        onFiltersChange?.({
          ...filters,
          [key]: value === 'all' ? undefined : value,
        });
      },
      [filters, onFiltersChange]
    );

    const columns: ColumnDef<Order>[] = React.useMemo(
      () => [
        getSelectionColumn<Order>(),
        {
          key: 'order_number',
          header: 'Order Code',
          type: 'text',
          accessor: (item) => item.order_number,
          sortable: true,
        },
        {
          key: 'supplier_name',
          header: 'Supplier Name',
          type: 'text',
          accessor: (item) => item.supplier_name || 'Unknown',
          sortable: true,
        },
        {
          key: 'customer_name',
          header: 'Customer Name',
          type: 'text',
          accessor: (item) => item.customer_name,
          sortable: true,
        },
        {
          key: 'customer_phone',
          header: 'Customer Phone',
          type: 'text',
          accessor: (item) => item.customer_phone,
          sortable: true,
        },
        {
          key: 'status',
          header: 'Status',
          type: 'custom',
          accessor: (item) => item.status,
          sortable: true,
          render: (status) => (
            <StatusIndicator
              variant={getStatusIndicatorVariant(status)}
              label={getStatusLabel(status)}
            />
          ),
        },
        {
          key: 'sent_date',
          header: 'Ngày Gửi',
          type: 'custom',
          accessor: (item) => item.sent_date || item.created_at,
          sortable: true,
          render: (date) => (
            <span className="text-sm text-table-text-color">{formatDateTime(date)}</span>
          ),
        },
        {
          key: 'actions',
          header: 'Actions',
          type: 'actions',
          accessor: () => null,
          actions: (order: Order) => {
            const actions = [];
            
            if (onView) {
              actions.push({
                icon: Eye,
                variant: 'info' as const,
                label: 'View order',
                onClick: () => onView(order),
                isLoading: actionLoadingStates?.viewing === order.id,
              });
            }
            
            if (onEdit) {
              actions.push({
                icon: Pencil,
                variant: 'success' as const,
                label: 'Edit order',
                onClick: () => onEdit(order),
                isLoading: actionLoadingStates?.editing === order.id,
              });
            }
            
            if (onDelete) {
              actions.push({
                icon: Trash2,
                variant: 'danger' as const,
                label: 'Delete order',
                onClick: () => onDelete(order),
                isLoading: actionLoadingStates?.deleting === order.id,
              });
            }
            
            // Show "Mark as Ordered" button only if status is 'new' or 'pending'
            // Place at the end and use confirm variant for better visibility
            if (onMarkCompleted && (order.status === 'new' || order.status === 'pending')) {
              actions.push({
                icon: CheckCircle,
                variant: 'confirm' as const,
                label: 'Mark as ordered',
                onClick: () => onMarkCompleted(order),
                isLoading: actionLoadingStates?.completing === order.id,
              });
            }
            
            return actions;
          },
        },
      ],
      [onView, onEdit, onDelete, onMarkCompleted, actionLoadingStates]
    );

    const filterOptions = React.useMemo(
      () => [
        {
          key: 'order_number',
          label: 'By Order Number',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Order Number"
              placeholder="Enter order number"
              value={filters.order_number || ''}
              onChange={(value) => handleFilterChange('order_number', value)}
              onClear={() => handleFilterChange('order_number', 'all')}
            />
          ),
          onToggle: () => {
            if (filters.order_number) {
              handleFilterChange('order_number', 'all');
            }
          },
        },
        {
          key: 'customer_name',
          label: 'By Customer Name',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Customer Name"
              placeholder="Enter customer name"
              value={filters.customer_name || ''}
              onChange={(value) => handleFilterChange('customer_name', value)}
              onClear={() => handleFilterChange('customer_name', 'all')}
            />
          ),
          onToggle: () => {
            if (filters.customer_name) {
              handleFilterChange('customer_name', 'all');
            }
          },
        },
        {
          key: 'customer_phone',
          label: 'By Phone',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Phone"
              placeholder="Enter phone number"
              value={filters.customer_phone || ''}
              onChange={(value) => handleFilterChange('customer_phone', value)}
              onClear={() => handleFilterChange('customer_phone', 'all')}
            />
          ),
          onToggle: () => {
            if (filters.customer_phone) {
              handleFilterChange('customer_phone', 'all');
            }
          },
        },
        {
          key: 'source',
          label: 'By Source',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterSelect
              label="Source"
              value={filters.source || 'all'}
              onValueChange={(value: string) => handleFilterChange('source', value)}
              placeholder="Select source"
              options={[
                { value: 'all', label: 'All' },
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'email', label: 'Email' },
              ]}
              triggerHeight="h-10"
            />
          ),
          onToggle: () => {
            if (filters.source) {
              handleFilterChange('source', 'all');
            }
          },
        },
        {
          key: 'status',
          label: 'By Status',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterSelect
              label="Status"
              value={filters.status || 'all'}
              onValueChange={(value: string) => handleFilterChange('status', value)}
              placeholder="Select status"
              options={[
                { value: 'all', label: 'All' },
                { value: 'new', label: 'New' },
                { value: 'ordered', label: 'Ordered' },
                { value: 'pending', label: 'Pending' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
              triggerHeight="h-10"
            />
          ),
          onToggle: () => {
            if (filters.status) {
              handleFilterChange('status', 'all');
            }
          },
        },
      ],
      [filters, handleFilterChange]
    );

    return (
    
        <DataTable
          data={orders}
          columns={columns}
          isLoading={isLoading}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          currentPage={currentPage}
          totalPages={totalPages}
          totalRecords={totalRecords}
          pageSize={pageSize}
          onPageChange={onPageChange}
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSort={onSort}
          selectedRows={selectedRows}
          onSelectionChange={onSelectionChange}
          onClearSelection={onClearSelection}
          filterOptions={filterOptions}
        />
    );
};
