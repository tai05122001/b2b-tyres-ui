import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCustomer,
  getCustomerById,
  getCustomerByCode,
  getCustomers,
  getActiveCustomers,
  searchCustomers,
  updateCustomer,
  deleteCustomer,
  generateCustomerCode,
  importCustomersFromCSV,
  type CreateCustomerRequest,
  type UpdateCustomerRequest,
  type CustomerSearchRequest,
  type CustomerListParams,
  type PaginatedCustomerResponse,
  type CustomerResponse,
  type GenerateCustomerCodeResponse,
  type ImportCSVResponse,
} from '@/services/customerService';
import { toastSuccess, toastError } from '@/utils/toast';

/**
 * Hook for creating a new customer
 */
export const useCreateCustomer = (options?: {
  onSuccess?: (customer: CustomerResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (customer: CreateCustomerRequest) => {
      return await createCustomer(customer);
    },
    onSuccess: (customer) => {
      // Invalidate customers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customers', 'search'] });
      
      toastSuccess('Customer created successfully');
      options?.onSuccess?.(customer);
    },
    onError: (error: any) => {
      toastError(
        `Failed to create customer: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for getting customer by ID
 */
export const useCustomerById = (
  id: number | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<CustomerResponse>({
    queryKey: ['customers', 'detail', id],
    queryFn: async () => {
      if (!id) throw new Error('Customer ID is required');
      return await getCustomerById(id);
    },
    enabled: options?.enabled !== false && id !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting customer by customer code
 */
export const useCustomerByCode = (
  customerCode: string | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<CustomerResponse>({
    queryKey: ['customers', 'code', customerCode],
    queryFn: async () => {
      if (!customerCode) throw new Error('Customer code is required');
      return await getCustomerByCode(customerCode);
    },
    enabled: options?.enabled !== false && customerCode !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting customers list
 */
export const useCustomers = (
  params: CustomerListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedCustomerResponse>({
    queryKey: ['customers', 'list', params],
    queryFn: async () => {
      return await getCustomers(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting active customers list
 */
export const useActiveCustomers = (
  params: CustomerListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedCustomerResponse>({
    queryKey: ['customers', 'active', params],
    queryFn: async () => {
      return await getActiveCustomers(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for searching customers
 */
export const useSearchCustomers = (
  searchRequest: CustomerSearchRequest,
  params: CustomerListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedCustomerResponse>({
    queryKey: ['customers', 'search', searchRequest, params],
    queryFn: async () => {
      return await searchCustomers(searchRequest, params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for updating a customer
 */
export const useUpdateCustomer = (options?: {
  onSuccess?: (customer: CustomerResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, customer }: { id: number; customer: UpdateCustomerRequest }) => {
      return await updateCustomer(id, customer);
    },
    onSuccess: (customer) => {
      // Invalidate customers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customers', 'search'] });
      queryClient.invalidateQueries({ queryKey: ['customers', 'detail', customer.id] });
      
      toastSuccess('Customer updated successfully');
      options?.onSuccess?.(customer);
    },
    onError: (error: any) => {
      toastError(
        `Failed to update customer: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for deleting a customer
 */
export const useDeleteCustomer = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return await deleteCustomer(id);
    },
    onSuccess: () => {
      // Invalidate customers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customers', 'search'] });
      
      toastSuccess('Customer deleted successfully');
      options?.onSuccess?.();
    },
    onError: (error: any) => {
      toastError(
        `Failed to delete customer: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for generating customer code
 */
export const useGenerateCustomerCode = (options?: {
  enabled?: boolean;
}) => {
  return useQuery<GenerateCustomerCodeResponse>({
    queryKey: ['customers', 'generate-code'],
    queryFn: async () => {
      return await generateCustomerCode();
    },
    enabled: options?.enabled !== false,
    staleTime: 0, // Always fetch fresh code
  });
};

/**
 * Hook for importing customers from CSV
 */
export const useImportCustomersFromCSV = (options?: {
  onSuccess?: (response: ImportCSVResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      return await importCustomersFromCSV(file);
    },
    onSuccess: (response) => {
      // Invalidate customers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customers', 'search'] });
      
      options?.onSuccess?.(response);
    },
    onError: (error: any) => {
      toastError(
        `Failed to import customers: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

