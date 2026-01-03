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
 * Customer service for API calls
 */

/**
 * Customer request/response types based on API
 */
export interface CustomerResponse {
  id: number;
  customerCode: string;
  name: string;
  email: string;
  phone: string;
  whatsappNumber?: string;
  address?: string;
  companyName?: string;
  taxCode?: string;
  contactPerson?: string;
  notes?: string;
  country?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCustomerRequest {
  customerCode: string;
  name: string;
  email: string;
  phone: string;
  whatsappNumber?: string;
  address?: string;
  companyName?: string;
  taxCode?: string;
  contactPerson?: string;
  notes?: string;
  country?: string;
}

export interface UpdateCustomerRequest {
  name?: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  address?: string;
  companyName?: string;
  taxCode?: string;
  contactPerson?: string;
  notes?: string;
  country?: string;
  isActive?: boolean;
}

export interface CustomerSearchRequest {
  keyword?: string;
  customerCode?: string;
  name?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  taxCode?: string;
  isActive?: boolean;
}

export interface CustomerListParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
}

export interface PaginatedCustomerResponse {
  data: CustomerResponse[];
  pagination: PaginationInfo;
}

export interface GenerateCustomerCodeResponse {
  customerCode: string;
}

export interface ImportCSVError {
  rowNumber: number;
  customerCode: string;
  errorMessage: string;
}

export interface ImportCSVResponse {
  totalRows: number;
  successCount: number;
  failedCount: number;
  errors: ImportCSVError[];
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
  tyres: any[] | null;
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
 * Create a new customer
 * @param customer - Customer data
 * @returns Created customer
 */
export const createCustomer = async (
  customer: CreateCustomerRequest
): Promise<CustomerResponse> => {
  const response = await api.post<CustomerResponse>(
    '/api/private/customers',
    customer
  );
  return extractResponseData<CustomerResponse>(response.data);
};

/**
 * Get customer by ID
 * @param id - Customer ID
 * @returns Customer data
 */
export const getCustomerById = async (
  id: number
): Promise<CustomerResponse> => {
  const response = await api.get<CustomerResponse>(
    `/api/private/customers/${id}`
  );
  return extractResponseData<CustomerResponse>(response.data);
};

/**
 * Get customer by customer code
 * @param customerCode - Customer code
 * @returns Customer data
 */
export const getCustomerByCode = async (
  customerCode: string
): Promise<CustomerResponse> => {
  const response = await api.get<CustomerResponse>(
    `/api/private/customers/customer-code/${customerCode}`
  );
  return extractResponseData<CustomerResponse>(response.data);
};

/**
 * Get all customers with pagination
 * @param params - Pagination and sorting parameters
 * @returns Paginated customers
 */
export const getCustomers = async (
  params: CustomerListParams = {}
): Promise<PaginatedCustomerResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<CustomerResponse[]>('/api/private/customers', {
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
  let customersData: CustomerResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      customersData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      customersData = responseData;
    }
  }
  
  return {
    data: customersData,
    pagination,
  };
};

/**
 * Get active customers with pagination
 * @param params - Pagination and sorting parameters
 * @returns Paginated active customers
 */
export const getActiveCustomers = async (
  params: CustomerListParams = {}
): Promise<PaginatedCustomerResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.get<CustomerResponse[]>(
    '/api/private/customers/active',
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
  let customersData: CustomerResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      customersData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      customersData = responseData;
    }
  }
  
  return {
    data: customersData,
    pagination,
  };
};

/**
 * Search and filter customers
 * @param searchRequest - Search criteria
 * @param params - Pagination and sorting parameters
 * @returns Paginated customers
 */
export const searchCustomers = async (
  searchRequest: CustomerSearchRequest,
  params: CustomerListParams = {}
): Promise<PaginatedCustomerResponse> => {
  const {
    page = 0,
    size = 20,
    sortBy = 'id',
    sortDir = 'ASC',
  } = params;

  const response = await api.post<CustomerResponse[]>(
    '/api/private/customers/search',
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
  
  // API returns direct array (according to API doc)
  const responseData = response.data as any;
  let customersData: CustomerResponse[] = [];
  
  if (responseData) {
    if (Array.isArray(responseData.data) && 'success' in responseData) {
      // Wrapped response: { data: [...], success: true }
      customersData = responseData.data;
    } else if (Array.isArray(responseData)) {
      // Direct array: [...]
      customersData = responseData;
    }
  }
  
  return {
    data: customersData,
    pagination,
  };
};

/**
 * Update customer
 * @param id - Customer ID
 * @param customer - Updated customer data
 * @returns Updated customer
 */
export const updateCustomer = async (
  id: number,
  customer: UpdateCustomerRequest
): Promise<CustomerResponse> => {
  const response = await api.put<CustomerResponse>(
    `/api/private/customers/${id}`,
    customer
  );
  return extractResponseData<CustomerResponse>(response.data);
};

/**
 * Delete customer (soft delete - set isActive = false)
 * @param id - Customer ID
 * @returns Empty response
 */
export const deleteCustomer = async (id: number): Promise<void> => {
  await api.delete(`/api/private/customers/${id}`);
};

/**
 * Generate customer code automatically
 * Customer code format: CUST + 5-digit number (e.g., CUST00001, CUST00002)
 * @returns Generated customer code
 */
export const generateCustomerCode = async (): Promise<GenerateCustomerCodeResponse> => {
  const response = await api.get<GenerateCustomerCodeResponse>(
    '/api/private/customers/generate-customer-code'
  );
  return extractResponseData<GenerateCustomerCodeResponse>(response.data);
};

/**
 * Import customers from CSV file
 * CSV Format:
 * - Header row: customerCode,name,email,phone,whatsappNumber,address,companyName,taxCode,contactPerson,notes
 * - Required columns: customerCode, name
 * - Optional columns: email, phone, whatsappNumber, address, companyName, taxCode, contactPerson, notes
 * - Encoding: UTF-8
 * @param file - CSV file to import
 * @returns Import result with success/failed counts and errors
 */
export const importCustomersFromCSV = async (
  file: File
): Promise<ImportCSVResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<ImportCSVResponse>(
    '/api/private/customers/import-csv',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return extractResponseData<ImportCSVResponse>(response.data);
};
