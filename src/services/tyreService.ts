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
 * Tyre service for API calls
 */

/**
 * Tyre request/response types based on API
 */
export interface TyreResponse {
  id: number;
  itemNumber?: number;
  itemCode: string;
  description?: string;
  remark?: string;
  pattern?: string;
  productName: string;
  loadIndex?: string;
  speedSymbol?: string;
  groupName?: string;
  brand: string;
  origin?: string;
  dot?: string;
  quantity: number;
  qpc?: number;
  fobCost?: number;
  fobSpPrice?: number;
  cifPortCost?: number;
  cifPort?: string;
  markup?: number;
  fobFinalPrice?: number;
  cifFinalPrice?: number;
  supplierId?: number;
  supplierName?: string;
  supplierCode?: string;
  fileName?: string;
  fileImportAt?: string;
  createdDate?: string;
  lastModifiedDate?: string;
  // Also support camelCase for backward compatibility
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTyreRequest {
  itemCode: string;
  description?: string;
  remark?: string;
  pattern?: string;
  productName: string;
  loadIndex?: string;
  speedSymbol?: string;
  groupName?: string;
  brand: string;
  origin?: string;
  dot?: string;
  quantity: number;
  qpc?: number;
  fobCost?: number;
  fobSpPrice?: number;
  cifPortCost?: number;
  cifPort?: string;
  supplierId?: number;
}

export interface UpdateTyreRequest {
  description?: string;
  remark?: string;
  pattern?: string;
  productName?: string;
  loadIndex?: string;
  speedSymbol?: string;
  groupName?: string;
  brand?: string;
  origin?: string;
  dot?: string;
  quantity?: number;
  qpc?: number;
  fobCost?: number;
  fobSpPrice?: number;
  cifPortCost?: number;
  cifPort?: string;
  supplierId?: number;
}

export interface TyreSearchRequest {
  keyword?: string;
  itemCode?: string;
  productName?: string;
  brand?: string;
  pattern?: string;
  groupName?: string;
  origin?: string;
  supplierId?: number;
  minQuantity?: number;
  maxQuantity?: number;
  minFobCost?: number;
  maxFobCost?: number;
  minCifPortCost?: number;
  maxCifPortCost?: number;
  lowStockThreshold?: number;
  fileName?: string;
}

export interface TyreListParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
}

export interface PaginatedTyreResponse {
  data: TyreResponse[];
  pagination: PaginationInfo;
}

export interface BulkSendTyresRequest {
  customerIds: number[];
  fileNames: string[];
}

export interface CustomerTyreResult {
  customerId: number;
  customerName: string | null;
  customerCode: string | null;
  email: string | null;
  whatsappNumber: string | null;
  tyres: TyreResponse[] | null;
  success: boolean;
  errorMessage: string | null;
}

export interface BulkSendTyresResponse {
  totalCustomers: number;
  successfulCustomers: number;
  failedCustomers: number;
  message: string;
  results: CustomerTyreResult[];
}

/**
 * Create a new tyre
 * @param tyre - Tyre data
 * @returns Created tyre
 */
export const createTyre = async (
  tyre: CreateTyreRequest
): Promise<TyreResponse> => {
  const response = await api.post<TyreResponse>(
    '/api/private/tyres',
    tyre
  );
  
  // API returns direct TyreResponse object (according to API doc)
  return extractResponseData<TyreResponse>(response.data);
};

/**
 * Get tyre by ID
 * @param id - Tyre ID
 * @returns Tyre data
 */
export const getTyreById = async (id: number): Promise<TyreResponse> => {
  const response = await api.get<TyreResponse>(`/api/private/tyres/${id}`); 
  
  // API returns direct TyreResponse object (according to API doc)
  return extractResponseData<TyreResponse>(response.data);
};

/**
 * Get tyre by item code
 * @param itemCode - Item code
 * @returns Tyre data
 */
