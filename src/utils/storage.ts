/**
 * Storage utility functions for LMS Smart UI
 * Integrated with Redux Persist for state management
 */

import { persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import createWebStorage from 'redux-persist/lib/storage/createWebStorage';

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'lms_auth_token',
  USER_DATA: 'lms_user_data',
  REDUX_STORE: 'persist:root',
  REDUX_STORE_SESSION: 'persist:session',
} as const;

// Redux Persist configurations
export const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // Only persist auth state in localStorage
};

const sessionStorage = createWebStorage('session');

export const sessionPersistConfig = {
  key: 'session',
  storage: sessionStorage,
  whitelist: ['ui'], // Persist UI state in session storage
};

// Combined persist config for selective persistence
export const selectivePersistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // Auth state in localStorage
  transforms: [], // Can add transforms here if needed
};

/**
 * Get authentication token from localStorage
 * @returns Token string or null
 */
export const getToken = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

/**
 * Set authentication token in localStorage
 * @param token - Token to store
 */
export const setToken = (token: string): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  } catch (error) {
    console.error('Error setting token:', error);
  }
};

/**
 * Remove authentication token from localStorage
 */
export const removeToken = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  } catch (error) {
    console.error('Error removing token:', error);
  }
};

/**
 * Save data to localStorage
 * @param key - Storage key
 * @param value - Value to store
 */
export const saveToLocalStorage = (key: string, value: any): void => {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

/**
 * Get data from localStorage
 * @param key - Storage key
 * @returns Parsed data or null
 */
export const getFromLocalStorage = <T = any>(key: string): T | null => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error('Error getting from localStorage:', error);
    return null;
  }
};

/**
 * Remove data from localStorage
 * @param key - Storage key
 */
export const removeFromLocalStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing from localStorage:', error);
  }
};

/**
 * Clear all authentication data
 * Note: This should be used with Redux actions instead of direct storage manipulation
 * @deprecated Use Redux actions (logout) instead
 */
export const clearAuth = (): void => {
  removeToken();
  removeFromLocalStorage(STORAGE_KEYS.USER_DATA);
};

/**
 * Save user data to localStorage
 * @param userData - User data to save
 * @deprecated Use Redux actions instead
 */
export const saveUserData = (userData: any): void => {
  saveToLocalStorage(STORAGE_KEYS.USER_DATA, userData);
};

/**
 * Get user data from localStorage
 * @returns User data or null
 * @deprecated Use Redux selectors instead
 */
export const getUserData = (): any => {
  return getFromLocalStorage(STORAGE_KEYS.USER_DATA);
};

/**
 * Check if user is authenticated
 * @returns True if user has valid token
 */
export const isAuthenticated = (): boolean => {
  const token = getToken();
  return token !== null && token !== '';
};

/**
 * Get session storage data
 * @param key - Storage key
 * @returns Data or null
 */
export const getFromSessionStorage = <T = any>(key: string): T | null => {
  try {
    const item = window.sessionStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error('Error getting from sessionStorage:', error);
    return null;
  }
};

/**
 * Save data to session storage
 * @param key - Storage key
 * @param value - Value to store
 */
export const saveToSessionStorage = (key: string, value: any): void => {
  try {
    const serializedValue = JSON.stringify(value);
    window.sessionStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error('Error saving to sessionStorage:', error);
  }
};

/**
 * Remove data from session storage
 * @param key - Storage key
 */
export const removeFromSessionStorage = (key: string): void => {
  try {
    window.sessionStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing from sessionStorage:', error);
  }
};

/**
 * Clear all storage (localStorage and sessionStorage)
 */
export const clearAllStorage = (): void => {
  try {
    localStorage.clear();
    // Clear session storage manually since it doesn't have clear method
    Object.keys(window.sessionStorage).forEach(key => {
      window.sessionStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
};

/**
 * Get storage size information
 * @returns Storage size info
 */
export const getStorageInfo = (): {
  localStorage: {
    used: number;
    available: number;
    total: number;
  };
  sessionStorage: {
    used: number;
    available: number;
    total: number;
  };
} => {
  const getStorageSize = (storage: any) => {
    let used = 0;
    try {
      for (const key in storage) {
        if (Object.prototype.hasOwnProperty.call(storage, key)) {
          const value = storage.getItem(key);
          used += (value?.length || 0) + key.length;
        }
      }
    } catch (error) {
      console.error('Error calculating storage size:', error);
    }
    return used;
  };

  const localStorageUsed = getStorageSize(localStorage);
  const sessionStorageUsed = getStorageSize(window.sessionStorage);

  // Approximate limits (browsers typically limit to ~5-10MB)
  const estimatedLimit = 5 * 1024 * 1024; // 5MB

  return {
    localStorage: {
      used: localStorageUsed,
      available: estimatedLimit - localStorageUsed,
      total: estimatedLimit,
    },
    sessionStorage: {
      used: sessionStorageUsed,
      available: estimatedLimit - sessionStorageUsed,
      total: estimatedLimit,
    },
  };
};

/**
 * Check if storage quota is exceeded
 * @returns True if storage is near quota limit
 */
export const isStorageQuotaExceeded = (): boolean => {
  try {
    const info = getStorageInfo();
    const threshold = 0.9; // 90% threshold

    return (
      info.localStorage.used / info.localStorage.total > threshold ||
      info.sessionStorage.used / info.sessionStorage.total > threshold
    );
  } catch (error) {
    return false;
  }
};

// Redux Persist utility functions

/**
 * Create a persist reducer with custom configuration
 * @param reducer - Redux reducer
 * @param config - Persist configuration
 * @returns Persisted reducer
 */
export const createPersistReducer = (reducer: any, config: any) => {
  return persistReducer(config, reducer);
};

/**
 * Get Redux Persist state from storage
 * @param key - Persist key
 * @returns Persisted state or null
 */
export const getPersistedState = <T = any>(key: string): T | null => {
  try {
    const item = localStorage.getItem(`persist:${key}`);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error('Error getting persisted state:', error);
    return null;
  }
};

/**
 * Clear Redux Persist state
 * @param key - Persist key
 */
export const clearPersistedState = (key: string): void => {
  try {
    localStorage.removeItem(`persist:${key}`);
  } catch (error) {
    console.error('Error clearing persisted state:', error);
  }
};

/**
 * Clear all Redux Persist states
 */
export const clearAllPersistedStates = (): void => {
  try {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('persist:')) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error clearing all persisted states:', error);
  }
};

/**
 * Check if Redux Persist state exists
 * @param key - Persist key
 * @returns True if state exists
 */
export const hasPersistedState = (key: string): boolean => {
  return localStorage.getItem(`persist:${key}`) !== null;
};

/**
 * Get storage usage for Redux Persist
 * @returns Storage usage information
 */
export const getPersistStorageUsage = (): {
  total: number;
  byKey: Record<string, number>;
} => {
  const usage: Record<string, number> = {};
  let total = 0;

  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('persist:')) {
      const size = localStorage.getItem(key)?.length || 0;
      usage[key] = size;
      total += size;
    }
  });

  return { total, byKey: usage };
};
