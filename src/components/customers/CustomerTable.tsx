import * as React from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { DataTable, type ColumnDef, getSelectionColumn } from '@/components/common/DataTable';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { FilterInput } from '@/components/form/FilterInput';
import { FilterSelect } from '@/components/common/FilterSelect';
import { formatDateTime } from '@/utils/date';
import { ViewCustomerModal } from '@/components/customers/ViewCustomerModal';
import { EditCustomerModal } from '@/components/customers/EditCustomerModal';
import { DeleteCustomerModal } from '@/components/customers/DeleteCustomerModal';
import type { Customer, CustomerFilters } from '@/types';
import type { CustomerResponse } from '@/services/customerService';

export interface CustomerTableProps {
  customers: Customer[];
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
  filters?: CustomerFilters;
  onFiltersChange?: (filters: CustomerFilters) => void;
  /** Sorting props */
  sortBy?: string;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: (key: string) => void;
  /** Add button props */
  onAdd?: () => void;
  addButtonLabel?: string;
  isAdding?: boolean;
  /** Import CSV button props */
  onImportCSV?: () => void;
  isImporting?: boolean;
  /** Handler for viewing customer details */
  onView?: (customer: Customer) => void;
  /** Handler for editing customer */
  onEdit?: (customer: Customer) => void;
  /** Handler for deleting customer */
  onDelete?: (customer: Customer) => void;
  /** Loading states for actions */
  actionLoadingStates?: {
    viewing?: string | null;
    editing?: string | null;
    deleting?: string | null;
  };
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

export const CustomerTable: React.FC<CustomerTableProps> = ({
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
      onAdd,
      addButtonLabel,
      isAdding,
      onImportCSV,
      isImporting,
      onView,
      onEdit,
      onDelete,
      actionLoadingStates,
}) => {
    const [viewModalOpen, setViewModalOpen] = React.useState(false);
    const [editModalOpen, setEditModalOpen] = React.useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
    const [selectedCustomer, setSelectedCustomer] = React.useState<Customer | null>(null);
    const [selectedCustomerForEdit, setSelectedCustomerForEdit] = React.useState<CustomerResponse | null>(null);
    const [selectedCustomerForDelete, setSelectedCustomerForDelete] = React.useState<CustomerResponse | null>(null);

    // Handle view customer
    const handleView = React.useCallback(
      (customer: Customer) => {
        setSelectedCustomer(customer);
        setViewModalOpen(true);
        onView?.(customer);
      },
      [onView]
    );

    // Convert Customer to CustomerResponse for edit modal
    const convertCustomerToResponse = React.useCallback((customer: Customer): CustomerResponse => {
      return {
        id: Number(customer.id),
        customerCode: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        whatsappNumber: customer.phone, // Use phone as whatsapp if not available
        address: customer.address,
        companyName: customer.company,
        taxCode: undefined, // Not available in Customer type
        contactPerson: undefined, // Not available in Customer type
        notes: undefined, // Not available in Customer type
        isActive: customer.status === 'active',
        createdAt: customer.created_at,
        updatedAt: customer.updated_at,
      };
    }, []);

    // Handle edit customer - use data from table (already loaded from API search)
    const handleEdit = React.useCallback(
      (customer: Customer) => {
        const customerResponse = convertCustomerToResponse(customer);
        setSelectedCustomerForEdit(customerResponse);
        setEditModalOpen(true);
        onEdit?.(customer);
      },
      [onEdit, convertCustomerToResponse]
    );

    // Handle delete customer - create CustomerResponse from Customer
    const handleDelete = React.useCallback(
      (customer: Customer) => {
        const customerResponse: CustomerResponse = {
          id: Number(customer.id),
          customerCode: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          whatsappNumber: customer.phone,
          address: customer.address,
          companyName: customer.company,
          isActive: customer.status === 'active',
          createdAt: customer.created_at,
          updatedAt: customer.updated_at,
        };
        setSelectedCustomerForDelete(customerResponse);
        setDeleteModalOpen(true);
        onDelete?.(customer);
      },
      [onDelete]
    );
    const handleFilterChange = React.useCallback(
      (key: keyof CustomerFilters, value: string) => {
        onFiltersChange?.({
          ...filters,
          [key]: value === 'all' ? undefined : value,
        });
      },
      [filters, onFiltersChange]
    );

    const columns: ColumnDef<Customer>[] = React.useMemo(
      () => [
        getSelectionColumn<Customer>(),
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
          key: 'phone',
          header: 'WhatsApp',
          type: 'text',
          accessor: (item) => item.phone,
          sortable: true,
        },
        {
          key: 'company',
          header: 'Company',
          type: 'text',
          accessor: (item) => item.company || '-',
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
          key: 'country',
          header: 'Country',
          type: 'text',
          accessor: (item) => item.country || '-',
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
          actions: (customer: Customer) => {
            const actions = [];
            
            if (onView) {
              actions.push({
                icon: Eye,
                variant: 'info' as const,
                label: 'View customer',
                onClick: () => handleView(customer),
                isLoading: actionLoadingStates?.viewing === customer.id,
              });
            }
            
            if (onEdit) {
              actions.push({
                icon: Pencil,
                variant: 'success' as const,
                label: 'Edit customer',
                onClick: () => handleEdit(customer),
                isLoading: actionLoadingStates?.editing === customer.id,
              });
            }
            
            if (onDelete) {
              actions.push({
                icon: Trash2,
                variant: 'danger' as const,
                label: 'Delete customer',
                onClick: () => handleDelete(customer),
                isLoading: actionLoadingStates?.deleting === customer.id,
              });
            }
            
            return actions;
          },
        },
      ],
      [handleView, handleEdit, handleDelete, actionLoadingStates]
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
          key: 'phone',
          label: 'By Phone',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Phone"
              placeholder="Enter phone number"
              value={filters.phone || ''}
              onChange={(value) => handleFilterChange('phone', value)}
              onClear={() => handleFilterChange('phone', 'all')}
            />
          ),
          onToggle: () => {
            if (filters.phone) {
              handleFilterChange('phone', 'all');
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
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'pending', label: 'Pending' },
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

    // Summary bar removed - not used in DataTable

    return (
      <>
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
          filterOptions={filterOptions}
          onAdd={onAdd}
          addButtonLabel={addButtonLabel}
          isAdding={isAdding}
          onImportCSV={onImportCSV}
          isImporting={isImporting}
        />
        <ViewCustomerModal
          open={viewModalOpen}
          onOpenChange={setViewModalOpen}
          customer={selectedCustomer}
        />
        <EditCustomerModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          customer={selectedCustomerForEdit}
        />
        <DeleteCustomerModal
          open={deleteModalOpen}
          onOpenChange={(open) => {
            setDeleteModalOpen(open);
            if (!open) {
              // Reset selected customer when modal closes
              setSelectedCustomerForDelete(null);
            }
          }}
          customer={selectedCustomerForDelete}
          onSuccess={() => {
            // Reset table state after successful delete
            onClearSelection?.();
            // Reset selected customer
            setSelectedCustomerForDelete(null);
          }}
        />
      </>
    );
};
