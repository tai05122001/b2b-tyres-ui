import * as React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Package, User, Building2, Calendar, FileText, TrendingDown, CheckCircle2 } from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { Skeleton } from '@/components/ui/skeleton';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { FilterInput } from '@/components/form/FilterInput';
import { FilterSelect } from '@/components/common/FilterSelect';
import { LoadingButton } from '@/components/common/LoadingButton';
import { AcceptNegotiationModal } from '@/components/orders/AcceptNegotiationModal';
import { useOrderById, useOrderItemsByOrderId } from '@/hooks/useOrderService';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/date';
import type { OrderStatus, OrderItemResponse } from '@/services/orderService';

/**
 * Get status indicator variant
 */
const getStatusIndicatorVariant = (status: OrderStatus): 'blue' | 'green' | 'red' => {
  switch (status) {
    case 'SENT':
      return 'blue';
    case 'VIEWED':
      return 'blue';
    case 'PARTIALLY_ACCEPTED':
    case 'FULLY_ACCEPTED':
      return 'green';
    case 'REJECTED':
    case 'EXPIRED':
      return 'red';
    case 'NEGOTIATING':
      return 'blue';
    default:
      return 'blue';
  }
};

/**
 * Get status label
 */
const getStatusLabel = (status: OrderStatus): string => {
  switch (status) {
    case 'SENT':
      return 'SENT';
    case 'VIEWED':
      return 'VIEWED';
    case 'PARTIALLY_ACCEPTED':
      return 'PARTIALLY ACCEPTED';
    case 'FULLY_ACCEPTED':
      return 'FULLY ACCEPTED';
    case 'REJECTED':
      return 'REJECTED';
    case 'EXPIRED':
      return 'EXPIRED';
    case 'NEGOTIATING':
      return 'NEGOTIATING';
    default:
      return status;
  }
};

/**
 * Format currency
 */
