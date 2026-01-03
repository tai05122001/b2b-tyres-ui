import * as React from 'react';
import { motion } from 'framer-motion';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { RealEstateHistoryTable } from '@/components/history/RealEstateHistoryTable';
import { mockRealEstateHistory } from '@/data/mockHistory';
import type { RealEstateHistory, RealEstateHistoryFilters } from '@/types';

const RealEstateHistoryPage: React.FC = () => {
  const [page, setPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(10);
  const [filters, setFilters] = React.useState<RealEstateHistoryFilters>({});
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [filteredData, setFilteredData] = React.useState<RealEstateHistory[]>(mockRealEstateHistory);
  const [sortBy, setSortBy] = React.useState<string | undefined>('sent_at');
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc' | null>('desc');
  const [isLoading] = React.useState<boolean>(false);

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
    let filtered = [...mockRealEstateHistory];

    // Search and Filters
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter((item) =>
        item.customer_name.toLowerCase().includes(searchLower) ||
        item.customer_email.toLowerCase().includes(searchLower) ||
        item.customer_whatsapp.toLowerCase().includes(searchLower)
      );
    }

    if (filters.customer_name) {
      const searchLower = filters.customer_name.toLowerCase();
      filtered = filtered.filter((item) =>
        item.customer_name.toLowerCase().includes(searchLower)
      );
    }

    if (filters.source) {
      filtered = filtered.filter((item) => item.source === filters.source);
    }

    // Apply Sorting
    if (sortBy && sortDirection) {
      filtered.sort((a, b) => {
        const aValue = a[sortBy as keyof RealEstateHistory];
        const bValue = b[sortBy as keyof RealEstateHistory];

        if (aValue == null) return sortDirection === 'asc' ? 1 : -1;
        if (bValue == null) return sortDirection === 'asc' ? -1 : 1;

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    setFilteredData(filtered);
    setPage(1);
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

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Real Estate', href: '/real-estate/customers' },
      { label: 'Document History' },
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
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-lg font-bold text-foreground">Real Estate Document History</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <RealEstateHistoryTable
        data={paginatedData}
        isLoading={isLoading}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        currentPage={paginationData.currentPage}
        totalPages={paginationData.totalPages}
        totalRecords={paginationData.totalRecords}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        filters={filters}
        onFiltersChange={setFilters}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSort={handleSort}
      />
    </motion.div>
  );
};

RealEstateHistoryPage.displayName = 'RealEstateHistoryPage';

export default RealEstateHistoryPage;
