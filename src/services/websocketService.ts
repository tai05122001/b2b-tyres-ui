import { Client, type IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { store } from '@/store';
import type {
  NotificationResponse,
  NotificationBroadcastResponse,
} from '@/services/notificationService';

/**
 * Type alias for backward compatibility
 */
export type WebSocketNotification = NotificationResponse;

/**
 * WebSocket service for real-time notifications
 */
class WebSocketService {
  private client: Client | null = null;
  private readonly subscriptions: Map<string, any> = new Map();
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private readonly baseUrl: string;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isManuallyDisconnected = false;
  private isConnecting = false; // Flag to prevent multiple simultaneous connection attempts
  private lastErrorTime = 0; // Track last error time to prevent spam
  private readonly minErrorInterval = 10000; // Minimum 10 seconds between error retries
  private callbacks: {
    onNotificationReceived?: (broadcastResponse: NotificationBroadcastResponse) => void;
    onConnect?: () => void;
    onDisconnect?: () => void;
    onError?: (error: any) => void;
  } = {};

  constructor() {
    // Get base URL from environment or default
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
  }

  /**
   * Connect to WebSocket server
   * @param onNotificationReceived - Callback when notification broadcast is received
   * @param onConnect - Optional callback when connected
   * @param onDisconnect - Optional callback when disconnected
   * @param onError - Optional callback when error occurs
   */
  connect(
    onNotificationReceived?: (broadcastResponse: NotificationBroadcastResponse) => void,
    onConnect?: () => void,
    onDisconnect?: () => void,
    onError?: (error: any) => void
  ): void {
    // Store callbacks for reconnection
    this.callbacks = {
      onNotificationReceived,
      onConnect,
      onDisconnect,
      onError,
    };

    // If already connected, don't reconnect
    if (this.client?.connected) {
      console.log('WebSocket: Already connected');
      return;
    }

    // If already connecting, don't start another connection attempt
    if (this.isConnecting) {
      console.log('WebSocket: Already connecting, skipping duplicate attempt');
      return;
    }

    // Check if we're retrying too soon after an error
    const timeSinceLastError = Date.now() - this.lastErrorTime;
    if (this.lastErrorTime > 0 && timeSinceLastError < this.minErrorInterval) {
      const remainingTime = Math.ceil((this.minErrorInterval - timeSinceLastError) / 1000);
      console.log(`WebSocket: Too soon to retry after error. Waiting ${remainingTime}s...`);
      return;
    }

    // Clear any existing reconnect timer
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    // If manually disconnected, don't auto-reconnect
    if (this.isManuallyDisconnected) {
      console.log('WebSocket: Manually disconnected, not reconnecting');
      return;
    }

    // Reset manual disconnect flag if we're trying to connect again
    // This allows reconnection after manual disconnect if explicitly called
    this.isManuallyDisconnected = false;

    // Mark as connecting
    this.isConnecting = true;

    // Disconnect existing connection if any (but not manually)
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }

    // Get access token from Redux store
    const state = store.getState();
    const accessToken = state.auth.accessToken;

    if (!accessToken) {
      console.warn('WebSocket: No access token available, cannot connect');
      if (onError) {
        onError(new Error('No access token available'));
      }
      return;
    }

    // Create SockJS connection
    const socket = new SockJS(`${this.baseUrl}/ws`);

    // Create STOMP client with auto-reconnect DISABLED (we handle it manually)
    this.client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 0, // Disable auto-reconnect, we handle it manually
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0; // Reset on successful connection
        this.isConnecting = false; // Reset connecting flag
        this.lastErrorTime = 0; // Reset error time

        // Subscribe to notifications topic
        if (this.client) {
          const subscription = this.client.subscribe(
            '/topic/notifications',
            (message: IMessage) => {
              try {
                const broadcastResponse = JSON.parse(
                  message.body
                ) as NotificationBroadcastResponse;
                console.log('Received notification broadcast:', broadcastResponse);

                if (this.callbacks.onNotificationReceived) {
                  this.callbacks.onNotificationReceived(broadcastResponse);
                }
              } catch (error) {
                console.error('Error parsing notification:', error);
              }
            }
          );

          this.subscriptions.set('/topic/notifications', subscription);
        }

        if (this.callbacks.onConnect) {
          this.callbacks.onConnect();
        }
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected');
        this.subscriptions.clear();
        this.isConnecting = false; // Reset connecting flag

        if (this.callbacks.onDisconnect) {
          this.callbacks.onDisconnect();
        }

        // Only attempt reconnect if not manually disconnected and haven't exceeded max attempts
        if (!this.isManuallyDisconnected && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          
          // Exponential backoff: 5s, 10s, 20s, 40s, 80s
          const delay = Math.min(5000 * Math.pow(2, this.reconnectAttempts - 1), 80000);
          
          console.log(
            `Attempting to reconnect WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms...`
          );
          
          this.reconnectTimer = setTimeout(() => {
            if (!this.isManuallyDisconnected && this.reconnectAttempts <= this.maxReconnectAttempts) {
              this.connect(
                this.callbacks.onNotificationReceived,
                this.callbacks.onConnect,
                this.callbacks.onDisconnect,
                this.callbacks.onError
              );
            }
          }, delay);
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('WebSocket: Max reconnect attempts reached. Stopping reconnection.');
          this.isConnecting = false;
          if (this.callbacks.onError) {
            this.callbacks.onError(new Error('Max reconnect attempts reached'));
          }
        }
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame);
        this.isConnecting = false; // Reset connecting flag on error
        this.lastErrorTime = Date.now(); // Record error time
        
        // Don't retry immediately on STOMP error, let onDisconnect handle it
        if (this.callbacks.onError) {
          this.callbacks.onError(frame);
        }
      },
      onWebSocketError: (event) => {
        console.error('WebSocket error:', event);
        this.isConnecting = false; // Reset connecting flag on error
        this.lastErrorTime = Date.now(); // Record error time to prevent spam
        
        // Clear any pending reconnect timer to prevent immediate retry
        if (this.reconnectTimer) {
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
        
        // Only retry if we haven't exceeded max attempts and enough time has passed
        if (!this.isManuallyDisconnected && this.reconnectAttempts < this.maxReconnectAttempts) {
          // Wait at least minErrorInterval before retrying
          const delay = Math.max(
            this.minErrorInterval - (Date.now() - this.lastErrorTime),
            Math.min(5000 * Math.pow(2, this.reconnectAttempts), 80000)
          );
          
          this.reconnectAttempts++;
          console.log(
            `WebSocket error occurred. Will retry (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${Math.ceil(delay / 1000)}s...`
          );
          
          this.reconnectTimer = setTimeout(() => {
            if (!this.isManuallyDisconnected && this.reconnectAttempts <= this.maxReconnectAttempts) {
              this.connect(
                this.callbacks.onNotificationReceived,
                this.callbacks.onConnect,
                this.callbacks.onDisconnect,
                this.callbacks.onError
              );
            }
          }, delay);
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('WebSocket: Max reconnect attempts reached after error. Stopping reconnection.');
        }
        
        if (this.callbacks.onError) {
          this.callbacks.onError(event);
        }
      },
    });

    // Add authorization header via connect headers
    // Note: WebSocket doesn't support custom headers in all browsers
    // Token is typically passed via query parameter or connect message
    this.client.configure({
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // Activate client
    this.client.activate();
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    // Mark as manually disconnected to prevent auto-reconnect
    this.isManuallyDisconnected = true;

    // Clear reconnect timer
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    // Reset connecting flag
    this.isConnecting = false;

    if (this.client) {
      // Unsubscribe all
      this.subscriptions.forEach((subscription) => {
        subscription.unsubscribe();
      });
      this.subscriptions.clear();

      // Deactivate client
      this.client.deactivate();
      this.client = null;
    }
    
    // Reset state
    this.reconnectAttempts = 0;
    this.lastErrorTime = 0;
    this.callbacks = {};
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.client?.connected ?? false;
  }

  /**
   * Reconnect to WebSocket server
   */
  reconnect(
    onNotificationReceived?: (broadcastResponse: NotificationBroadcastResponse) => void,
    onConnect?: () => void,
    onDisconnect?: () => void,
    onError?: (error: any) => void
  ): void {
    // Reset manual disconnect flag to allow reconnection
    this.isManuallyDisconnected = false;
    this.reconnectAttempts = 0;
    
    // Disconnect first
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
    
    // Clear reconnect timer
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    // Connect again
    this.connect(onNotificationReceived, onConnect, onDisconnect, onError);
  }
}

// Export singleton instance
export default new WebSocketService();