const formatCurrency = (amount: number | undefined): string => {
  if (!amount) return 'N/A';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Get original price based on price type
 */
const getOriginalPrice = (item: OrderItemResponse): number | undefined => {
  if (item.priceType === 'FOB') {
    return item.originalFobPrice;
  } else if (item.priceType === 'CIF') {
    return item.originalCifPrice;
  }
  return item.originalFobPrice || item.originalCifPrice;
};

/**
 * Get final price (negotiated price if available, otherwise original price)
 */
const getFinalPrice = (item: OrderItemResponse): number | undefined => {
  return item.negotiatedPrice ?? getOriginalPrice(item);
};

/**
 * Order Items Table Component
 */
interface OrderItemsTableProps {
  orderItems?: OrderItemResponse[];
  isLoading: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: {
    itemCode?: string;
    status?: string;
    priceType?: string;
  };
  onFiltersChange?: (filters: {
    itemCode?: string;
    status?: string;
    priceType?: string;
  }) => void;
  onResetFilters?: () => void;
  currentPage?: number;
  totalPages?: number;
  totalRecords?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

const OrderItemsTable: React.FC<OrderItemsTableProps> = ({
  orderItems,
  isLoading,
  searchValue = '',
  onSearchChange,
  filters = {},
  onFiltersChange,
  onResetFilters,
  currentPage = 1,
  totalPages = 1,
  totalRecords = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
}) => {
  // Handle filter toggle
  const handleFilterToggle = React.useCallback(
    (key: string, clearValue = false) => {
      if (!onFiltersChange) return;

      if (clearValue) {
        const updatedFilters = { ...filters };
        delete updatedFilters[key as keyof typeof filters];
        onFiltersChange(updatedFilters);
      } else {
        onFiltersChange({ ...filters });
      }
    },
    [filters, onFiltersChange]
  );

  // Filter options for dropdown
  const filterOptions = React.useMemo(
    () => [
      {
        key: 'itemCode',
        label: 'By Item Code',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterInput
            label="Item Code"
            placeholder="Enter item code"
            value={filters.itemCode || ''}
            onChange={(value) =>
              onFiltersChange?.({ ...filters, itemCode: value })
            }
            onClear={() => {
              const updatedFilters = { ...filters };
              delete updatedFilters.itemCode;
              onFiltersChange?.(updatedFilters);
            }}
          />
        ),
        onToggle: () => handleFilterToggle('itemCode', true),
      },
      {
        key: 'status',
        label: 'By Status',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterSelect
            label="Status"
            value={filters.status || 'all'}
            onValueChange={(value: string) => {
              const newValue = value === 'all' ? undefined : value;
              onFiltersChange?.({
                ...filters,
                status: newValue,
              });
            }}
            placeholder="Select status"
            options={[
              { value: 'all', label: 'All' },
              { value: 'PENDING', label: 'PENDING' },
              { value: 'ACCEPTED', label: 'ACCEPTED' },
              { value: 'REJECTED', label: 'REJECTED' },
              { value: 'NEGOTIATING', label: 'NEGOTIATING' },
            ]}
            triggerHeight="h-10"
          />
        ),
        onToggle: () => handleFilterToggle('status', true),
      },
      {
        key: 'priceType',
        label: 'By Price Type',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterSelect
            label="Price Type"
            value={filters.priceType || 'all'}
            onValueChange={(value: string) => {
              const newValue = value === 'all' ? undefined : value;
              onFiltersChange?.({
                ...filters,
                priceType: newValue,
              });
            }}
            placeholder="Select price type"
            options={[
              { value: 'all', label: 'All' },
              { value: 'FOB', label: 'FOB' },
              { value: 'CIF', label: 'CIF' },
            ]}
            triggerHeight="h-10"
          />
        ),
        onToggle: () => handleFilterToggle('priceType', true),
      },
    ],
    [filters, onFiltersChange, handleFilterToggle]
  );
  // Define columns for order items
  const columns: ColumnDef<OrderItemResponse>[] = React.useMemo(
    () => [
      {
        key: 'itemCode',
        header: 'Item Code',
        type: 'text',
        accessor: (item) => {
          // Get item code from tyre object if available, otherwise from tyreItemCode
          return (item as any).tyre?.itemCode || item.tyreItemCode || 'N/A';
        },
      },
      {
        key: 'requestedQuantity',
        header: 'Quantity',
        type: 'number',
        accessor: (item) => item.requestedQuantity || 0,
        cellClassName: 'text-right font-medium',
      },
      {
        key: 'priceType',
        header: 'Price Type',
        type: 'custom',
        accessor: (item) => item.priceType || 'N/A',
        render: (value) => (
          <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
            {value}
          </span>
        ),
        cellClassName: 'text-center',
      },
      {
        key: 'originalPrice',
        header: 'Original Price',
        type: 'currency',
        accessor: (item) => getOriginalPrice(item),
        cellClassName: 'text-right font-medium',
        currencyOptions: {
          locale: 'vi-VN',
          currency: 'USD',
        },
      },
      {
        key: 'negotiatedPrice',
        header: 'Negotiated Price',
        type: 'custom',
        accessor: (item) => item.negotiatedPrice,
        render: (value) => {
          if (!value) {
            return <span className="text-muted-foreground italic">Not negotiated</span>;
          }
          return (
            <span className="text-info font-medium">
              {formatCurrency(value)}
            </span>
          );
        },
        cellClassName: 'text-right',
      },
      {
        key: 'finalPrice',
        header: 'Final Price',
        type: 'custom',
        accessor: (item) => getFinalPrice(item),
        render: (value, item) => {
          if (!value) {
            return <span className="text-muted-foreground">N/A</span>;
          }
          const originalPrice = getOriginalPrice(item);
          const negotiatedPrice = item.negotiatedPrice;
          const hasChange = negotiatedPrice && negotiatedPrice !== originalPrice;
          
          return (
            <span
              className={cn(
                'font-bold',
                hasChange ? 'text-success' : 'text-foreground'
              )}
            >
              {formatCurrency(value)}
            </span>
          );
        },
        cellClassName: 'text-right',
      },
      {
        key: 'priceDifference',
        header: 'Price Difference',
        type: 'custom',
        accessor: (item) => {
          const originalPrice = getOriginalPrice(item);
          const negotiatedPrice = item.negotiatedPrice;
          return calculatePriceDifference(originalPrice, negotiatedPrice);
        },
        render: (priceDiff) => {
          if (!priceDiff) {
            return <span className="text-muted-foreground">-</span>;
          }
          return (
            <div className="flex items-center justify-end gap-1">
              <TrendingDown
                className={cn(
                  'h-4 w-4',
                  priceDiff.isReduction ? 'text-error' : 'text-success'
                )}
              />
              <span
                className={cn(
                  'font-medium',
                  priceDiff.isReduction ? 'text-error' : 'text-success'
                )}
              >
                {priceDiff.isReduction ? '-' : '+'}
                {formatCurrency(priceDiff.difference)}
              </span>
              <span className="text-muted-foreground text-xs">
                ({priceDiff.percentage.toFixed(1)}%)
              </span>
            </div>
          );
        },
        cellClassName: 'text-right',
      },
      {
        key: 'status',
        header: 'Status',
        type: 'custom',
        accessor: (item) => item.status,
        render: (status) => {
          let variant: 'blue' | 'green' | 'red' = 'blue';
          if (status === 'ACCEPTED') {
            variant = 'green';
          } else if (status === 'REJECTED') {
            variant = 'red';
          }
          
          return (
            <StatusIndicator
              variant={variant}
              label={status}
            />
          );
        },
        cellClassName: 'text-center',
      },
    ],
    []
  );

  return (
    <div className="bg-table-bg border border-table-border-color rounded-none p-6 lg:p-8">
      <DataTable
        data={orderItems || []}
        columns={columns}
        isLoading={isLoading}
        searchValue={searchValue}
        onSearchChange={onSearchChange}
        searchPlaceholder="Search order items..."
        currentPage={currentPage}
        totalPages={totalPages}
        totalRecords={totalRecords}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        emptyMessage="No items in this order"
        loadingMessage="Loading order items..."
        getRowKey={(item) => item.id}
        filterOptions={filterOptions}
        onResetFilters={onResetFilters}
      />
    </div>
  );
};