export const getTyreByItemCode = async (
  itemCode: string
): Promise<TyreResponse> => {
  const response = await api.get<TyreResponse>(
    `/api/private/tyres/item-code/${itemCode}`
  );
  
  // API returns direct TyreResponse object (according to API doc)
  return extractResponseData<TyreResponse>(response.data);
};

/**
 * Get all tyres with pagination
 * @param params - Pagination and sorting parameters
 * @returns Paginated tyres
 */
export const getTyres = async (
  params: TyreListParams = {}
): Promise<PaginatedTyreResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<TyreResponse[]>('/api/private/tyres', {
    params: {
      page,
      size,
      sortBy,
      sortDir,
    },
  });

  const pagination = extractPaginationFromHeaders(response);
  
  // API returns direct array (not wrapped)
  const responseData = response.data as any;
  let tyresData: TyreResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      tyresData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      tyresData = responseData;
    }
  }
  
  return {
    data: tyresData,
    pagination,
  };
};

/**
 * Search and filter tyres
 * @param searchRequest - Search criteria
 * @param params - Pagination and sorting parameters
 * @returns Paginated tyres
 */
export const searchTyres = async (
  searchRequest: TyreSearchRequest,
  params: TyreListParams = {}
): Promise<PaginatedTyreResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.post<TyreResponse[]>(
    '/api/private/tyres/search',
    searchRequest,
    {
      params: {
        page,
        size,
        sortBy,
        sortDir,
      },
    }
  );

  const pagination = extractPaginationFromHeaders(response);
  
  // Handle both wrapped response (response.data.data) and direct array (response.data)
  let tyresData: TyreResponse[] = [];
  if (response.data) {
    if (Array.isArray(response.data.data)) {
      tyresData = response.data.data;
    } else if (Array.isArray(response.data)) {
      tyresData = response.data;
    }
  }
  
  return {
    data: tyresData,
    pagination,
  };
};

/**
 * Get tyres by supplier ID
 * @param supplierId - Supplier ID
 * @param params - Pagination and sorting parameters
 * @returns Paginated tyres
 */
export const getTyresBySupplier = async (
  supplierId: number,
  params: TyreListParams = {}
): Promise<PaginatedTyreResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<TyreResponse[]>(
    `/api/private/tyres/supplier/${supplierId}`,
    {
      params: {
        page,
        size,
        sortBy,
        sortDir,
      },
    }
  );

  const pagination = extractPaginationFromHeaders(response);
  
  // API returns direct array (not wrapped)
  const responseData = response.data as any;
  let tyresData: TyreResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      tyresData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      tyresData = responseData;
    }
  }
  
  return {
    data: tyresData,
    pagination,
  };
};

/**
 * Get tyres by brand
 * @param brand - Brand name
 * @param params - Pagination and sorting parameters
 * @returns Paginated tyres
 */
export const getTyresByBrand = async (
  brand: string,
  params: TyreListParams = {}
): Promise<PaginatedTyreResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<TyreResponse[]>(
    `/api/private/tyres/brand/${encodeURIComponent(brand)}`,
    {
      params: {
        page,
        size,
        sortBy,
        sortDir,
      },
    }
  );

  const pagination = extractPaginationFromHeaders(response);
  
  // API returns direct array (not wrapped)
  const responseData = response.data as any;
  let tyresData: TyreResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      tyresData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      tyresData = responseData;
    }
  }
  
  return {
    data: tyresData,
    pagination,
  };
};

/**
 * Get low stock tyres
 * @param threshold - Low stock threshold
 * @param params - Pagination and sorting parameters
 * @returns Paginated tyres
 */
export const getLowStockTyres = async (
  threshold: number,
  params: TyreListParams = {}
): Promise<PaginatedTyreResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<TyreResponse[]>(
    '/api/private/tyres/low-stock',
    {
      params: {
        threshold,
        page,
        size,
        sortBy,
        sortDir,
      },
    }
  );

  const pagination = extractPaginationFromHeaders(response);
  
  // API returns direct array (not wrapped)
  const responseData = response.data as any;
  let tyresData: TyreResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      tyresData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      tyresData = responseData;
    }
  }
  
  return {
    data: tyresData,
    pagination,
  };
};

