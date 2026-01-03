import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSupplier,
  getSupplierById,
  getSuppliers,
  getActiveSuppliers,
  searchSuppliers,
  searchSuppliersWithFiles,
  updateSupplier,
  deleteSupplier,
  type CreateSupplierRequest,
  type UpdateSupplierRequest,
  type SupplierListParams,
  type SearchSuppliersWithFilesParams,
  type PaginatedSupplierResponse,
  type PaginatedSupplierFileResponse,
  type SupplierResponse,
} from '@/services/supplierService';
import { toastSuccess, toastError } from '@/utils/toast';

/**
 * Hook for creating a new supplier
 */
export const useCreateSupplier = (options?: {
  onSuccess?: (supplier: SupplierResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (supplier: CreateSupplierRequest) => {
      return await createSupplier(supplier);
    },
    onSuccess: (supplier) => {
      // Invalidate suppliers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      queryClient.invalidateQueries({ queryKey: ['suppliers', 'search'] });
      
      toastSuccess('Supplier created successfully');
      options?.onSuccess?.(supplier);
    },
    onError: (error: any) => {
      toastError(
        `Failed to create supplier: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for getting supplier by ID
 */
export const useSupplierById = (
  id: number | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<SupplierResponse>({
    queryKey: ['suppliers', 'detail', id],
    queryFn: async () => {
      if (!id) throw new Error('Supplier ID is required');
      return await getSupplierById(id);
    },
    enabled: options?.enabled !== false && id !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting suppliers list
 */
export const useSuppliers = (
  params: SupplierListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedSupplierResponse>({
    queryKey: ['suppliers', 'list', params],
    queryFn: async () => {
      return await getSuppliers(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting active suppliers list
 */
export const useActiveSuppliers = (
  params: SupplierListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedSupplierResponse>({
    queryKey: ['suppliers', 'active', params],
    queryFn: async () => {
      return await getActiveSuppliers(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for searching suppliers
 */
export const useSearchSuppliers = (
  name: string,
  params: SupplierListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedSupplierResponse>({
    queryKey: ['suppliers', 'search', name, params],
    queryFn: async () => {
      return await searchSuppliers(name, params);
    },
    enabled: options?.enabled !== false && name !== undefined && name !== '',
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for searching suppliers with files
 */
export const useSearchSuppliersWithFiles = (
  params: SearchSuppliersWithFilesParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedSupplierFileResponse>({
    queryKey: ['suppliers', 'search-with-files', params],
    queryFn: async () => {
      return await searchSuppliersWithFiles(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for updating a supplier
 */
export const useUpdateSupplier = (options?: {
  onSuccess?: (supplier: SupplierResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, supplier }: { id: number; supplier: UpdateSupplierRequest }) => {
      return await updateSupplier(id, supplier);
    },
    onSuccess: (supplier) => {
      // Invalidate suppliers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      queryClient.invalidateQueries({ queryKey: ['suppliers', 'search'] });
      queryClient.invalidateQueries({ queryKey: ['suppliers', 'detail', supplier.id] });
      
      toastSuccess('Supplier updated successfully');
      options?.onSuccess?.(supplier);
    },
    onError: (error: any) => {
      toastError(
        `Failed to update supplier: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for deleting a supplier
 */
export const useDeleteSupplier = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return await deleteSupplier(id);
    },
    onSuccess: () => {
      // Invalidate suppliers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      queryClient.invalidateQueries({ queryKey: ['suppliers', 'search'] });
      
      toastSuccess('Supplier deleted successfully');
      options?.onSuccess?.();
    },
    onError: (error: any) => {
      toastError(
        `Failed to delete supplier: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