/**
 * Calculate price difference and percentage
 */
const calculatePriceDifference = (
  originalPrice: number | undefined,
  negotiatedPrice: number | undefined
): { difference: number; percentage: number; isReduction: boolean } | null => {
  if (!originalPrice) return null;
  if (!negotiatedPrice) return null;
  
  const difference = negotiatedPrice - originalPrice;
  const percentage = (difference / originalPrice) * 100;
  const isReduction = difference < 0;
  
  return { difference: Math.abs(difference), percentage: Math.abs(percentage), isReduction };
};

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const orderId = id ? Number.parseInt(id, 10) : undefined;
  const { data: order, isLoading, error } = useOrderById(orderId, {
    enabled: !!id && !Number.isNaN(orderId),
  });

  // Fetch order items separately
  const {
    data: orderItems,
    isLoading: isLoadingItems,
  } = useOrderItemsByOrderId(orderId, {
    enabled: !!orderId && !!order,
  });

  // Search and filter state for order items
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [filters, setFilters] = React.useState<{
    itemCode?: string;
    status?: string;
    priceType?: string;
  }>({});

  // Pagination state for order items
  const [page, setPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(10);

  // Accept negotiation modal state
  const [isAcceptNegotiationModalOpen, setIsAcceptNegotiationModalOpen] = React.useState(false);

  // Apply search and filters to order items
  const filteredOrderItems = React.useMemo(() => {
    if (!orderItems) return [];

    let filtered = [...orderItems];

    // Apply search
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter((item) => {
        const itemCode = (item as any).tyre?.itemCode || item.tyreItemCode || '';
        return itemCode.toLowerCase().includes(searchLower);
      });
    }

    // Apply filters
    if (filters.itemCode) {
      const filterLower = filters.itemCode.toLowerCase();
      filtered = filtered.filter((item) =>
        item.tyreItemCode?.toLowerCase().includes(filterLower)
      );
    }


    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter((item) => item.status === filters.status);
    }

    if (filters.priceType && filters.priceType !== 'all') {
      filtered = filtered.filter((item) => item.priceType === filters.priceType);
    }

    return filtered;
  }, [orderItems, searchValue, filters]);

  // Reset filters handler
  const handleResetFilters = React.useCallback(() => {
    setFilters({});
    setSearchValue('');
    setPage(1);
  }, []);

  // Get paginated data
  const paginatedOrderItems = React.useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredOrderItems.slice(startIndex, endIndex);
  }, [filteredOrderItems, page, pageSize]);

  // Pagination data
  const paginationData = React.useMemo(() => {
    const totalRecords = filteredOrderItems.length;
    const totalPages = Math.ceil(totalRecords / pageSize);
    return {
      currentPage: page,
      totalPages,
      totalRecords,
    };
  }, [filteredOrderItems.length, page, pageSize]);

  // Handle page change
  const handlePageChange = React.useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Handle page size change
  const handlePageSizeChange = React.useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1);
  }, []);

  // Handle accept negotiation success
  const handleAcceptNegotiationSuccess = React.useCallback(() => {
    // Refetch order items
    // The mutation will invalidate queries automatically
  }, []);

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Orders', href: '/orders' },
      { label: 'Order Details' },
    ],
    []
  );

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1,
      },
    },
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="py-6 space-y-6 bg-main-content-bg">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="bg-table-bg border border-table-border-color rounded-none p-6 lg:p-8 space-y-6">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  // Error state
  if (error || !order) {
    return (
      <div className="py-6 space-y-6 bg-main-content-bg">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Order Details</h1>
          <Breadcrumb items={breadcrumbItems} />
        </div>
        <div className="bg-table-bg border border-table-border-color rounded-none p-6 lg:p-8">
          <div className="text-center py-12">
            <p className="text-error text-lg">Failed to load order details</p>
            <Button
              variant="outline"
              onClick={() => navigate('/orders')}
              className="mt-4"
            >
              Back to Orders
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Get customer and supplier info
  const customer = order.customer || {
    name: order.customerName || 'Unknown',
    phone: order.customerPhone || 'N/A',
    email: order.customerEmail || 'N/A',
    customerCode: order.customerCode || 'N/A',
  };

  const supplier = order.supplier || {
    name: order.supplierName || 'Unknown',
    supplierCode: order.supplierCode || 'N/A',
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="py-6 space-y-6 bg-main-content-bg"
    >
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/orders')}
            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Order Details</h1>
        </div>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Order Information Card */}
      <div className="bg-table-bg border border-table-border-color rounded-none p-6 lg:p-8 space-y-6">
        {/* Order Header */}
        <div className="flex items-start justify-between border-b border-table-border-color pb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">
              Order Code: {order.orderCode}
            </h2>
            <div className="flex items-center gap-2">
              <StatusIndicator
                variant={getStatusIndicatorVariant(order.status)}
                label={getStatusLabel(order.status)}
              />
            </div>
          </div>
        </div>

        {/* Order Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="text-md font-semibold text-foreground flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Customer Information
            </h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Name:</span>
                <span className="ml-2 text-foreground font-medium">{customer.name}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Code:</span>
                <span className="ml-2 text-foreground">{customer.customerCode}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Phone:</span>
                <span className="ml-2 text-foreground">{customer.phone}</span>
              </div>
              {customer.email && (
                <div>
                  <span className="text-muted-foreground">Email:</span>
                  <span className="ml-2 text-foreground">{customer.email}</span>
                </div>
              )}
            </div>
          </div>

          {/* Supplier Information */}
          <div className="space-y-4">
            <h3 className="text-md font-semibold text-foreground flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Supplier Information
            </h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Name:</span>
                <span className="ml-2 text-foreground font-medium">{supplier.name}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Code:</span>
                <span className="ml-2 text-foreground">{supplier.supplierCode}</span>
              </div>
            </div>
          </div>

          {/* Order Dates */}
          <div className="space-y-4">
            <h3 className="text-md font-semibold text-foreground flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Order Dates
            </h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Sent Date:</span>
                <span className="ml-2 text-foreground">
                  {formatDateTime(order.sentDate)}
                </span>
              </div>
              {order.expiryDate && (
                <div>
                  <span className="text-muted-foreground">Expiry Date:</span>
                  <span className="ml-2 text-foreground">
                    {formatDateTime(order.expiryDate)}
                  </span>
                </div>
              )}
              {order.responseDate && (
                <div>
                  <span className="text-muted-foreground">Response Date:</span>
                  <span className="ml-2 text-foreground">
                    {formatDateTime(order.responseDate)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="space-y-4">
              <h3 className="text-md font-semibold text-foreground flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Notes
              </h3>
              <p className="text-sm text-foreground">{order.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Items Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Order Items
          </h3>
          <LoadingButton
            onClick={() => setIsAcceptNegotiationModalOpen(true)}
            className="gap-2 rounded-[3.2px] h-10 px-4 bg-success hover:bg-success/90 text-white"
            tooltip="Chấp nhận thương lượng cho các order items"
          >
            <CheckCircle2 className="h-4 w-4" />
            Chấp nhận thương lượng
          </LoadingButton>
        </div>
        <OrderItemsTable
          orderItems={paginatedOrderItems}
          isLoading={isLoadingItems}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          filters={filters}
          onFiltersChange={setFilters}
          onResetFilters={handleResetFilters}
          currentPage={paginationData.currentPage}
          totalPages={paginationData.totalPages}
          totalRecords={paginationData.totalRecords}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* Accept Negotiation Modal */}
      {order && (
        <AcceptNegotiationModal
          open={isAcceptNegotiationModalOpen}
          onOpenChange={setIsAcceptNegotiationModalOpen}
          orderId={order.id}
          onSuccess={handleAcceptNegotiationSuccess}
        />
      )}
    </motion.div>
  );
};

OrderDetailPage.displayName = 'OrderDetailPage';

export default OrderDetailPage;

