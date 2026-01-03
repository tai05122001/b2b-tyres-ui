import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { OrderTable } from '@/components/orders/OrderTable';
import { useOrders } from '@/hooks/useOrderService';
import { mapOrderResponseToOrder } from '@/utils/orderMapper';
import type { Order, OrderFilters } from '@/types';
import { toastError } from '@/utils/toast';

const OrdersListPage: React.FC = () => {
  const [page, setPage] = React.useState<number>(1);
  const [pageSize] = React.useState<number>(10);
  const [filters, setFilters] = React.useState<OrderFilters>({});
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(new Set());
  const [sortBy, setSortBy] = React.useState<string | undefined>();
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc' | null>(null);

  // Map sortBy to API field name
  const apiSortBy = React.useMemo(() => {
    if (!sortBy) return 'id';
    const fieldMap: Record<string, string> = {
      order_number: 'orderCode',
      customer_name: 'customerName',
      customer_phone: 'customerPhone',
      status: 'status',
      created_at: 'createdDate',
      updated_at: 'lastModifiedDate',
    };
    return fieldMap[sortBy] || sortBy;
  }, [sortBy]);

  // Convert sortDirection to API format (ASC/DESC)
  const apiSortDir = React.useMemo(() => {
    if (!sortDirection) return 'DESC';
    return sortDirection.toUpperCase() as 'ASC' | 'DESC';
  }, [sortDirection]);

  // Fetch orders data using hook
  const {
    data: ordersResponse,
    isLoading,
    error,
  } = useOrders({
    page: page - 1, // Convert from 1-based to 0-based
    size: pageSize,
    sortBy: apiSortBy,
    sortDir: apiSortDir,
  });

  // Map API response to Order format
  const ordersData = React.useMemo(() => {
    if (!ordersResponse?.data) {
      return [];
    }
    if (!Array.isArray(ordersResponse.data)) {
      return [];
    }
    return ordersResponse.data.map((order) => mapOrderResponseToOrder(order));
  }, [ordersResponse]);

  // Apply frontend filters (since API doesn't support search yet)
  const filteredData = React.useMemo(() => {
    let filtered = [...ordersData];

    // Search filter
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.order_number.toLowerCase().includes(searchLower) ||
          item.customer_name.toLowerCase().includes(searchLower) ||
          item.customer_phone.includes(searchLower) ||
          (item.customer_email?.toLowerCase().includes(searchLower) || false)
      );
    }

    // Apply other filters
    if (filters.order_number) {
      const searchLower = filters.order_number.toLowerCase();
      filtered = filtered.filter((item) =>
        item.order_number.toLowerCase().includes(searchLower)
      );
    }

    if (filters.customer_name) {
      const searchLower = filters.customer_name.toLowerCase();
      filtered = filtered.filter((item) =>
        item.customer_name.toLowerCase().includes(searchLower)
      );
    }

    if (filters.customer_phone) {
      filtered = filtered.filter((item) =>
        item.customer_phone.includes(filters.customer_phone!)
      );
    }

    if (filters.source) {
      filtered = filtered.filter((item) => item.source === filters.source);
    }

    if (filters.status) {
      filtered = filtered.filter((item) => item.status === filters.status);
    }

    return filtered;
  }, [ordersData, searchValue, filters]);

  // Handle API errors
  React.useEffect(() => {
    if (error) {
      toastError('Failed to load orders. Please try again.');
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

  const navigate = useNavigate();

  const handleView = React.useCallback((order: Order) => {
    navigate(`/orders/${order.id}`);
  }, [navigate]);

  const handleEdit = React.useCallback((order: Order) => {
    // TODO: Open edit modal or navigate to edit page
    console.log('Edit order:', order);
  }, []);

  const handleDelete = React.useCallback((_order: Order) => {
    // TODO: Show confirmation dialog and delete order
    // Delete functionality is handled in OrderTable component
  }, []);

  const handleMarkCompleted = React.useCallback((order: Order) => {
    // Mark order as ordered
    if (window.confirm(`Mark order ${order.order_number} as ordered?`)) {
      // TODO: Update order status via API using useUpdateOrder hook
      // This will be implemented when order update functionality is added
    }
  }, []);

  // Get pagination data from API response (for server-side pagination)
  // Note: Frontend filtering is applied after fetching, so we use filteredData length
  const paginationData = React.useMemo(() => {
    // If we have API pagination, use it as base
    if (ordersResponse?.pagination) {
      // But adjust for frontend filtering
      const totalRecords = filteredData.length;
      const totalPages = Math.ceil(totalRecords / pageSize);
      
      return {
        currentPage: page,
        totalPages,
        totalRecords,
      };
    }

    // Fallback to frontend pagination
    const totalRecords = filteredData.length;
    const totalPages = Math.ceil(totalRecords / pageSize);
    
    return {
      currentPage: page,
      totalPages,
      totalRecords,
    };
  }, [ordersResponse, filteredData, page, pageSize]);

  // Get paginated data (frontend pagination after filtering)
  const paginatedData = React.useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, page, pageSize]);

  const handlePageChange = React.useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearSelection = React.useCallback(() => {
    setSelectedRows(new Set());
  }, []);

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Orders', href: '#' },
      { label: 'Tyres Orders List' },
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
        <h1 className="text-lg font-bold text-foreground">Tyres Orders List</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Order Table */}
      <OrderTable
        orders={paginatedData}
        isLoading={isLoading}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        currentPage={paginationData.currentPage}
        totalPages={paginationData.totalPages}
        totalRecords={paginationData.totalRecords}
        pageSize={pageSize}
        onPageChange={handlePageChange}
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
        onMarkCompleted={handleMarkCompleted}
      />
    </motion.div>
  );
};

OrdersListPage.displayName = 'OrdersListPage';

export default OrdersListPage;
