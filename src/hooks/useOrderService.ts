import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createOrder,
  getOrderById,
  getOrderByCode,
  getOrders,
  getOrdersByCustomerId,
  getOrdersBySupplierId,
  updateOrder,
  bulkUpdateOrders,
  deleteOrder,
  createOrderItem,
  getOrderItemById,
  getOrderItemsByOrderId,
  updateOrderItem,
  deleteOrderItem,
  updateDecisionPrice,
  parseOrderExcel,
  reorder,
  type CreateOrderRequest,
  type UpdateOrderRequest,
  type BulkUpdateOrderRequest,
  type CreateOrderItemRequest,
  type UpdateOrderItemRequest,
  type UpdateDecisionPriceRequest,
  type OrderListParams,
  type PaginatedOrderResponse,
  type OrderResponse,
  type OrderItemResponse,
  type OrderItemStatus,
  type BulkUpdateOrderResponse,
  type ParseOrderExcelResponse,
  type ReorderRequest,
  type ReorderResponse,
} from '@/services/orderService';
import { toastSuccess, toastError, toastWarning } from '@/utils/toast';

/**
 * Hook for creating a new order
 */
export const useCreateOrder = (options?: {
  onSuccess?: (order: OrderResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: CreateOrderRequest) => {
      return await createOrder(order);
    },
    onSuccess: (order) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'customer', order.customerId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'supplier', order.supplierId] });
      
      toastSuccess('Order created successfully');
      options?.onSuccess?.(order);
    },
    onError: (error: any) => {
      toastError(
        `Failed to create order: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for getting order by ID
 */
export const useOrderById = (
  id: number | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<OrderResponse>({
    queryKey: ['orders', 'detail', id],
    queryFn: async () => {
      if (!id) throw new Error('Order ID is required');
      return await getOrderById(id);
    },
    enabled: options?.enabled !== false && id !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting order by order code
 */
export const useOrderByCode = (
  orderCode: string | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<OrderResponse>({
    queryKey: ['orders', 'code', orderCode],
    queryFn: async () => {
      if (!orderCode) throw new Error('Order code is required');
      return await getOrderByCode(orderCode);
    },
    enabled: options?.enabled !== false && orderCode !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting orders list
 */
export const useOrders = (
  params: OrderListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedOrderResponse>({
    queryKey: ['orders', 'list', params],
    queryFn: async () => {
      return await getOrders(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting orders by customer ID
 */
export const useOrdersByCustomerId = (
  customerId: number | undefined,
  params: OrderListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedOrderResponse>({
    queryKey: ['orders', 'customer', customerId, params],
    queryFn: async () => {
      if (!customerId) throw new Error('Customer ID is required');
      return await getOrdersByCustomerId(customerId, params);
    },
    enabled: options?.enabled !== false && customerId !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting orders by supplier ID
 */
export const useOrdersBySupplierId = (
  supplierId: number | undefined,
  params: OrderListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedOrderResponse>({
    queryKey: ['orders', 'supplier', supplierId, params],
    queryFn: async () => {
      if (!supplierId) throw new Error('Supplier ID is required');
      return await getOrdersBySupplierId(supplierId, params);
    },
    enabled: options?.enabled !== false && supplierId !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for updating an order
 */
export const useUpdateOrder = (options?: {
  onSuccess?: (order: OrderResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, order }: { id: number; order: UpdateOrderRequest }) => {
      return await updateOrder(id, order);
    },
    onSuccess: (order) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', order.id] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'code', order.orderCode] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'customer', order.customerId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'supplier', order.supplierId] });
      
      toastSuccess('Order updated successfully');
      options?.onSuccess?.(order);
    },
    onError: (error: any) => {
      toastError(
        `Failed to update order: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for bulk updating orders
 */
export const useBulkUpdateOrders = (options?: {
  onSuccess?: (response: BulkUpdateOrderResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: BulkUpdateOrderRequest) => {
      return await bulkUpdateOrders(request);
    },
    onSuccess: (response) => {
      // Show success message with summary
      if (response.failedCount === 0) {
        toastSuccess(
          `Successfully updated ${response.successCount} order(s)!`
        );
      } else {
        toastWarning(
          `Updated ${response.successCount} order(s) successfully, but ${response.failedCount} failed. Check details for more information.`
        );
      }

      // Log failed orders if any
      if (response.failedCount > 0) {
        response.failedOrderCodes.forEach((orderCode) => {
          toastError(`Order ${orderCode}: Failed to update`);
        });
      }

      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      
      options?.onSuccess?.(response);
    },
    onError: (error: any) => {
      toastError(
        `Failed to bulk update orders: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for deleting an order
 */
export const useDeleteOrder = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return await deleteOrder(id);
    },
    onSuccess: (_data, id) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', id] });
      
      toastSuccess('Order deleted successfully');
      options?.onSuccess?.();
    },
    onError: (error: any) => {
      toastError(
        `Failed to delete order: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for creating an order item
 */
export const useCreateOrderItem = (options?: {
  onSuccess?: (orderItem: OrderItemResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, item }: { orderId: number; item: CreateOrderItemRequest }) => {
      return await createOrderItem(orderId, item);
    },
    onSuccess: (orderItem) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', orderItem.orderId] });
      
      toastSuccess('Order item created successfully');
      options?.onSuccess?.(orderItem);
    },
    onError: (error: any) => {
      toastError(
        `Failed to create order item: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for getting order item by ID
 */
export const useOrderItemById = (
  id: number | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<OrderItemResponse>({
    queryKey: ['orders', 'items', 'detail', id],
    queryFn: async () => {
      if (!id) throw new Error('Order item ID is required');
      return await getOrderItemById(id);
    },
    enabled: options?.enabled !== false && id !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting order items by order ID
 * @param orderId - Order ID
 * @param options - Options including enabled flag and optional status filter
 */
export const useOrderItemsByOrderId = (
  orderId: number | undefined,
  options?: {
    enabled?: boolean;
    status?: OrderItemStatus;
  }
) => {
  return useQuery<OrderItemResponse[]>({
    queryKey: ['orders', 'items', orderId, options?.status],
    queryFn: async () => {
      if (!orderId) throw new Error('Order ID is required');
      return await getOrderItemsByOrderId(orderId, options?.status);
    },
    enabled: options?.enabled !== false && orderId !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for updating an order item
 */
export const useUpdateOrderItem = (options?: {
  onSuccess?: (orderItem: OrderItemResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, item }: { id: number; item: UpdateOrderItemRequest }) => {
      return await updateOrderItem(id, item);
    },
    onSuccess: (orderItem) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', 'detail', orderItem.id] });
      
      toastSuccess('Order item updated successfully');
      options?.onSuccess?.(orderItem);
    },
    onError: (error: any) => {
      toastError(
        `Failed to update order item: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for deleting an order item
 */
export const useDeleteOrderItem = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: number; orderId: number }) => {
      return await deleteOrderItem(id);
    },
    onSuccess: (_data, variables) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', 'detail', variables.id] });
      
      toastSuccess('Order item deleted successfully');
      options?.onSuccess?.();
    },
    onError: (error: any) => {
      toastError(
        `Failed to delete order item: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for updating decision price of an order item
 */
export const useUpdateDecisionPrice = (options?: {
  onSuccess?: (orderItem: OrderItemResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, request }: { id: number; request: UpdateDecisionPriceRequest }) => {
      return await updateDecisionPrice(id, request);
    },
    onSuccess: (orderItem) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', 'detail', orderItem.id] });
      
      // No toast notification for decision price updates
      options?.onSuccess?.(orderItem);
    },
    onError: (error: any) => {
      toastError(
        `Failed to update decision price: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for rejecting an order item
 */
export const useRejectOrderItem = (options?: {
  onSuccess?: (orderItem: OrderItemResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return await updateOrderItem(id, {
        status: 'REJECTED',
      });
    },
    onSuccess: (orderItem) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', 'detail', orderItem.id] });
      
      toastSuccess('Order item rejected successfully');
      options?.onSuccess?.(orderItem);
    },
    onError: (error: any) => {
      toastError(
        `Failed to reject order item: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for accepting an order item
 */
export const useAcceptOrderItem = (options?: {
  onSuccess?: (orderItem: OrderItemResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return await updateOrderItem(id, {
        status: 'ACCEPTED',
      });
    },
    onSuccess: (orderItem) => {
      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', orderItem.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', 'detail', orderItem.id] });
      
      toastSuccess('Order item accepted successfully');
      options?.onSuccess?.(orderItem);
    },
    onError: (error: any) => {
      toastError(
        `Failed to accept order item: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for parsing order Excel file from customer response
 */
export const useParseOrderExcel = (options?: {
  onSuccess?: (response: ParseOrderExcelResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      return await parseOrderExcel(file);
    },
    onSuccess: (response) => {
      // Show success message with summary
      if (response.errors.length === 0) {
        toastSuccess(
          `Successfully processed ${response.processedRows} row(s) and updated ${response.updatedItems} item(s)!`
        );
      } else {
        toastWarning(
          `Processed ${response.processedRows} row(s) and updated ${response.updatedItems} item(s), but ${response.errors.length} error(s) occurred. Check details for more information.`
        );
      }

      // Log errors if any
      if (response.errors.length > 0) {
        response.errors.forEach((error) => {
          toastError(`Row ${error.rowNumber} (${error.itemCode}): ${error.errorMessage}`);
        });
      }

      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', response.orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'code', response.orderCode] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'items', response.orderId] });
      
      options?.onSuccess?.(response);
    },
    onError: (error: any) => {
      toastError(
        `Failed to parse order Excel file: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for reordering negotiation items from existing orders
 */
export const useReorder = (options?: {
  onSuccess?: (response: ReorderResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: ReorderRequest) => {
      return await reorder(request);
    },
    onSuccess: (response) => {
      // Show success message with summary
      if (response.success) {
        toastSuccess(
          `Successfully created ${response.newOrdersCreated} new order(s) from ${response.totalItemsProcessed} item(s) and rejected ${response.rejectedOrdersCount} old order(s)!`
        );
      } else {
        toastWarning(
          `Created ${response.newOrdersCreated} new order(s), but some operations may have failed. Check details for more information.`
        );
      }

      // Invalidate orders queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      
      // Invalidate queries for all affected orders
      response.newOrders.forEach((order) => {
        queryClient.invalidateQueries({ queryKey: ['orders', 'detail', order.id] });
        queryClient.invalidateQueries({ queryKey: ['orders', 'code', order.orderCode] });
        queryClient.invalidateQueries({ queryKey: ['orders', 'customer', order.customerId] });
        queryClient.invalidateQueries({ queryKey: ['orders', 'supplier', order.supplierId] });
        queryClient.invalidateQueries({ queryKey: ['orders', 'items', order.id] });
      });
      
      options?.onSuccess?.(response);
    },
    onError: (error: any) => {
      toastError(
        `Failed to reorder: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