/**
 * Update tyre
 * @param id - Tyre ID
 * @param tyre - Updated tyre data
 * @returns Updated tyre
 */
export const updateTyre = async (
  id: number,
  tyre: UpdateTyreRequest
): Promise<TyreResponse> => {
  const response = await api.put<TyreResponse>(
    `/api/private/tyres/${id}`,
    tyre
  );
  return extractResponseData<TyreResponse>(response.data);
};

/**
 * Delete tyre
 * @param id - Tyre ID
 * @returns Empty response
 */
export const deleteTyre = async (id: number): Promise<void> => {
  await api.delete(`/api/private/tyres/${id}`);
};

/**
 * Update tyre markup
 * 
 * This endpoint updates only the markup field of a tyre.
 * The backend will automatically calculate:
 * - fobFinalPrice = fobCost + markup
 * - cifFinalPrice = cifPortCost + markup
 * 
 * @param id - Tyre ID
 * @param markup - Markup value (must be >= 0, in USD)
 * @returns Updated tyre with recalculated fobFinalPrice and cifFinalPrice
 * 
 * @example
 * ```typescript
 * const updatedTyre = await updateTyreMarkup(1, 15.50);
 * console.log('New FOB Final Price:', updatedTyre.fobFinalPrice);
 * console.log('New CIF Final Price:', updatedTyre.cifFinalPrice);
 * ```
 */
export const updateTyreMarkup = async (
  id: number,
  markup: number
): Promise<TyreResponse> => {
  const response = await api.patch<TyreResponse>(
    `/api/private/tyres/${id}/markup`,
    { markup }
  );
  return extractResponseData<TyreResponse>(response.data);
};

/**
 * Bulk send tyres to multiple customers
 * 
 * This endpoint sends information about tyres from specified file names to multiple customers.
 * For each customer, the system will:
 * - Get tyres from the specified file names
 * - Group tyres by supplier (each file may contain tyres from multiple suppliers)
 * - Create separate Excel files for each supplier (one file per supplier)
 * - Send WhatsApp message greeting the customer (if WhatsApp number exists) with documents (one document per supplier)
 * - Send email with multiple Excel attachments (one per supplier) to notification email
 * 
 * @param request - Bulk send request with customer IDs and file names
 * @returns Response with results for each customer (success/failure status)
 * 
 * @example
 * ```typescript
 * const result = await bulkSendTyresToCustomers({
 *   customerIds: [1, 2, 3],
 *   fileNames: ["tyres_import_2024_01_15.xlsx", "tyres_import_2024_02_20.xlsx"]
 * });
 * 
 * console.log(`Successfully sent to ${result.successfulCustomers} customers`);
 * console.log(`Failed: ${result.failedCustomers} customers`);
 * 
 * // Process results for each customer
 * result.results.forEach(customerResult => {
 *   if (customerResult.success) {
 *     console.log(`✅ ${customerResult.customerName}: ${customerResult.tyres?.length} tyres`);
 *   } else {
 *     console.error(`❌ Customer ${customerResult.customerId}: ${customerResult.errorMessage}`);
 *   }
 * });
 * ```
 */
export const bulkSendTyresToCustomers = async (
  request: BulkSendTyresRequest
): Promise<BulkSendTyresResponse> => {
  // Override timeout to 60 seconds (60000ms) because this API can take longer
  // due to WhatsApp and Email sending operations
  const response = await api.post<BulkSendTyresResponse>(
    '/api/private/tyres/bulk-send-to-customers',
    request,
    {
      timeout: 60000, // 60 seconds
    }
  );
  
  // API returns direct response (according to API doc)
  return extractResponseData<BulkSendTyresResponse>(response.data);
};
