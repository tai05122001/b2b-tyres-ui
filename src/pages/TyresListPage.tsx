import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { TyreTable, TyreCustomerSendModal } from '@/components/tyres';
import type { TyreQuotation, TyreQuotationFilters } from '@/types';
import { toast } from 'sonner';
import {
  useSearchTyres,
  useUpdateTyreMarkup,
} from '@/hooks/useTyreService';
import {
  mapTyreResponseToQuotation,
  mapFiltersToSearchRequest,
} from '@/utils/tyreMapper';

const TyresListPage: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(10);
  const [filters, setFilters] = React.useState<TyreQuotationFilters>({});
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [filenameFilter, setFilenameFilter] = React.useState<string>('');
  // Removed selectedRows - no longer using checkbox selection
  const [sortBy, setSortBy] = React.useState<string | undefined>();
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc' | null>(null);
  const [isSendModalOpen, setIsSendModalOpen] = React.useState(false);

  // Map filters to API search request (include filenameFilter in filters)
  const searchRequest = React.useMemo(
    () => mapFiltersToSearchRequest(
      { ...filters, fileName: filenameFilter || undefined },
      searchValue
    ),
    [filters, searchValue, filenameFilter]
  );

  // Map sortBy to API field name
  const apiSortBy = React.useMemo(() => {
    if (!sortBy) return 'id';
    const fieldMap: Record<string, string> = {
      product_name: 'productName',
      load_index: 'loadIndex',
      speed_index: 'speedSymbol',
      unit_price: 'fobSpPrice',
      quantity: 'quantity',
      pattern: 'pattern',
      brand: 'brand',
      origin: 'origin',
      supplier_name: 'supplierName',
    };
    return fieldMap[sortBy] || sortBy;
  }, [sortBy]);

  // Convert sortDirection to API format (ASC/DESC)
  const apiSortDir = React.useMemo(() => {
    if (!sortDirection) return 'ASC' as const;
    return (sortDirection.toUpperCase() as 'ASC' | 'DESC');
  }, [sortDirection]);

  // Fetch tyres data using hook
  const {
    data: tyresResponse,
    isLoading,
    error,
  } = useSearchTyres(
    searchRequest,
    {
      page: page - 1, // Convert from 1-based to 0-based
      size: pageSize,
      sortBy: apiSortBy,
      sortDir: apiSortDir,
    }
  );

  // Map API response to TyreQuotation format
  const tyresData = React.useMemo(() => {
    if (!tyresResponse?.data) {
      return [];
    }
    if (!Array.isArray(tyresResponse.data)) {
      return [];
    }
    return tyresResponse.data.map((tyre) => mapTyreResponseToQuotation(tyre));
  }, [tyresResponse]);

  // Handle API errors
  React.useEffect(() => {
    if (error) {
      toast.error('Failed to load tyres. Please try again.');
    }
  }, [error]);

  // Removed selectedTyres - no longer using checkbox selection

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

  // Reset to first page when filters/sorting/search/filenameFilter change
  React.useEffect(() => {
    setPage(1);
  }, [filters, searchValue, sortBy, sortDirection, filenameFilter]);

  // Local state to track markup changes (pending API updates)
  const [markupChanges, setMarkupChanges] = React.useState<
    Record<string, number>
  >({});

  // Pending updates queue for debounce (tyreId -> markup value)
  const pendingUpdatesRef = React.useRef<
    Map<string | number, number>
  >(new Map());

  // Mutation for updating tyre markup using hook
  const updateMarkupMutation = useUpdateTyreMarkup({
    onSuccess: (_updatedTyre, variables) => {
      // Remove from pending updates
      pendingUpdatesRef.current.delete(variables.id);
    },
    onError: (_error, variables) => {
      // Remove from pending updates on error
      pendingUpdatesRef.current.delete(variables.id);
    },
  });

  // Debounce effect: Wait 2 seconds after last markup change, then call API
  React.useEffect(() => {
    if (pendingUpdatesRef.current.size === 0) return;

    const timeoutId = setTimeout(() => {
      // Process all pending updates
      const updatesToProcess = Array.from(pendingUpdatesRef.current.entries());

      updatesToProcess.forEach(([id, markup]) => {
        const tyreId = typeof id === 'string' ? Number.parseInt(id, 10) : id;
        if (!Number.isNaN(tyreId)) {
          updateMarkupMutation.mutate({
            id: tyreId,
            markup,
          });
        }
      });
    }, 2000); // 2 seconds debounce

    return () => {
      clearTimeout(timeoutId);
    };
  }, [markupChanges, updateMarkupMutation]);

  // Apply markup changes to tyres data
  const tyresDataWithMarkup = React.useMemo(() => {
    return tyresData.map((tyre: TyreQuotation) => {
      const localMarkup = markupChanges[tyre.id];
      // Use local markup if available, otherwise use tyre's markup from API
      const markup = localMarkup ?? (tyre.markup ?? 0);
      return {
        ...tyre,
        markup,
        // Calculate final prices based on new price structure
        cif_price_final: tyre.cif_price ? tyre.cif_price + markup : undefined,
        fob_price_final: tyre.fob_price ? tyre.fob_price + markup : undefined,
      };
    });
  }, [tyresData, markupChanges]);

  // Update data when markup changes (triggers debounce)
  const handleMarkupChange = React.useCallback((id: string, markup: number) => {
    const tyreId = typeof id === 'string' ? (Number.parseInt(id, 10) || id) : id;
    
    // Update local state immediately for UI responsiveness
    setMarkupChanges((prev) => ({
      ...prev,
      [id]: markup,
    }));

    // Add to pending updates queue
    pendingUpdatesRef.current.set(tyreId, markup);
  }, []);

  // Global markup change - removed as it requires selection
  // const handleGlobalMarkupChange = React.useCallback(
  //   (markup: number) => {
  //     if (selectedRows.size === 0) return;
  //     const updates: Record<string, number> = {};
  //     selectedRows.forEach((id) => {
  //       const idString = String(id);
  //       updates[idString] = markup;
  //       pendingUpdatesRef.current.set(id, markup);
  //     });
  //     setMarkupChanges((prev) => ({
  //       ...prev,
  //       ...updates,
  //     }));
  //   },
  //   [selectedRows]
  // );

  // Get pagination data from API response
  const paginationData = React.useMemo(() => {
    if (!tyresResponse?.pagination) {
      return {
        currentPage: page,
        totalPages: 1,
        totalRecords: 0,
      };
    }

    const pagination = tyresResponse.pagination;
    return {
      currentPage: pagination.currentPage,
      totalPages: pagination.totalPages,
      totalRecords: pagination.totalRecords,
    };
  }, [tyresResponse, page]);

  const handlePageChange = React.useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePageSizeChange = React.useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1); // Reset to first page when page size changes
  }, []);

  const handleOpenSendModal = React.useCallback(() => {
    setIsSendModalOpen(true);
  }, []);

  // Removed handleClearSelection - no longer using checkbox selection

  const handleResetFilters = React.useCallback(() => {
    setFilters({});
    setSearchValue('');
    setFilenameFilter('');
    setPage(1);
    setSortBy(undefined);
    setSortDirection(null);
  }, []);

  const handleView = React.useCallback(
    (tyre: TyreQuotation) => {
      navigate(`/tyres/${tyre.id}`);
    },
    [navigate]
  );

  const [actionLoadingStates] = React.useState<{
    viewing?: string | null;
  }>({});

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Tyres', href: '#' },
      { label: 'Tyres List' },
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
        <h1 className="text-lg font-bold text-foreground">Tyres List</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Tyre Quotation Table */}
      <TyreTable
        tyres={tyresDataWithMarkup}
        isLoading={isLoading}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        currentPage={paginationData.currentPage}
        totalPages={paginationData.totalPages}
        totalRecords={paginationData.totalRecords}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onMarkupChange={handleMarkupChange}
        onOpenSendModal={handleOpenSendModal}
        onResetFilters={handleResetFilters}
        filters={filters}
        onFiltersChange={setFilters}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSort={handleSort}
        onView={handleView}
        actionLoadingStates={actionLoadingStates}
        filenameFilter={{
          value: filenameFilter,
          onChange: setFilenameFilter,
        }}
      />

      {/* Send Information Modal */}
      <TyreCustomerSendModal
        open={isSendModalOpen}
        onOpenChange={setIsSendModalOpen}
        selectedTyres={tyresDataWithMarkup}
        onSuccess={() => {
          handleResetFilters();
        }}
      />
    </motion.div>
  );
};

TyresListPage.displayName = 'TyresListPage';

export default TyresListPage;
