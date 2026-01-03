import { api } from '@/lib/axios';
import { extractPaginationFromHeaders } from '@/utils/pagination';
import type { PaginationInfo } from '@/utils/pagination';

/**
 * Helper function to extract data from API response
 * Handles both wrapped (ApiResponse) and direct responses
 */
const extractResponseData = <T>(responseData: any): T => {
  if (
    responseData &&
    typeof responseData === 'object' &&
    'data' in responseData &&
    'success' in responseData &&
    !Array.isArray(responseData)
  ) {
    // Wrapped response: { data: T, success: true, message: "..." }
    return responseData.data as T;
  } else {
    // Direct response: T
    return responseData as T;
  }
};

/**
 * Order service for API calls
 */

/**
 * Order status enum
 * Based on backend enum (OrderStatus.java):
 * - SENT: Vừa gửi offer
 * - VIEWED: Customer đã xem
 * - PARTIALLY_ACCEPTED: Chấp nhận một phần
 * - FULLY_ACCEPTED: Chấp nhận hoàn toàn
 * - REJECTED: Từ chối
 * - EXPIRED: Hết hạn
 * - NEGOTIATING: Đang đàm phán
 */
export type OrderStatus = 'SENT' | 'VIEWED' | 'PARTIALLY_ACCEPTED' | 'FULLY_ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'NEGOTIATING';

/**
 * Order item status enum
 */
export type OrderItemStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'NEGOTIATING';

/**
 * Price type enum
 */
export type PriceType = 'FOB' | 'CIF';

/**
 * Order response type
 * Based on API_ENDPOINTS.md, response includes full customer and supplier objects
 */
export interface OrderResponse {
  id: number;
  orderCode: string;
  customerId: number;
  customerName?: string;
  customerCode?: string;
  customerEmail?: string;
  customerPhone?: string;
  customer?: {
    id: number;
    customerCode: string;
    name: string;
    email?: string;
    phone?: string;
    whatsappNumber?: string;
    [key: string]: any;
  };
  supplierId: number;
  supplierName?: string;
  supplierCode?: string;
  supplier?: {
    id: number;
    supplierCode: string;
    name: string;
    email?: string;
    phone?: string;
    [key: string]: any;
  };
  sentDate: string;
  expiryDate?: string;
  responseDate?: string;
  status: OrderStatus;
  notes?: string;
  whatsappMediaId?: string;
  items?: OrderItemResponse[];
  createdDate?: string;
  lastModifiedDate?: string;
}

/**
 * Order item response type
 */
export interface OrderItemResponse {
  id: number;
  orderId: number;
  tyreId: number;
  tyreItemCode?: string;
  tyreProductName?: string;
  tyreBrand?: string;
  originalFobPrice?: number;
  originalCifPrice?: number;
  negotiatedPrice?: number;
  decisionPrice?: number;
  requestedQuantity?: number;
  priceType?: PriceType;
  status: OrderItemStatus;
  responseDate?: string;
  notes?: string;
  createdDate?: string;
  lastModifiedDate?: string;
}

/**
 * Create order request type
 */
export interface CreateOrderRequest {
  customerId: number;
  supplierId: number;
  orderCode?: string;
  sentDate: string;
  expiryDate?: string;
  status?: OrderStatus;
  notes?: string;
  items?: CreateOrderItemRequest[];
}

/**
 * Create order item request type
 */
export interface CreateOrderItemRequest {
  tyreId: number;
  originalFobPrice?: number;
  originalCifPrice?: number;
  negotiatedPrice?: number;
  requestedQuantity?: number;
  priceType?: PriceType;
  status?: OrderItemStatus;
  notes?: string;
}

/**
 * Update order request type
 */
export interface UpdateOrderRequest {
  status?: OrderStatus;
  expiryDate?: string;
  responseDate?: string;
  notes?: string;
  whatsappMediaId?: string;
}

/**
 * Update order item request type
 */
export interface UpdateOrderItemRequest {
  negotiatedPrice?: number;
  requestedQuantity?: number;
  priceType?: PriceType;
  status?: OrderItemStatus;
  responseDate?: string;
  notes?: string;
}

/**
 * Update decision price request type
 */
export interface UpdateDecisionPriceRequest {
  decisionPrice?: number | null;
}

/**
 * Bulk update orders request type
 */
export interface BulkUpdateOrderRequest {
  orderCodes: string[];
  status?: OrderStatus;
  expiryDate?: string;
  responseDate?: string;
  notes?: string;
  whatsappMediaId?: string;
}

/**
 * Bulk update orders response type
 */
