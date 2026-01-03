import * as React from 'react';
import { CheckCircle2, XCircle, Check } from 'lucide-react';
import { BaseModal } from '@/components/common/BaseModal';
import { LoadingButton } from '@/components/common/LoadingButton';
import { ModalCancelButton } from '@/components/common/ModalCancelButton';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { DataTable, type ColumnDef, getSelectionColumn } from '@/components/common/DataTable';
import { FilterInput } from '@/components/form/FilterInput';
import { FilterSelect } from '@/components/common/FilterSelect';
import { useUpdateDecisionPrice, useRejectOrderItem, useAcceptOrderItem, useReorder, useOrderItemsByOrderId } from '@/hooks/useOrderService';
import { cn } from '@/utils/cn';
import type { OrderItemResponse } from '@/services/orderService';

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

interface AcceptNegotiationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: number;
  onSuccess?: () => void;
}

export const AcceptNegotiationModal: React.FC<AcceptNegotiationModalProps> = ({
  open,
  onOpenChange,
  orderId,
  onSuccess,
}) => {
  // Reject confirmation modal state
  const [rejectModalOpen, setRejectModalOpen] = React.useState(false);
  const [itemToReject, setItemToReject] = React.useState<number | null>(null);

  // Accept confirmation modal state
  const [acceptModalOpen, setAcceptModalOpen] = React.useState(false);
  const [itemToAccept, setItemToAccept] = React.useState<number | null>(null);

  // Selected rows for bulk actions
  const [selectedRows, setSelectedRows] = React.useState<Set<number>>(new Set());

  // Fetch order items from API - Only load items with status NEGOTIATING
  const {
    data: orderItems = [],
    isLoading: isLoadingItems,
  } = useOrderItemsByOrderId(orderId, {
    enabled: open && !!orderId,
    status: 'NEGOTIATING', // Only load NEGOTIATING items from API
  });

  // Search and filter state
  const [searchValue, setSearchValue] = React.useState<string>('');
  const [fileNameFilter, setFileNameFilter] = React.useState<string>('');
  const [filters, setFilters] = React.useState<{
    productName?: string;
    priceType?: string;
  }>({});

  // Pagination state
  const [page, setPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(10);

  // Reorder mutation for accepting negotiation
  const reorderMutation = useReorder({
    onSuccess: () => {
      onSuccess?.();
      onOpenChange(false);
    },
  });

  // Update decision price mutation
  const updateDecisionPriceMutation = useUpdateDecisionPrice({
    onSuccess: () => {
      // Query invalidation is handled in the hook
    },
  });

  // Reject order item mutation
  const rejectMutation = useRejectOrderItem({
    onSuccess: () => {
      // Query invalidation is handled in the hook
    },
  });

  // Accept order item mutation
  const acceptMutation = useAcceptOrderItem({
    onSuccess: () => {
      // Query invalidation is handled in the hook
    },
  });

  // Local state for decision price changes (pending API updates)
  const [decisionPriceChanges, setDecisionPriceChanges] = React.useState<
    Record<number, number | null>
  >({});


  // Handle decision price change
  const handleDecisionPriceChange = React.useCallback((itemId: number, decisionPrice: number | null) => {
    // Update local state immediately for UI responsiveness
    setDecisionPriceChanges((prev) => ({
      ...prev,
      [itemId]: decisionPrice,
    }));

    // Call API immediately instead of debouncing to avoid infinite loops
    updateDecisionPriceMutation.mutate({
      id: itemId,
      request: { decisionPrice },
    });
  }, [updateDecisionPriceMutation]);

  // Handle reject order item - open confirmation modal
  const handleRejectItem = React.useCallback((itemId: number) => {
    setItemToReject(itemId);
    setRejectModalOpen(true);
  }, []);

  // Handle confirm reject
  const handleConfirmReject = React.useCallback(() => {
    if (itemToReject !== null) {
      rejectMutation.mutate(itemToReject);
      setItemToReject(null);
      setRejectModalOpen(false);
    }
  }, [itemToReject, rejectMutation]);

  // Handle accept order item - open confirmation modal
  const handleAcceptItem = React.useCallback((itemId: number) => {
    setItemToAccept(itemId);
    setAcceptModalOpen(true);
  }, []);

  // Handle confirm accept
  const handleConfirmAccept = React.useCallback(() => {
    if (itemToAccept !== null) {
      acceptMutation.mutate(itemToAccept);
      setItemToAccept(null);
      setAcceptModalOpen(false);
    }
  }, [itemToAccept, acceptMutation]);

  // Handle bulk accept - accept all selected items
  const handleBulkAccept = React.useCallback(() => {
    if (selectedRows.size === 0) return;
    
    const itemsToAccept = Array.from(selectedRows);
    itemsToAccept.forEach((itemId) => {
      acceptMutation.mutate(itemId);
    });
    setSelectedRows(new Set());
  }, [selectedRows, acceptMutation]);

  // Handle bulk reject - reject all selected items
  const handleBulkReject = React.useCallback(() => {
    if (selectedRows.size === 0) return;
    
    const itemsToReject = Array.from(selectedRows);
    itemsToReject.forEach((itemId) => {
      rejectMutation.mutate(itemId);
    });
    setSelectedRows(new Set());
  }, [selectedRows, rejectMutation]);

  // Reset filters when modal closes
  React.useEffect(() => {
    if (!open) {
      setSearchValue('');
      setFileNameFilter('');
      setFilters({});
      setDecisionPriceChanges({});
      setRejectModalOpen(false);
      setItemToReject(null);
      setAcceptModalOpen(false);
      setItemToAccept(null);
      setSelectedRows(new Set());
      setPage(1);
    }
  }, [open]);

  // Apply search and filters to order items
  // Filter only NEGOTIATING items (both from API and client-side to ensure)
  const filteredOrderItems = React.useMemo(() => {
    if (!orderItems) return [];

    // Filter only NEGOTIATING items - ensure we only show items that need negotiation
    let filtered = orderItems.filter((item) => item.status === 'NEGOTIATING');

    // Apply search
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter((item) => {
        const productName = (item as any).tyre?.productName || item.tyreProductName || '';
        const description = (item as any).tyre?.description || '';
        return (
          productName.toLowerCase().includes(searchLower) ||
          description.toLowerCase().includes(searchLower)
        );
      });
    }

    // Apply filters
    if (filters.productName) {
      const filterLower = filters.productName.toLowerCase();
      filtered = filtered.filter((item) => {
        const productName = (item as any).tyre?.productName || item.tyreProductName || '';
        return productName.toLowerCase().includes(filterLower);
      });
    }

    // No need to filter by status since we only show NEGOTIATING items

    if (filters.priceType && filters.priceType !== 'all') {
      filtered = filtered.filter((item) => item.priceType === filters.priceType);
    }

    // Filter by fileName
    if (fileNameFilter) {
      const fileNameLower = fileNameFilter.toLowerCase();
      filtered = filtered.filter((item) => {
        const fileName = (item as any).tyre?.fileName || '';
        return fileName.toLowerCase().includes(fileNameLower);
      });
    }

    return filtered;
  }, [orderItems, searchValue, filters.productName, filters.priceType, fileNameFilter]);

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
      pageSize,
    };
  }, [filteredOrderItems.length, page, pageSize]);

  // Handle page change
  const handlePageChange = React.useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  // Handle page size change
  const handlePageSizeChange = React.useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1); // Reset to first page when changing page size
  }, []);

  // Handle filter toggle - use functional update to avoid dependency issues
  const handleFilterToggle = React.useCallback(
    (key: string, clearValue = false) => {
      if (clearValue) {
        setFilters((prevFilters) => {
          const updatedFilters = { ...prevFilters };
          delete updatedFilters[key as keyof typeof prevFilters];
          return updatedFilters;
        });
      }
    },
    []
  );

  // Memoize filter change handlers to prevent infinite loops
  const handleProductNameChange = React.useCallback((value: string) => {
    setFilters((prevFilters) => ({ ...prevFilters, productName: value }));
  }, []);

  const handleProductNameClear = React.useCallback(() => {
    setFilters((prevFilters) => {
      const updatedFilters = { ...prevFilters };
      delete updatedFilters.productName;
      return updatedFilters;
    });
  }, []);


  const handlePriceTypeChange = React.useCallback((value: string) => {
    const newValue = value === 'all' ? undefined : value;
    setFilters((prevFilters) => ({ ...prevFilters, priceType: newValue }));
  }, []);

  // Get row key for order items
  const getOrderItemRowKey = React.useCallback((item: OrderItemResponse) => item.id, []);

  // Filter options for dropdown - use individual filter properties to avoid object dependency issues
  const filterOptions = React.useMemo(
    () => [
      {
        key: 'productName',
        label: 'By Product Name',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterInput
            label="Product Name"
            placeholder="Enter product name"
            value={filters.productName || ''}
            onChange={handleProductNameChange}
            onClear={handleProductNameClear}
          />
        ),
        onToggle: () => handleFilterToggle('productName', true),
      },
      {
        key: 'priceType',
        label: 'By Price Type',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterSelect
            label="Price Type"
            value={filters.priceType || 'all'}
            onValueChange={handlePriceTypeChange}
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
    [filters.productName, filters.priceType, handleFilterToggle, handleProductNameChange, handleProductNameClear, handlePriceTypeChange]
  );


  // Handle accept negotiation - call reorder API with selected items or all items
  const handleAccept = React.useCallback(() => {
    // Use selected items if any, otherwise use all paginated items
    const itemsToAccept = selectedRows.size > 0 
      ? paginatedOrderItems.filter((item) => selectedRows.has(item.id))
      : paginatedOrderItems;

    if (itemsToAccept.length === 0) {
      return;
    }

    // Get unique order IDs from items to accept
    const orderIdsSet = new Set<number>();
    itemsToAccept.forEach((item) => {
      if (item.orderId) {
        orderIdsSet.add(item.orderId);
      }
    });

    const orderIds = Array.from(orderIdsSet);
    const orderItemIds = itemsToAccept.map((item) => item.id);

    if (orderIds.length === 0 || orderItemIds.length === 0) {
      return;
    }

    // Call reorder API with selected items
    reorderMutation.mutate({
      orderIds,
      orderItemIds,
    });
    
    // Clear selection after accepting
    setSelectedRows(new Set());
  }, [paginatedOrderItems, selectedRows, reorderMutation]);

  const isSubmitting = reorderMutation.isPending || updateDecisionPriceMutation.isPending || acceptMutation.isPending || rejectMutation.isPending;

  // Define columns for order items
  const columns: ColumnDef<OrderItemResponse>[] = React.useMemo(
    () => [
      // Checkbox selection column
      getSelectionColumn<OrderItemResponse>(),
      {
        key: 'productName',
        header: 'Product Name',
        type: 'text',
        accessor: (item) => {
          return (item as any).tyre?.productName || item.tyreProductName || 'N/A';
        },
      },
      {
        key: 'description',
        header: 'Description',
        type: 'text',
        accessor: (item) => {
          return (item as any).tyre?.description || '-';
        },
        cellClassName: 'text-sm text-muted-foreground',
      },
      {
        key: 'fileName',
        header: 'File Name',
        type: 'text',
        accessor: (item) => {
          return (item as any).tyre?.fileName || '-';
        },
        cellClassName: 'text-sm',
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
        key: 'decisionPrice',
        header: 'Decision Price',
        type: 'editable',
        accessor: (item) => {
          // Use local change if available, otherwise use item's decisionPrice
          const localChange = decisionPriceChanges[item.id];
          if (localChange !== undefined) {
            return localChange;
          }
          return item.decisionPrice ?? null;
        },
        cellClassName: 'text-right font-medium',
        editableConfig: {
          type: 'number',
          min: 0,
          onChange: (value, item) => {
            handleDecisionPriceChange(item.id, value);
          },
          placeholder: '0.00',
        },
      },
      {
        key: 'status',
        header: 'Status',
        type: 'custom',
        accessor: (item) => item.status,
        render: (status) => {
          let statusClass = 'bg-muted/20 text-muted-foreground';
          if (status === 'ACCEPTED') {
            statusClass = 'bg-success/20 text-success';
          } else if (status === 'REJECTED') {
            statusClass = 'bg-error/20 text-error';
          } else if (status === 'NEGOTIATING') {
            statusClass = 'bg-warning/20 text-warning';
          }

          return (
            <span
              className={cn(
                'px-2 py-1 rounded text-xs font-medium',
                statusClass
              )}
            >
              {status}
            </span>
          );
        },
        cellClassName: 'text-center',
      },
      {
        key: 'actions',
        header: 'Actions',
        type: 'actions',
        accessor: () => null,
        actions: (item: OrderItemResponse) => {
          // Only show accept/reject buttons if item is NEGOTIATING
          if (item.status === 'NEGOTIATING') {
            return [
              {
                icon: Check,
                variant: 'success' as const,
                label: 'Chấp nhận',
                onClick: () => handleAcceptItem(item.id),
                isLoading: acceptMutation.isPending && acceptMutation.variables === item.id,
              },
              {
                icon: XCircle,
                variant: 'danger' as const,
                label: 'Từ chối',
                onClick: () => handleRejectItem(item.id),
                isLoading: rejectMutation.isPending && rejectMutation.variables === item.id,
              },
            ];
          }
          
          return [];
        },
      },
    ],
    [handleDecisionPriceChange, handleAcceptItem, handleRejectItem, acceptMutation, rejectMutation]
  );

  // Handle reset filters
  const handleResetFilters = React.useCallback(() => {
    setFilters({});
    setSearchValue('');
    setFileNameFilter('');
    setPage(1);
  }, []);

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title="Chấp nhận thương lượng"
      className="max-w-5xl"
    >
      <div className="space-y-4">
        {/* DataTable with search and filters */}
        <DataTable
          data={paginatedOrderItems}
          columns={columns}
          isLoading={isLoadingItems}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          searchPlaceholder="Search order items..."
          emptyMessage="No items available"
          getRowKey={getOrderItemRowKey}
          filterOptions={filterOptions}
          defaultFilter={{
            value: fileNameFilter,
            onChange: setFileNameFilter,
            label: 'File Name',
            placeholder: 'Enter file name...',
          }}
          onResetFilters={handleResetFilters}
          currentPage={paginationData.currentPage}
          totalPages={paginationData.totalPages}
          totalRecords={paginationData.totalRecords}
          pageSize={paginationData.pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          selectedRows={selectedRows}
          onSelectionChange={(newSelection) => {
            setSelectedRows(new Set(Array.from(newSelection).map(Number)));
          }}
        />

        {/* Bulk Actions Bar */}
        {selectedRows.size > 0 && (
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md border border-border">
            <div className="text-sm text-foreground font-medium">
              Đã chọn: <span className="text-primary">{selectedRows.size}</span> items
            </div>
            <div className="flex items-center gap-2">
              <LoadingButton
                onClick={handleBulkAccept}
                isLoading={acceptMutation.isPending}
                loadingText="Đang xử lý..."
                disabled={selectedRows.size === 0}
                className="gap-2 rounded-[3.2px] h-9 px-3 bg-success hover:bg-success/90 text-white text-sm"
              >
                <Check className="h-4 w-4" />
                Chấp nhận ({selectedRows.size})
              </LoadingButton>
              <LoadingButton
                onClick={handleBulkReject}
                isLoading={rejectMutation.isPending}
                loadingText="Đang xử lý..."
                disabled={selectedRows.size === 0}
                className="gap-2 rounded-[3.2px] h-9 px-3 bg-error hover:bg-error/90 text-white text-sm"
              >
                <XCircle className="h-4 w-4" />
                Từ chối ({selectedRows.size})
              </LoadingButton>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-table-border-color">
          <div className="text-sm text-muted-foreground">
            Hiển thị: <span className="font-medium text-foreground">{paginatedOrderItems.length}</span> / {filteredOrderItems.length} items
            {selectedRows.size === 0 && paginatedOrderItems.length > 0 && (
              <span className="ml-2 text-xs">
                (Tất cả {paginatedOrderItems.length} items sẽ được chấp nhận)
              </span>
            )}
            {selectedRows.size > 0 && (
              <span className="ml-2 text-xs">
                ({selectedRows.size} items đã chọn sẽ được chấp nhận)
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ModalCancelButton
              onClick={() => onOpenChange(false)}
              isLoading={isSubmitting}
            >
              Hủy
            </ModalCancelButton>
            <LoadingButton
              onClick={handleAccept}
              isLoading={isSubmitting}
              loadingText="Đang xử lý..."
              disabled={selectedRows.size > 0 ? selectedRows.size === 0 : paginatedOrderItems.length === 0}
              className="gap-2 rounded-[3.2px] h-10 px-4 bg-success hover:bg-success/90 text-white"
            >
              <CheckCircle2 className="h-4 w-4" />
              {selectedRows.size > 0 
                ? `Chấp nhận thương lượng (${selectedRows.size})`
                : 'Chấp nhận thương lượng'
              }
            </LoadingButton>
          </div>
        </div>
      </div>

      {/* Reject Confirmation Modal */}
      <ConfirmModal
        open={rejectModalOpen}
        onOpenChange={setRejectModalOpen}
        title="Xác nhận từ chối"
        message="Bạn có chắc chắn muốn từ chối order item này?"
        confirmText="Từ chối"
        cancelText="Hủy"
        variant="danger"
        onConfirm={handleConfirmReject}
        isLoading={rejectMutation.isPending}
      />

      {/* Accept Confirmation Modal */}
      <ConfirmModal
        open={acceptModalOpen}
        onOpenChange={setAcceptModalOpen}
        title="Xác nhận chấp nhận"
        message="Bạn có chắc chắn muốn chấp nhận order item này?"
        confirmText="Chấp nhận"
        cancelText="Hủy"
        variant="info"
        onConfirm={handleConfirmAccept}
        isLoading={acceptMutation.isPending}
      />
    </BaseModal>
  );
};

AcceptNegotiationModal.displayName = 'AcceptNegotiationModal';

