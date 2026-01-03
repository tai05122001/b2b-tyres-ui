import * as React from 'react';
import { CheckCircle } from 'lucide-react';
import { DataTable, type ColumnDef, getSelectionColumn } from '@/components/common/DataTable';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { FilterInput } from '@/components/form/FilterInput';
import { FilterSelect } from '@/components/common/FilterSelect';
import { formatDateTime } from '@/utils/date';
import type { RealEstateFeedback, RealEstateFeedbackFilters } from '@/types';

export interface RealEstateFeedbackTableProps {
  feedbacks: RealEstateFeedback[];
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
  filters?: RealEstateFeedbackFilters;
  onFiltersChange?: (filters: RealEstateFeedbackFilters) => void;
  /** Sorting props */
  sortBy?: string;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: (key: string) => void;
  /** Handler for marking feedback as responded */
  onMarkResponded?: (feedback: RealEstateFeedback) => void;
  /** Loading states for actions */
  actionLoadingStates?: {
    responding?: string | null;
  };
}

/**
 * Get status indicator variant for StatusIndicator component
 */
const getStatusIndicatorVariant = (status: string): 'blue' | 'green' | 'red' => {
  switch (status) {
    case 'responded':
      return 'green';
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
    case 'responded':
      return 'Responded';
    case 'pending':
      return 'Pending';
    default:
      return status;
  }
};

/**
 * Get source label for display
 */
const getSourceLabel = (source: string): string => {
  switch (source) {
    case 'email':
      return 'Email';
    case 'whatsapp':
      return 'WhatsApp';
    default:
      return source;
  }
};

export const RealEstateFeedbackTable: React.FC<RealEstateFeedbackTableProps> = ({
      feedbacks,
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
      onMarkResponded,
      actionLoadingStates,
}) => {
    const handleFilterChange = React.useCallback(
      (key: keyof RealEstateFeedbackFilters, value: string) => {
        onFiltersChange?.({
          ...filters,
          [key]: value === 'all' ? undefined : value,
        });
      },
      [filters, onFiltersChange]
    );

    const columns: ColumnDef<RealEstateFeedback>[] = React.useMemo(
      () => [
        getSelectionColumn<RealEstateFeedback>(),
        {
          key: 'customer_name',
          header: 'Customer Name',
          type: 'text',
          accessor: (item) => item.customer_name,
          sortable: true,
        },
        {
          key: 'customer_email',
          header: 'Email',
          type: 'text',
          accessor: (item) => item.customer_email,
          sortable: true,
        },
        {
          key: 'customer_whatsapp',
          header: 'WhatsApp',
          type: 'text',
          accessor: (item) => item.customer_whatsapp,
          sortable: true,
        },
        {
          key: 'source',
          header: 'Source',
          type: 'custom',
          accessor: (item) => item.source,
          sortable: true,
          render: (value) => (
            <StatusIndicator
              variant={value === 'whatsapp' ? 'green' : 'blue'}
              label={getSourceLabel(value)}
            />
          ),
        },
        {
          key: 'content',
          header: 'Content',
          type: 'text',
          accessor: (item) => item.content,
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
          key: 'created_at',
          header: 'Created At',
          type: 'custom',
          accessor: (item) => item.created_at,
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
          actions: (feedback: RealEstateFeedback) => {
            const actions = [];
            
            // Show "Mark as Responded" button only if status is 'pending'
            if (onMarkResponded && feedback.status === 'pending') {
              actions.push({
                icon: CheckCircle,
                variant: 'confirm' as const,
                label: 'Mark as responded',
                onClick: () => onMarkResponded(feedback),
                isLoading: actionLoadingStates?.responding === feedback.id,
              });
            }
            
            return actions;
          },
        },
      ],
      [onMarkResponded, actionLoadingStates]
    );

    const filterOptions = React.useMemo(
      () => [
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
                { value: 'email', label: 'Email' },
                { value: 'whatsapp', label: 'WhatsApp' },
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
                { value: 'pending', label: 'Pending' },
                { value: 'responded', label: 'Responded' },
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
          data={feedbacks}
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
          getRowKey={(feedback) => feedback.id}
          selectedRows={selectedRows}
          onSelectionChange={onSelectionChange}
          onClearSelection={onClearSelection}
          filterOptions={filterOptions}
        />
    );
};
