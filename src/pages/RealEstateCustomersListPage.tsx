import * as React from 'react';
import { motion } from 'framer-motion';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { RealEstateCustomerTable } from '@/components/real-estate/RealEstateCustomerTable';
import { SendInfoModal } from '@/components/real-estate/SendInfoModal';
import { mockRealEstateCustomers } from '@/data/mockRealEstateCustomers';
import type { RealEstateCustomer, RealEstateCustomerFilters } from '@/types';

const RealEstateCustomersListPage: React.FC = () => {
  const [page, setPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(10);
  const [filters, setFilters] = React.useState<RealEstateCustomerFilters>({});
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [filteredData, setFilteredData] = React.useState<RealEstateCustomer[]>(mockRealEstateCustomers);
  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(new Set());
  const [isLoading] = React.useState<boolean>(false);
  const [sortBy, setSortBy] = React.useState<string | undefined>();
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc' | null>(null);
  const [isSendModalOpen, setIsSendModalOpen] = React.useState<boolean>(false);
  const [isImporting, setIsImporting] = React.useState<boolean>(false);
  const [isSending, setIsSending] = React.useState<boolean>(false);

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

  // Apply filters and sorting to data
  React.useEffect(() => {
    let filtered = [...mockRealEstateCustomers];

    // Search and Filters
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchLower) ||
          item.email.toLowerCase().includes(searchLower) ||
          item.whatsapp.includes(searchLower) ||
          item.phone?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.name) {
      const searchLower = filters.name.toLowerCase();
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(searchLower)
      );
    }

    if (filters.email) {
      const searchLower = filters.email.toLowerCase();
      filtered = filtered.filter((item) =>
        item.email.toLowerCase().includes(searchLower)
      );
    }

    if (filters.whatsapp) {
      filtered = filtered.filter((item) =>
        item.whatsapp.includes(filters.whatsapp!)
      );
    }

    if (filters.phone) {
      filtered = filtered.filter((item) =>
        item.phone?.includes(filters.phone!)
      );
    }

    // Apply Sorting
    if (sortBy && sortDirection) {
      filtered.sort((a, b) => {
        const aValue = a[sortBy as keyof RealEstateCustomer];
        const bValue = b[sortBy as keyof RealEstateCustomer];

        const aVal = aValue == null ? '' : aValue;
        const bVal = bValue == null ? '' : bValue;

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    setFilteredData(filtered);
    setPage(1); // Reset to first page when filters/sorting change
  }, [filters, searchValue, sortBy, sortDirection]);

  // Calculate pagination
  const paginationData = React.useMemo(() => {
    const totalRecords = filteredData.length;
    const totalPages = Math.ceil(totalRecords / pageSize);

    return {
      currentPage: page,
      totalPages,
      totalRecords,
    };
  }, [filteredData.length, page, pageSize]);

  // Get paginated data
  const paginatedData = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return filteredData.slice(start, end);
  }, [filteredData, page, pageSize]);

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

  const handleImportCSV = React.useCallback(() => {
    // TODO: Implement CSV import
    setIsImporting(true);
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        console.log('Import CSV file:', file);
        // TODO: Parse CSV and add customers
      }
      setIsImporting(false);
    };
    input.click();
  }, []);

  const handleSendInfo = React.useCallback((_file: File | null, _selectedIds: Set<string | number>) => {
    // TODO: Implement send info to customers
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      // Delay closing modal to ensure toast is visible (toast needs time to render)
      setTimeout(() => {
        setIsSendModalOpen(false);
        setSelectedRows(new Set());
      }, 300);
    }, 2000);
  }, []);

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Real Estate', href: '#' },
      { label: 'Customers' },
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
        <h1 className="text-lg font-bold text-foreground">Real Estate Customers</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Customer Table */}
      <RealEstateCustomerTable
        customers={paginatedData}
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
        onImportCSV={handleImportCSV}
        isImporting={isImporting}
        onOpenSendModal={() => setIsSendModalOpen(true)}
        isSending={isSending}
      />

      {/* Send Info Modal */}
      <SendInfoModal
        open={isSendModalOpen}
        onOpenChange={setIsSendModalOpen}
        customers={mockRealEstateCustomers}
        selectedCustomerIds={selectedRows}
        onSend={handleSendInfo}
        isLoading={isSending}
      />
    </motion.div>
  );
};

RealEstateCustomersListPage.displayName = 'RealEstateCustomersListPage';

export default RealEstateCustomersListPage;
