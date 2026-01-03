import { api } from '@/lib/axios';
import { extractPaginationFromHeaders } from '@/utils/pagination';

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
 * Notification Type
 */
export type NotificationType =
  | 'ORDER_CREATED'
  | 'ORDER_SENT'
  | 'ORDER_STATUS_CHANGED'
  | 'ORDER_UPDATED'
  | 'ORDER_RESPONSE_RECEIVED'
  | 'ORDER_EXPIRED'
  | 'ORDER_ITEM_ACCEPTED'
  | 'ORDER_ITEM_REJECTED'
  | 'ORDER_ITEM_NEGOTIATING';

/**
 * Notification Response interface
 */
export interface NotificationResponse {
  id: number;
  orderId: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata: string | null;
  createdDate: string;
  lastModifiedDate: string;
  readAt: string | null;
}

/**
 * Notification Broadcast Response (from WebSocket)
 */
export interface NotificationBroadcastResponse {
  notification: NotificationResponse;
  unreadCount: number;
  recentNotifications: NotificationResponse[];
}

/**
 * Unread Count Response
 */
export interface UnreadCountResponse {
  unreadCount: number;
}

/**
 * Notification List Parameters
 */
export interface NotificationListParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  isRead?: boolean | null;
}

/**
 * Paginated Notification Response
 */
export interface PaginatedNotificationResponse {
  data: NotificationResponse[];
  pagination: {
    totalRecords: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * Get unread count
 */
export const getUnreadCount = async (): Promise<UnreadCountResponse> => {
  const response = await api.get<UnreadCountResponse>(
    '/api/private/notifications/unread-count'
  );
  return extractResponseData<UnreadCountResponse>(response.data);
};

/**
 * Get all notifications with pagination
 */
export const getNotifications = async (
  params: NotificationListParams = {}
): Promise<PaginatedNotificationResponse> => {
  const { page = 0, size = 20, sortBy = 'createdDate', sortDir = 'DESC', isRead } = params;
  const response = await api.get<NotificationResponse[]>('/api/private/notifications', {
    params: {
      page,
      size,
      sortBy,
      sortDir,
      ...(isRead !== undefined && isRead !== null ? { isRead } : {}),
    },
  });
  const pagination = extractPaginationFromHeaders(response);
  const notificationsData = extractResponseData<NotificationResponse[]>(response.data);
  return {
    data: notificationsData,
    pagination,
  };
};

/**
 * Get notifications by order ID
 */
export const getNotificationsByOrderId = async (
  orderId: number,
  params: NotificationListParams = {}
): Promise<PaginatedNotificationResponse> => {
  const { page = 0, size = 20, sortBy = 'createdDate', sortDir = 'DESC', isRead } = params;
  const response = await api.get<NotificationResponse[]>(
    `/api/private/notifications/order/${orderId}`,
    {
      params: {
        page,
        size,
        sortBy,
        sortDir,
        ...(isRead !== undefined && isRead !== null ? { isRead } : {}),
      },
    }
  );
  const pagination = extractPaginationFromHeaders(response);
  const notificationsData = extractResponseData<NotificationResponse[]>(response.data);
  return {
    data: notificationsData,
    pagination,
  };
};

/**
 * Get notification by ID
 */
export const getNotificationById = async (id: number): Promise<NotificationResponse> => {
  const response = await api.get<NotificationResponse>(`/api/private/notifications/${id}`);
  return extractResponseData<NotificationResponse>(response.data);
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (id: number): Promise<NotificationResponse> => {
  const response = await api.put<NotificationResponse>(
    `/api/private/notifications/${id}/read`
  );
  return extractResponseData<NotificationResponse>(response.data);
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async (): Promise<UnreadCountResponse> => {
  const response = await api.put<UnreadCountResponse>('/api/private/notifications/read-all');
  return extractResponseData<UnreadCountResponse>(response.data);
};