export interface BulkUpdateOrderResponse {
  totalOrders: number;
  successCount: number;
  failedCount: number;
  updatedOrders: OrderResponse[];
  failedOrderCodes: string[];
  message: string;
}

/**
 * Order list parameters
 */
export interface OrderListParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
}

/**
 * Paginated order response
 */
export interface PaginatedOrderResponse {
  data: OrderResponse[];
  pagination: PaginationInfo;
}

/**
 * Create a new order
 */
export const createOrder = async (
  request: CreateOrderRequest
): Promise<OrderResponse> => {
  const response = await api.post<OrderResponse>('/api/private/orders', request);
  return extractResponseData<OrderResponse>(response.data);
};

/**
 * Get order by ID
 */
export const getOrderById = async (id: number): Promise<OrderResponse> => {
  const response = await api.get<OrderResponse>(`/api/private/orders/${id}`);
  return extractResponseData<OrderResponse>(response.data);
};

/**
 * Get order by order code
 */
export const getOrderByCode = async (orderCode: string): Promise<OrderResponse> => {
  const response = await api.get<OrderResponse>(
    `/api/private/orders/order-code/${orderCode}`
  );
  return extractResponseData<OrderResponse>(response.data);
};

/**
 * Get all orders with pagination
 */
export const getOrders = async (
  params: OrderListParams = {}
): Promise<PaginatedOrderResponse> => {
  const { page = 0, size = 20, sortBy = 'id', sortDir = 'DESC' } = params;
  
  const response = await api.get<OrderResponse[]>('/api/private/orders', {
    params: { page, size, sortBy, sortDir },
  });
  
  const pagination = extractPaginationFromHeaders(response);
  return {
    data: extractResponseData<OrderResponse[]>(response.data),
    pagination,
  };
};

/**
 * Get orders by customer ID
 */
export const getOrdersByCustomerId = async (
  customerId: number,
  params: OrderListParams = {}
): Promise<PaginatedOrderResponse> => {
  const { page = 0, size = 20, sortBy = 'id', sortDir = 'DESC' } = params;
  
  const response = await api.get<OrderResponse[]>(
    `/api/private/orders/customer/${customerId}`,
    {
      params: { page, size, sortBy, sortDir },
    }
  );
  
  const pagination = extractPaginationFromHeaders(response);
  return {
    data: extractResponseData<OrderResponse[]>(response.data),
    pagination,
  };
};

/**
 * Get orders by supplier ID
 */
export const getOrdersBySupplierId = async (
  supplierId: number,
  params: OrderListParams = {}
): Promise<PaginatedOrderResponse> => {
  const { page = 0, size = 20, sortBy = 'id', sortDir = 'DESC' } = params;
  
  const response = await api.get<OrderResponse[]>(
    `/api/private/orders/supplier/${supplierId}`,
    {
      params: { page, size, sortBy, sortDir },
    }
  );
  
  const pagination = extractPaginationFromHeaders(response);
  return {
    data: extractResponseData<OrderResponse[]>(response.data),
    pagination,
  };
};

/**
 * Update order
 */
export const updateOrder = async (
  id: number,
  request: UpdateOrderRequest
): Promise<OrderResponse> => {
  const response = await api.put<OrderResponse>(`/api/private/orders/${id}`, request);
  return extractResponseData<OrderResponse>(response.data);
};

/**
 * Bulk update orders by order codes
 */
export const bulkUpdateOrders = async (
  request: BulkUpdateOrderRequest
): Promise<BulkUpdateOrderResponse> => {
  const response = await api.put<BulkUpdateOrderResponse>(
    '/api/private/orders/bulk-update',
    request
  );
  return extractResponseData<BulkUpdateOrderResponse>(response.data);
};

/**
 * Delete order
 */
export const deleteOrder = async (id: number): Promise<void> => {
  await api.delete(`/api/private/orders/${id}`);
};

/**
 * Create order item
 */
export const createOrderItem = async (
  orderId: number,
  request: CreateOrderItemRequest
): Promise<OrderItemResponse> => {
  const response = await api.post<OrderItemResponse>(
    `/api/private/orders/${orderId}/items`,
    request
  );
  return extractResponseData<OrderItemResponse>(response.data);
};

/**
 * Get order item by ID
 */
export const getOrderItemById = async (id: number): Promise<OrderItemResponse> => {
  const response = await api.get<OrderItemResponse>(`/api/private/orders/items/${id}`);
  return extractResponseData<OrderItemResponse>(response.data);
};

/**
 * Get all order items by order ID
 * @param orderId - Order ID
 * @param status - Optional: Filter by order item status (e.g., 'NEGOTIATING')
 */
