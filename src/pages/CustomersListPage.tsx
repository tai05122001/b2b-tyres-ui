import * as React from 'react';
import { motion } from 'framer-motion';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { CustomerTable } from '@/components/customers/CustomerTable';
import { CreateCustomerModal } from '@/components/customers/CreateCustomerModal';
import { ImportCSVModal } from '@/components/customers/ImportCSVModal';
import { useSearchCustomers } from '@/hooks/useCustomerService';
import {
  mapCustomerResponseToCustomer,
  mapFiltersToCustomerSearchRequest,
} from '@/utils/customerMapper';
import type { Customer, CustomerFilters } from '@/types';
import { toast } from 'sonner';

const CustomersListPage: React.FC = () => {
  const [page, setPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(10);
  const [filters, setFilters] = React.useState<CustomerFilters>({});
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(new Set());
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<string | undefined>();
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc' | null>(null);

  // Map filters to API search request
  const searchRequest = React.useMemo(
    () => mapFiltersToCustomerSearchRequest(filters, searchValue),
    [filters, searchValue]
  );

  // Map sortBy to API field name
  const apiSortBy = React.useMemo(() => {
    if (!sortBy) return 'id';
    const fieldMap: Record<string, string> = {
      name: 'name',
      email: 'email',
      phone: 'phone',
      company: 'companyName',
      status: 'isActive',
      created_at: 'createdAt',
    };
    return fieldMap[sortBy] || sortBy;
  }, [sortBy]);

  // Convert sortDirection to API format (ASC/DESC)
  const apiSortDir = React.useMemo(() => {
    if (!sortDirection) return 'ASC' as const;
    return (sortDirection.toUpperCase() as 'ASC' | 'DESC');
  }, [sortDirection]);

  // Fetch customers data using hook
  const {
    data: customersResponse,
    isLoading,
    error,
  } = useSearchCustomers(
    searchRequest,
    {
      page: page - 1, // Convert from 1-based to 0-based
      size: pageSize,
      sortBy: apiSortBy,
      sortDir: apiSortDir,
    }
  );

  // Map API response to Customer format
  const customersData = React.useMemo(() => {
    if (!customersResponse?.data) {
      return [];
    }
    if (!Array.isArray(customersResponse.data)) {
      return [];
    }
    return customersResponse.data.map((customer) =>
      mapCustomerResponseToCustomer(customer)
    );
  }, [customersResponse]);

  // Handle API errors
  React.useEffect(() => {
    if (error) {
      toast.error('Failed to load customers. Please try again.');
    }
  }, [error]);

  // Handle sort
  const handleSort = React.useCallback((key: string) => {
    if (sortBy === key) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortDirection(null);
        setSortBy(undefined);
      }
    } else {
      setSortBy(key);
      setSortDirection('asc');
    }
  }, [sortBy, sortDirection]);

  // Reset to first page when filters/sorting/search change
  React.useEffect(() => {
    setPage(1);
  }, [filters, searchValue, sortBy, sortDirection]);

  // Get pagination data from API response
  const paginationData = React.useMemo(() => {
    if (!customersResponse?.pagination) {
      return {
        currentPage: page,
        totalPages: 1,
        totalRecords: 0,
      };
    }

    const pagination = customersResponse.pagination;
    return {
      currentPage: pagination.currentPage,
      totalPages: pagination.totalPages,
      totalRecords: pagination.totalRecords,
    };
  }, [customersResponse, page]);

  const handlePageChange = React.useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePageSizeChange = React.useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1); // Reset to first page when page size changes
  }, []);

  const handleClearSelection = React.useCallback(() => {
    setSelectedRows(new Set());
  }, []);

  const handleView = React.useCallback((_customer: import('@/types').Customer) => {
    // TODO: Navigate to customer detail page or open view modal
  }, []);

  const handleEdit = React.useCallback((_customer: import('@/types').Customer) => {
    // TODO: Open edit modal or navigate to edit page
  }, []);

  const handleDelete = React.useCallback((_customer: Customer) => {
    // TODO: Show confirmation dialog and delete customer
    // Delete functionality is handled in CustomerTable component
  }, []);

  const handleAdd = React.useCallback(() => {
    setIsCreateModalOpen(true);
  }, []);

  const handleImportCSV = React.useCallback(() => {
    setIsImportModalOpen(true);
  }, []);

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Tyres', href: '#' },
      { label: 'Tyres Customers List' },
    ],
    []
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="py-6 overflow-visible"
    >
      {/* Header Section - Title and Breadcrumb */}
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-lg font-bold text-foreground">Tyres Customers List</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Customer Table */}
      <CustomerTable
        customers={customersData}
        isLoading={isLoading}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        currentPage={paginationData.currentPage}
        totalPages={paginationData.totalPages}
        totalRecords={paginationData.totalRecords}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
        onClearSelection={handleClearSelection}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSort={handleSort}
        filters={filters}
        onFiltersChange={setFilters}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAdd={handleAdd}
        addButtonLabel="Create Customer"
        onImportCSV={handleImportCSV}
      />

      <CreateCustomerModal 
        open={isCreateModalOpen} 
        onOpenChange={setIsCreateModalOpen}
        onSuccess={() => {
          // Refresh data by invalidating queries
          // This will be handled by React Query cache invalidation in the modal
        }}
      />

      <ImportCSVModal
        open={isImportModalOpen}
        onOpenChange={setIsImportModalOpen}
        onSuccess={() => {
          // Reset table state
          setSelectedRows(new Set());
          setPage(1); // Reset to first page
        }}
      />
    </motion.div>
  );
};

CustomersListPage.displayName = 'CustomersListPage';

export default CustomersListPage;
