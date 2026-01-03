import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getUnreadCount,
  getNotifications,
  getNotificationsByOrderId,
  getNotificationById,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type NotificationListParams,
  type PaginatedNotificationResponse,
  type NotificationResponse,
  type UnreadCountResponse,
} from '@/services/notificationService';
import { toastSuccess, toastError } from '@/utils/toast';

/**
 * Hook for getting unread count
 */
export const useUnreadCount = (options?: { enabled?: boolean }) => {
  return useQuery<UnreadCountResponse>({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      return await getUnreadCount();
    },
    enabled: options?.enabled !== false,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

/**
 * Hook for getting notifications list
 */
export const useNotifications = (
  params: NotificationListParams = {},
  options?: { enabled?: boolean }
) => {
  return useQuery<PaginatedNotificationResponse>({
    queryKey: ['notifications', 'list', params],
    queryFn: async () => {
      return await getNotifications(params);
    },
    enabled: options?.enabled !== false,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting notifications by order ID
 */
export const useNotificationsByOrderId = (
  orderId: number,
  params: NotificationListParams = {},
  options?: { enabled?: boolean }
) => {
  return useQuery<PaginatedNotificationResponse>({
    queryKey: ['notifications', 'order', orderId, params],
    queryFn: async () => {
      return await getNotificationsByOrderId(orderId, params);
    },
    enabled: options?.enabled !== false && !!orderId,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook for getting notification by ID
 */
export const useNotificationById = (id: number, options?: { enabled?: boolean }) => {
  return useQuery<NotificationResponse>({
    queryKey: ['notifications', 'detail', id],
    queryFn: async () => {
      return await getNotificationById(id);
    },
    enabled: options?.enabled !== false && !!id,
  });
};

/**
 * Hook for marking notification as read
 */
export const useMarkNotificationAsRead = (options?: {
  onSuccess?: (notification: NotificationResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return await markNotificationAsRead(id);
    },
    onSuccess: (notification) => {
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      options?.onSuccess?.(notification);
    },
    onError: (error: any) => {
      toastError(
        `Failed to mark notification as read: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

/**
 * Hook for marking all notifications as read
 */
export const useMarkAllNotificationsAsRead = (options?: {
  onSuccess?: (response: UnreadCountResponse) => void;
  onError?: (error: any) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return await markAllNotificationsAsRead();
    },
    onSuccess: (response) => {
      toastSuccess('All notifications marked as read');
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      options?.onSuccess?.(response);
    },
    onError: (error: any) => {
      toastError(
        `Failed to mark all notifications as read: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
      options?.onError?.(error);
    },
  });
};

