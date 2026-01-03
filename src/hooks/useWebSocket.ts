import * as React from 'react';
import { useAppSelector } from '@/hooks';
import { useQueryClient } from '@tanstack/react-query';
import websocketService from '@/services/websocketService';
import type {
  NotificationResponse,
  NotificationBroadcastResponse,
} from '@/services/notificationService';

/**
 * Hook for WebSocket connection and notifications
 */
export const useWebSocket = (options?: {
  onNotificationReceived?: (broadcastResponse: NotificationBroadcastResponse) => void;
  autoConnect?: boolean;
}) => {
  const { autoConnect = true } = options || {};
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = React.useState(false);
  const [notifications, setNotifications] = React.useState<NotificationResponse[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [error, setError] = React.useState<Error | null>(null);

  // Handle notification received
  const handleNotificationReceived = React.useCallback(
    (broadcastResponse: NotificationBroadcastResponse) => {
      const { notification, unreadCount: newUnreadCount, recentNotifications } =
        broadcastResponse;

      // Update unread count from WebSocket message
      setUnreadCount(newUnreadCount);

      // Update notifications list with recent notifications from server
      // This ensures we have the latest 10 notifications, sorted correctly
      setNotifications(recentNotifications);

      // Invalidate React Query cache to refresh data
      queryClient.invalidateQueries({ queryKey: ['notifications'] });

      // Call custom callback if provided
      if (options?.onNotificationReceived) {
        options.onNotificationReceived(broadcastResponse);
      }

      // Show browser notification if permission granted
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        // eslint-disable-next-line no-new
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          tag: `notification-${notification.id}`,
        });
      }
    },
    [options, queryClient]
  );

  // Connect to WebSocket
  const connect = React.useCallback(() => {
    if (!accessToken || !isAuthenticated) {
      console.warn('WebSocket: Cannot connect - user not authenticated');
      return;
    }

    websocketService.connect(
      handleNotificationReceived,
      () => {
        setIsConnected(true);
        setError(null);
      },
      () => {
        setIsConnected(false);
      },
      (err) => {
        setError(err instanceof Error ? err : new Error(String(err)));
        setIsConnected(false);
      }
    );
  }, [accessToken, isAuthenticated, handleNotificationReceived]);

  // Disconnect from WebSocket
  const disconnect = React.useCallback(() => {
    websocketService.disconnect();
    setIsConnected(false);
  }, []);

  // Reconnect to WebSocket
  const reconnect = React.useCallback(() => {
    websocketService.reconnect(
      handleNotificationReceived,
      () => {
        setIsConnected(true);
        setError(null);
      },
      () => {
        setIsConnected(false);
      },
      (err) => {
        setError(err instanceof Error ? err : new Error(String(err)));
        setIsConnected(false);
      }
    );
  }, [handleNotificationReceived]);

  // Request browser notification permission
  React.useEffect(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch((err) => {
        console.error('Error requesting notification permission:', err);
      });
    }
  }, []);

  // Auto connect when authenticated
  React.useEffect(() => {
    // Only connect if all conditions are met
    if (!autoConnect) {
      return;
    }

    if (!isAuthenticated || !accessToken) {
      // If not authenticated, ensure we're disconnected
      if (websocketService.isConnected()) {
        websocketService.disconnect();
        setIsConnected(false);
      }
      return;
    }

    // Connect when authenticated and have access token
    // Use a small delay to ensure Redux persist has hydrated
    const connectTimer = setTimeout(() => {
      // Double-check accessToken is still available and not already connected
      if (isAuthenticated && accessToken && !websocketService.isConnected()) {
        websocketService.connect(
          handleNotificationReceived,
          () => {
            setIsConnected(true);
            setError(null);
          },
          () => {
            setIsConnected(false);
          },
          (err) => {
            setError(err instanceof Error ? err : new Error(String(err)));
            setIsConnected(false);
          }
        );
      }
    }, 200); // Small delay to ensure Redux persist has hydrated

    // Cleanup on unmount or when auth changes
    return () => {
      clearTimeout(connectTimer);
      // Only disconnect if we're actually disconnected from auth
      if (!isAuthenticated || !accessToken) {
        if (websocketService.isConnected()) {
          websocketService.disconnect();
          setIsConnected(false);
        }
      }
    };
  }, [autoConnect, isAuthenticated, accessToken, handleNotificationReceived]);

  return {
    // State
    isConnected,
    notifications,
    unreadCount,
    error,

    // Actions
    connect,
    disconnect,
    reconnect,
  };
};

