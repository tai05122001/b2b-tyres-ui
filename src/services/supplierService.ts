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
 * Supplier service for API calls
 */

/**
 * Supplier request/response types based on API
 */
export interface SupplierResponse {
  id: number;
  supplierCode: string;
  name: string;
  email: string;
  phone: string;
  whatsappNumber?: string;
  address?: string;
  contactPerson?: string;
  notes?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSupplierRequest {
  supplierCode: string;
  name: string;
  email: string;
  phone: string;
  whatsappNumber?: string;
  address?: string;
  contactPerson?: string;
  notes?: string;
}

export interface UpdateSupplierRequest {
  name?: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  address?: string;
  contactPerson?: string;
  notes?: string;
  isActive?: boolean;
}

export interface SupplierListParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
}

export interface PaginatedSupplierResponse {
  data: SupplierResponse[];
  pagination: PaginationInfo;
}

/**
 * Supplier with file response type
 * Based on API_ENDPOINTS.md - search-with-files endpoint
 */
export interface SupplierFileResponse {
  filename: string;
  supplier: SupplierResponse;
}

export interface PaginatedSupplierFileResponse {
  data: SupplierFileResponse[];
  pagination: PaginationInfo;
}

export interface SearchSuppliersWithFilesParams extends SupplierListParams {
  name?: string;
  fileNameKeyword?: string;
}

/**
 * Create a new supplier
 * @param supplier - Supplier data
 * @returns Created supplier
 */
export const createSupplier = async (
  supplier: CreateSupplierRequest
): Promise<SupplierResponse> => {
  const response = await api.post<SupplierResponse>(
    '/api/private/suppliers',
    supplier
  );
  return extractResponseData<SupplierResponse>(response.data);
};

/**
 * Get supplier by ID
 * @param id - Supplier ID
 * @returns Supplier data
 */
export const getSupplierById = async (
  id: number
): Promise<SupplierResponse> => {
  const response = await api.get<SupplierResponse>(
    `/api/private/suppliers/${id}`
  );
  return extractResponseData<SupplierResponse>(response.data);
};

/**
 * Get all suppliers with pagination
 * @param params - Pagination and sorting parameters
 * @returns Paginated suppliers
 */
export const getSuppliers = async (
  params: SupplierListParams = {}
): Promise<PaginatedSupplierResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<SupplierResponse[]>('/api/private/suppliers', {
    params: {
      page,
      size,
      sortBy,
      sortDir,
    },
  });

  const pagination = extractPaginationFromHeaders(response);
  
  // API returns direct array (according to API doc)
  const responseData = response.data as any;
  let suppliersData: SupplierResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      suppliersData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      suppliersData = responseData;
    }
  }
  
  return {
    data: suppliersData,
    pagination,
  };
};

/**
 * Get active suppliers with pagination
 * @param params - Pagination and sorting parameters
 * @returns Paginated active suppliers
 */
export const getActiveSuppliers = async (
  params: SupplierListParams = {}
): Promise<PaginatedSupplierResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<SupplierResponse[]>(
    '/api/private/suppliers/active',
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
  
  // API returns direct array (according to API doc)
  const responseData = response.data as any;
  let suppliersData: SupplierResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      suppliersData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      suppliersData = responseData;
    }
  }
  
  return {
    data: suppliersData,
    pagination,
  };
};

/**
 * Search suppliers by name
 * @param name - Supplier name to search
 * @param params - Pagination and sorting parameters
 * @returns Paginated suppliers
 */
export const searchSuppliers = async (
  name: string,
  params: SupplierListParams = {}
): Promise<PaginatedSupplierResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<SupplierResponse[]>(
    '/api/private/suppliers/search',
    {
      params: {
        name,
        page,
        size,
        sortBy,
        sortDir,
      },
    }
  );

  const pagination = extractPaginationFromHeaders(response);
  
  // API returns direct array (according to API doc)
  const responseData = response.data as any;
  let suppliersData: SupplierResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      suppliersData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      suppliersData = responseData;
    }
  }
  
  return {
    data: suppliersData,
    pagination,
  };
};

/**
 * Search suppliers with files
 * Tìm kiếm suppliers theo tên và/hoặc file name keyword, và trả về kèm danh sách file names
 * @param params - Search parameters including name, fileNameKeyword, pagination and sorting
 * @returns Paginated suppliers with files
 */
export const searchSuppliersWithFiles = async (
  params: SearchSuppliersWithFilesParams = {}
): Promise<PaginatedSupplierFileResponse> => {
  const {
    name,
    fileNameKeyword,
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<SupplierFileResponse[]>(
    '/api/private/suppliers/search-with-files',
    {
      params: {
        ...(name && { name }),
        ...(fileNameKeyword && { fileNameKeyword }),
        page,
        size,
        sortBy,
        sortDir,
      },
    }
  );

  const pagination = extractPaginationFromHeaders(response);
  
  // API returns direct array (according to API doc)
  const responseData = response.data as any;
  let suppliersWithFilesData: SupplierFileResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      suppliersWithFilesData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      suppliersWithFilesData = responseData;
    }
  }
  
  return {
    data: suppliersWithFilesData,
    pagination,
  };
};

/**
 * Update supplier
 * @param id - Supplier ID
 * @param supplier - Updated supplier data
 * @returns Updated supplier
 */
export const updateSupplier = async (
  id: number,
  supplier: UpdateSupplierRequest
): Promise<SupplierResponse> => {
  const response = await api.put<SupplierResponse>(
    `/api/private/suppliers/${id}`,
    supplier
  );
  return extractResponseData<SupplierResponse>(response.data);
};

/**
 * Delete supplier (soft delete - set isActive = false)
 * @param id - Supplier ID
 * @returns Empty response
 */
export const deleteSupplier = async (id: number): Promise<void> => {
  await api.delete(`/api/private/suppliers/${id}`);
};