export const getOrderItemsByOrderId = async (
  orderId: number,
  status?: OrderItemStatus
): Promise<OrderItemResponse[]> => {
  const response = await api.get<OrderItemResponse[]>(
    `/api/private/orders/${orderId}/items`,
    {
      params: status ? { status } : undefined,
    }
  );
  return extractResponseData<OrderItemResponse[]>(response.data);
};

/**
 * Update order item
 */
export const updateOrderItem = async (
  id: number,
  request: UpdateOrderItemRequest
): Promise<OrderItemResponse> => {
  const response = await api.put<OrderItemResponse>(
    `/api/private/orders/items/${id}`,
    request
  );
  return extractResponseData<OrderItemResponse>(response.data);
};

/**
 * Delete order item
 */
export const deleteOrderItem = async (id: number): Promise<void> => {
  await api.delete(`/api/private/orders/items/${id}`);
};

/**
 * Update decision price of an order item
 */
export const updateDecisionPrice = async (
  id: number,
  request: UpdateDecisionPriceRequest
): Promise<OrderItemResponse> => {
  const response = await api.put<OrderItemResponse>(
    `/api/private/orders/items/${id}/decision-price`,
    request
  );
  return extractResponseData<OrderItemResponse>(response.data);
};

/**
 * Parse order Excel file response type
 */
export interface ParseOrderExcelError {
  rowNumber: number;
  itemCode: string;
  errorMessage: string;
}

export interface ParseOrderExcelResponse {
  orderCode: string;
  orderId: number;
  totalRows: number;
  processedRows: number;
  updatedItems: number;
  skippedRows: number;
  errors: ParseOrderExcelError[];
  order: OrderResponse;
  message: string;
}

/**
 * Reorder request type
 */
export interface ReorderRequest {
  orderIds: number[];
  orderItemIds: number[];
}

/**
 * Reorder response type
 */
export interface ReorderResponse {
  totalOrdersProcessed: number;
  totalItemsProcessed: number;
  newOrdersCreated: number;
  rejectedOrdersCount: number;
  newOrders: OrderResponse[];
  rejectedOrderCodes: string[];
  message: string;
  success: boolean;
}

/**
 * Parse order Excel file from customer response
 * 
 * This endpoint processes an Excel file (XLSX) sent back from a customer
 * when they negotiate or accept an order. The file must have the same format
 * as the file created when sending via bulkSendTyresToCustomers.
 * 
 * @param file - Excel file (XLSX) with filename format: ORDER_{orderCode}.xlsx
 * @returns Parse result with updated order and items
 * 
 * @example
 * ```typescript
 * const file = new File([...], 'ORDER_1735632000000.xlsx');
 * const result = await parseOrderExcel(file);
 * 
 * console.log(`Processed ${result.processedRows} rows`);
 * console.log(`Updated ${result.updatedItems} items`);
 * if (result.errors.length > 0) {
 *   console.error(`Errors: ${result.errors.length}`);
 * }
 * ```
 */
export const parseOrderExcel = async (
  file: File
): Promise<ParseOrderExcelResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<ParseOrderExcelResponse>(
    '/api/private/orders/parse-excel',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return extractResponseData<ParseOrderExcelResponse>(response.data);
};

/**
 * Reorder negotiation items from existing orders
 * 
 * Creates new orders from order items that are NEGOTIATING or ACCEPTED
 * from existing orders. The system will:
 * - Find orders by orderIds
 * - Filter eligible items (NEGOTIATING/ACCEPTED, not REJECTED) from orderItemIds
 * - Create new orders (grouped by customer + supplier) with eligible items
 * - Set price from decisionPrice (if available), otherwise negotiatedPrice, otherwise original price
 * - REJECT old orders
 * - Create Excel files from new order items
 * - Send via WhatsApp and Email
 * - Update Redis: Remove old order codes and add new order codes
 * 
 * @param request - Reorder request with order IDs and order item IDs
 * @returns Reorder result with new orders and rejected order codes
 * 
 * @example
 * ```typescript
 * const result = await reorder({
 *   orderIds: [1, 2, 3],
 *   orderItemIds: [10, 11, 12, 13]
 * });
 * 
 * console.log(`Created ${result.newOrdersCreated} new orders`);
 * console.log(`Rejected ${result.rejectedOrdersCount} old orders`);
 * ```
 */
export const reorder = async (
  request: ReorderRequest
): Promise<ReorderResponse> => {
  const response = await api.post<ReorderResponse>(
    '/api/private/orders/reorder',
    request,
    {
      timeout: 60000, // 60 seconds - similar to bulkSendTyresToCustomers
    }
  );
  return extractResponseData<ReorderResponse>(response.data);
};

