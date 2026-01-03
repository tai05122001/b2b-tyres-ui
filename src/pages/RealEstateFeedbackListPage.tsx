import * as React from 'react';
import { motion } from 'framer-motion';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { RealEstateFeedbackTable } from '@/components/real-estate/RealEstateFeedbackTable';
import { mockRealEstateFeedback } from '@/data/mockRealEstateFeedback';
import type { RealEstateFeedback, RealEstateFeedbackFilters } from '@/types';

const RealEstateFeedbackListPage: React.FC = () => {
  const [page, setPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(10);
  const [filters, setFilters] = React.useState<RealEstateFeedbackFilters>({});
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [filteredData, setFilteredData] = React.useState<RealEstateFeedback[]>(mockRealEstateFeedback);
  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(new Set());
  const [isLoading] = React.useState<boolean>(false);
  const [sortBy, setSortBy] = React.useState<string | undefined>();
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc' | null>(null);
  const [actionLoadingStates, setActionLoadingStates] = React.useState<{
    responding?: string | null;
  }>({});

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
    let filtered = [...mockRealEstateFeedback];

    // Search and Filters
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.customer_name.toLowerCase().includes(searchLower) ||
          item.customer_email.toLowerCase().includes(searchLower) ||
          item.content.toLowerCase().includes(searchLower)
      );
    }

    if (filters.customer_name) {
      const searchLower = filters.customer_name.toLowerCase();
      filtered = filtered.filter((item) =>
        item.customer_name.toLowerCase().includes(searchLower)
      );
    }

    if (filters.customer_email) {
      const searchLower = filters.customer_email.toLowerCase();
      filtered = filtered.filter((item) =>
        item.customer_email.toLowerCase().includes(searchLower)
      );
    }

    if (filters.source) {
      filtered = filtered.filter((item) => item.source === filters.source);
    }

    if (filters.status) {
      filtered = filtered.filter((item) => item.status === filters.status);
    }

    // Apply Sorting
    if (sortBy && sortDirection) {
      filtered.sort((a, b) => {
        const aValue = a[sortBy as keyof RealEstateFeedback];
        const bValue = b[sortBy as keyof RealEstateFeedback];

        if (aValue == null) return sortDirection === 'asc' ? 1 : -1;
        if (bValue == null) return sortDirection === 'asc' ? -1 : 1;

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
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

  const handleMarkResponded = React.useCallback((feedback: RealEstateFeedback) => {
    // TODO: Update feedback status via API
    setActionLoadingStates({ responding: feedback.id });
    setTimeout(() => {
      setFilteredData((prev) =>
        prev.map((item) =>
          item.id === feedback.id
            ? { ...item, status: 'responded' as const, updated_at: new Date().toISOString() }
            : item
        )
      );
      setActionLoadingStates({ responding: null });
    }, 1000);
  }, []);

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Real Estate', href: '#' },
      { label: 'Feedback' },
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
        <h1 className="text-lg font-bold text-foreground">Real Estate Responses</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Feedback Table */}
      <RealEstateFeedbackTable
        feedbacks={paginatedData}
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
        onMarkResponded={handleMarkResponded}
        actionLoadingStates={actionLoadingStates}
      />
    </motion.div>
  );
};

RealEstateFeedbackListPage.displayName = 'RealEstateFeedbackListPage';

export default RealEstateFeedbackListPage;
