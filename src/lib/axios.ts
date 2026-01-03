/**
 * Axios client configuration for LMS Smart UI
 */

import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { removeToken } from '@/utils/storage';
import { clearAllStorage } from '@/utils/storage';
import { store } from '@/store';
import { setAccessToken } from '@/store/slices/authSlice';
import { toastDismissAll } from '@/utils/toast';

// Base URL configuration
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Create axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important: Send cookies with requests
});

// Flag to prevent retry loop
let isRefreshing = false;
const failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (error?: any) => void;
}> = [];

/**
 * Process queued requests after token refresh
 */
const processQueue = (error: any = null, token: string | null = null): void => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue.length = 0;
};

/**
 * Handle logout: clear storage and redirect to login
 */
const handleLogout = (): void => {
  // Clear all toast notifications
  toastDismissAll();
  
  // Clear all storage (localStorage and sessionStorage)
  clearAllStorage();
  removeToken();

  // Redirect to login page
  window.location.href = '/login';
};

// Request interceptor
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Only add accessToken for private APIs (not /api/public/*)
    const isPublicApi = config.url?.startsWith('/api/public/') ?? false;
    
    if (!isPublicApi && config.headers) {
      // Get accessToken from Redux store
      const state = store.getState();
      const accessToken = state.auth.accessToken;
      
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }

    // Add timestamp to prevent caching for GET requests
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      };
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Response interceptor with refresh token retry logic
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Check if new access token is returned in response header (auto-refresh)
    // Backend returns new token in header: Authorization: Bearer <new_token>
    const newToken = response.headers['authorization']?.replace(/^Bearer\s+/i, '');
    if (newToken) {
      store.dispatch(setAccessToken(newToken));
    }
    return response;
  },
  async (error: any) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle network errors
    if (!error.response) {
      if (error.request) {
        console.error('Network error:', error.message);
      } else {
        console.error('Error:', error.message);
      }
      return Promise.reject(error);
    }

    const { status, data, headers } = error.response;
    const errorCode = headers['x-auth-error'] as string | undefined;
    const errorMessage = headers['x-auth-error-message'] as string | undefined;

    // Handle 401 Unauthorized with refresh token logic
    if (status === 401) {
      // If already retried, logout immediately
      if (originalRequest._retry) {
        console.warn('Request retry failed - logging out');
        handleLogout();
        return Promise.reject(error);
      }

      // TOKEN_EXPIRED: Backend has automatically refreshed token, just retry the request
      if (errorCode === 'TOKEN_EXPIRED') {
        if (isRefreshing) {
          // Token is being refreshed, queue this request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(() => {
              return axiosInstance(originalRequest);
            })
            .catch(err => {
              return Promise.reject(err);
            });
        }

        // Mark request as retried
        originalRequest._retry = true;
        isRefreshing = true;

        try {
          // Wait a bit for backend to finish refreshing token
          await new Promise(resolve => setTimeout(resolve, 100));

          // Process queued requests
          processQueue(null, null);

          // Retry original request with new cookie
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          handleLogout();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
      // REFRESH_TOKEN_EXPIRED: Refresh token expired - logout immediately
      else if (errorCode === 'REFRESH_TOKEN_EXPIRED') {
        console.warn('Refresh token expired - logging out', errorMessage);
        handleLogout();
        return Promise.reject(error);
      }
      // TOKEN_BLACKLISTED: Token was blacklisted (logout) - logout immediately
      else if (errorCode === 'TOKEN_BLACKLISTED') {
        console.warn('Token blacklisted - logging out', errorMessage);
        handleLogout();
        return Promise.reject(error);
      }
      // TOKEN_INVALID: Token format invalid - logout immediately
      else if (errorCode === 'TOKEN_INVALID') {
        console.warn('Token invalid - logging out', errorMessage);
        handleLogout();
        return Promise.reject(error);
      }
      // Other 401 errors - logout
      else {
        console.warn('Unauthorized - logging out', errorMessage || data?.message);
        handleLogout();
        return Promise.reject(error);
      }
    }

    // Handle other error status codes
      switch (status) {
        case 403:
          // Forbidden - show access denied message
        console.error('Access denied:', data?.message || errorMessage);
          break;
        case 404:
          // Not found
        console.error('Resource not found:', data?.message || errorMessage);
          break;
        case 429:
          // Too many requests
        console.error('Too many requests:', data?.message || errorMessage);
          break;
        case 500:
          // Server error
        console.error('Server error:', data?.message || errorMessage);
          break;
        default:
        console.error('API Error:', data?.message || errorMessage || 'Unknown error');
    }

    return Promise.reject(error);
  }
);

// API response wrapper
export interface ApiResponse<T = any> {
  data: T;
  message: string;
  success: boolean;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
  };
}

// Generic API methods
export const api = {
  get: <T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> => axiosInstance.get(url, config),

  post: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> =>
    axiosInstance.post(url, data, config),

  put: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> =>
    axiosInstance.put(url, data, config),

  patch: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> =>
    axiosInstance.patch(url, data, config),

  delete: <T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> =>
    axiosInstance.delete(url, config),
};

export default axiosInstance;
