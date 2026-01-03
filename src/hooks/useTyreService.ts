import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  bulkSendTyresToCustomers,
  updateTyreMarkup,
  searchTyres,
  getTyres,
  getTyreById,
  getTyreByItemCode,
  getTyresBySupplier,
  getTyresByBrand,
  getLowStockTyres,
  createTyre,
  updateTyre,
  deleteTyre,
  type BulkSendTyresRequest,
  type TyreSearchRequest,
  type TyreListParams,
  type PaginatedTyreResponse,
  type TyreResponse,
  type CreateTyreRequest,
  type UpdateTyreRequest,
} from '@/services/tyreService';
import { toastSuccess, toastError, toastWarning } from '@/utils/toast';

/**
 * Hook for bulk sending tyres to customers
 */
export const useBulkSendTyres = (options?: {
  onSuccess?: (response: any, variables: BulkSendTyresRequest) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: BulkSendTyresRequest) => {
      return await bulkSendTyresToCustomers(request);
    },
    onSuccess: (response, variables) => {
      // Show success message with summary
      if (response.failedCustomers === 0) {
        toastSuccess(
          `Successfully sent tyres from ${variables.fileNames.length} file(s) to ${response.successfulCustomers} customer(s)!`
        );
      } else {
        toastWarning(
          `Sent to ${response.successfulCustomers} customer(s) successfully, but ${response.failedCustomers} failed. Check details for more information.`
        );
      }

      // Log failed customers if any
      if (response.failedCustomers > 0) {
        const failedResults = response.results.filter((r) => !r.success);
        failedResults.forEach((failed) => {
          toastError(
            `Customer ID ${failed.customerId}: ${failed.errorMessage || 'Unknown error'}`
          );
        });
      }

      // Invalidate queries if needed
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['tyres'] });

      options?.onSuccess?.(response, variables);
    },
    onError: (error: any) => {
      toastError(
        `Failed to send tyres: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for updating tyre markup
 */
export const useUpdateTyreMarkup = (options?: {
  onSuccess?: (tyre: TyreResponse, variables: { id: number; markup: number }) => void;
  onError?: (error: any, variables: { id: number; markup: number }) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, markup }: { id: number; markup: number }) => {
      return await updateTyreMarkup(id, markup);
    },
    onSuccess: (tyre, variables) => {
      // Invalidate tyres queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['tyres'] });
      queryClient.invalidateQueries({ queryKey: ['tyres', 'search'] });
      
      options?.onSuccess?.(tyre, variables);
    },
    onError: (error: any, variables) => {
      toastError(
        `Failed to update markup for tyre ID ${variables.id}: ${
          error?.response?.data?.message || error?.message || 'Unknown error'
        }`
      );
      options?.onError?.(error, variables);
    },
  });
};

/**
 * Hook for searching tyres
 */
export const useSearchTyres = (
  searchRequest: TyreSearchRequest,
  params: TyreListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedTyreResponse>({
    queryKey: ['tyres', 'search', searchRequest, params],
    queryFn: async () => {
      return await searchTyres(searchRequest, params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting tyres list
 */
export const useTyres = (
  params: TyreListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedTyreResponse>({
    queryKey: ['tyres', 'list', params],
    queryFn: async () => {
      return await getTyres(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting tyre by ID
 */
export const useTyreById = (
  id: number | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<TyreResponse>({
    queryKey: ['tyres', 'detail', id],
    queryFn: async () => {
      if (!id) throw new Error('Tyre ID is required');
      return await getTyreById(id);
    },
    enabled: options?.enabled !== false && id !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting tyre by item code
 */
export const useTyreByItemCode = (
  itemCode: string | undefined,
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<TyreResponse>({
    queryKey: ['tyres', 'item-code', itemCode],
    queryFn: async () => {
      if (!itemCode) throw new Error('Item code is required');
      return await getTyreByItemCode(itemCode);
    },
    enabled: options?.enabled !== false && itemCode !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting tyres by supplier
 */
export const useTyresBySupplier = (
  supplierId: number | undefined,
  params: TyreListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedTyreResponse>({
    queryKey: ['tyres', 'supplier', supplierId, params],
    queryFn: async () => {
      if (!supplierId) throw new Error('Supplier ID is required');
      return await getTyresBySupplier(supplierId, params);
    },
    enabled: options?.enabled !== false && supplierId !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting tyres by brand
 */
export const useTyresByBrand = (
  brand: string | undefined,
  params: TyreListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedTyreResponse>({
    queryKey: ['tyres', 'brand', brand, params],
    queryFn: async () => {
      if (!brand) throw new Error('Brand is required');
      return await getTyresByBrand(brand, params);
    },
    enabled: options?.enabled !== false && brand !== undefined,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting low stock tyres
 */
export const useLowStockTyres = (
  threshold: number,
  params: TyreListParams = {},
  options?: {
    enabled?: boolean;
  }
) => {
  return useQuery<PaginatedTyreResponse>({
    queryKey: ['tyres', 'low-stock', threshold, params],
    queryFn: async () => {
      return await getLowStockTyres(threshold, params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for creating a new tyre
 */
export const useCreateTyre = (options?: {
  onSuccess?: (tyre: TyreResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tyre: CreateTyreRequest) => {
      return await createTyre(tyre);
    },
    onSuccess: (tyre) => {
      // Invalidate tyres queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['tyres'] });
      queryClient.invalidateQueries({ queryKey: ['tyres', 'search'] });
      
      toastSuccess('Tyre created successfully');
      options?.onSuccess?.(tyre);
    },
    onError: (error: any) => {
      toastError(
        `Failed to create tyre: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for updating a tyre
 */
export const useUpdateTyre = (options?: {
  onSuccess?: (tyre: TyreResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, tyre }: { id: number; tyre: UpdateTyreRequest }) => {
      return await updateTyre(id, tyre);
    },
    onSuccess: (tyre) => {
      // Invalidate tyres queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['tyres'] });
      queryClient.invalidateQueries({ queryKey: ['tyres', 'search'] });
      queryClient.invalidateQueries({ queryKey: ['tyres', 'detail', tyre.id] });
      
      toastSuccess('Tyre updated successfully');
      options?.onSuccess?.(tyre);
    },
    onError: (error: any) => {
      toastError(
        `Failed to update tyre: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for deleting a tyre
 */
export const useDeleteTyre = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return await deleteTyre(id);
    },
    onSuccess: () => {
      // Invalidate tyres queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['tyres'] });
      queryClient.invalidateQueries({ queryKey: ['tyres', 'search'] });
      
      toastSuccess('Tyre deleted successfully');
      options?.onSuccess?.();
    },
    onError: (error: any) => {
      toastError(
        `Failed to delete tyre: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

