/**
 * Test Service - Example implementation with React Query
 * This demonstrates how to use React Query with axios for API calls
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, type PaginatedResponse } from '@/lib/axios';

// Types for test data
export interface TestItem {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  updatedAt: string;
}

export interface CreateTestItemRequest {
  title: string;
  description: string;
}

export interface UpdateTestItemRequest {
  id: string;
  title?: string;
  description?: string;
  status?: 'active' | 'inactive' | 'pending';
}

export interface TestItemFilters {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

// API endpoints
const ENDPOINTS = {
  TESTS: '/tests',
  TEST_BY_ID: (id: string) => `/tests/${id}`,
} as const;

// Query hooks for fetching data

/**
 * Hook to fetch all test items with pagination and filters
 */
export const useTestItems = (filters: TestItemFilters = {}) => {
  return useQuery({
    queryKey: ['tests', 'list', filters],
    queryFn: async (): Promise<PaginatedResponse<TestItem>> => {
      const response = await api.get<PaginatedResponse<TestItem>>(
        ENDPOINTS.TESTS,
        {
          params: filters,
        }
      );
      return response.data.data;
    },
    // Keep previous data while fetching new data
    placeholderData: previousData => previousData,
  });
};

/**
 * Hook to fetch a single test item by ID
 */
export const useTestItem = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['tests', 'detail', id],
    queryFn: async (): Promise<TestItem> => {
      const response = await api.get<TestItem>(ENDPOINTS.TEST_BY_ID(id));
      return response.data.data;
    },
    enabled: enabled && !!id,
    // Cache for 10 minutes
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to fetch test items for a specific status
 */
export const useTestItemsByStatus = (status: string) => {
  return useQuery({
    queryKey: ['tests', 'by-status', status],
    queryFn: async (): Promise<TestItem[]> => {
      const response = await api.get<TestItem[]>(ENDPOINTS.TESTS, {
        params: { status },
      });
      return response.data.data;
    },
    // Only fetch if status is provided
    enabled: !!status,
  });
};

// Mutation hooks for data modification

/**
 * Hook to create a new test item
 */
export const useCreateTestItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTestItemRequest): Promise<TestItem> => {
      const response = await api.post<TestItem>(ENDPOINTS.TESTS, data);
      return response.data.data;
    },
    onSuccess: newItem => {
      // Invalidate and refetch test items list
      queryClient.invalidateQueries({ queryKey: ['tests', 'list'] });

      // Optimistically update the cache
      queryClient.setQueryData(['tests', 'detail', newItem.id], newItem);

      // Add to existing lists if they exist
      queryClient.setQueriesData(
        { queryKey: ['tests', 'list'] },
        (oldData: PaginatedResponse<TestItem> | undefined) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            data: [newItem, ...oldData.data],
            pagination: {
              ...oldData.pagination,
              totalRecords: oldData.pagination.totalRecords + 1,
            },
          };
        }
      );
    },
    onError: error => {
      console.error('Failed to create test item:', error);
    },
  });
};

/**
 * Hook to update an existing test item
 */
export const useUpdateTestItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: UpdateTestItemRequest): Promise<TestItem> => {
      const response = await api.put<TestItem>(ENDPOINTS.TEST_BY_ID(id), data);
      return response.data.data;
    },
    onSuccess: updatedItem => {
      // Update the specific item in cache
      queryClient.setQueryData(
        ['tests', 'detail', updatedItem.id],
        updatedItem
      );

      // Invalidate list queries to refetch
      queryClient.invalidateQueries({ queryKey: ['tests', 'list'] });

      // Update item in existing lists
      queryClient.setQueriesData(
        { queryKey: ['tests', 'list'] },
        (oldData: PaginatedResponse<TestItem> | undefined) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            data: oldData.data.map(item =>
              item.id === updatedItem.id ? updatedItem : item
            ),
          };
        }
      );
    },
    onError: error => {
      console.error('Failed to update test item:', error);
    },
  });
};

/**
 * Hook to delete a test item
 */
export const useDeleteTestItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await api.delete(ENDPOINTS.TEST_BY_ID(id));
    },
    onSuccess: (_, deletedId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: ['tests', 'detail', deletedId] });

      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: ['tests', 'list'] });

      // Remove from existing lists
      queryClient.setQueriesData(
        { queryKey: ['tests', 'list'] },
        (oldData: PaginatedResponse<TestItem> | undefined) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            data: oldData.data.filter(item => item.id !== deletedId),
            pagination: {
              ...oldData.pagination,
              totalRecords: oldData.pagination.totalRecords - 1,
            },
          };
        }
      );
    },
    onError: error => {
      console.error('Failed to delete test item:', error);
    },
  });
};

/**
 * Hook to toggle test item status
 */
export const useToggleTestItemStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: 'active' | 'inactive';
    }): Promise<TestItem> => {
      const response = await api.patch<TestItem>(ENDPOINTS.TEST_BY_ID(id), {
        status,
      });
      return response.data.data;
    },
    onSuccess: updatedItem => {
      // Update cache
      queryClient.setQueryData(
        ['tests', 'detail', updatedItem.id],
        updatedItem
      );

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['tests', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['tests', 'by-status'] });
    },
  });
};

// Utility hooks

/**
 * Hook to prefetch a test item
 */
export const usePrefetchTestItem = () => {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: ['tests', 'detail', id],
      queryFn: async (): Promise<TestItem> => {
        const response = await api.get<TestItem>(ENDPOINTS.TEST_BY_ID(id));
        return response.data.data;
      },
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };
};

/**
 * Hook to get cached test item without fetching
 */
export const useCachedTestItem = (id: string) => {
  const queryClient = useQueryClient();

  return queryClient.getQueryData<TestItem>(['tests', 'detail', id]);
};

// Example usage in component:
/*
const TestComponent = () => {
  // Fetch test items with filters
  const { data: testItems, isLoading, error } = useTestItems({
    status: 'active',
    page: 1,
    pageSize: 10,
  });

  // Fetch single item
  const { data: testItem } = useTestItem('test-id');

  // Mutations
  const createMutation = useCreateTestItem();
  const updateMutation = useUpdateTestItem();
  const deleteMutation = useDeleteTestItem();

  const handleCreate = () => {
    createMutation.mutate({
      title: 'New Test',
      description: 'Test description',
    });
  };

  const handleUpdate = (id: string) => {
    updateMutation.mutate({
      id,
      title: 'Updated Title',
    });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {testItems?.data.map((item) => (
        <div key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <button onClick={() => handleUpdate(item.id)}>Update</button>
          <button onClick={() => handleDelete(item.id)}>Delete</button>
        </div>
      ))}
      <button onClick={handleCreate}>Create New</button>
    </div>
  );
};
*/
