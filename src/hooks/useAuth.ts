import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './index';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  logout as logoutAction,
  clearError,
  setAccessToken,
} from '@/store/slices/authSlice';
import { clearAllStorage } from '@/utils/storage';
import { logout as logoutService } from '@/services/authService';
import { toastDismissAll } from '@/utils/toast';

/**
 * Custom hook for authentication management
 * Integrates Redux state with storage utilities
 */
export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, accessToken, isAuthenticated, isLoading, error } = useAppSelector(
    state => state.auth
  );

  const login = useCallback(
    async (credentials: { email: string; password: string }) => {
      try {
        dispatch(loginStart());

        // Simulate API call - replace with actual API call
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        });

        if (!response.ok) {
          throw new Error('Login failed');
        }

        const { user: userData, accessToken } = await response.json();

        // Dispatch success action (this will also store accessToken via authSlice)
        dispatch(loginSuccess({ user: userData, accessToken: accessToken || '' }));

        return { success: true };
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Login failed';
        dispatch(loginFailure(errorMessage));
        return { success: false, error: errorMessage };
      }
    },
    [dispatch]
  );

  const navigate = useNavigate();

  const logoutUser = useCallback(async () => {
    try {
      // Clear all toast notifications
      toastDismissAll();
      
      // Call logout API to blacklist token and revoke refresh token
      await logoutService();
      
      // Clear Redux state
      dispatch(logoutAction());
      
      // Clear all storage (localStorage and sessionStorage)
      clearAllStorage();
      
      // Redirect to login page
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      // Clear all toast notifications even on error
      toastDismissAll();
      
      // Even if API call fails, still clear local state and redirect
      dispatch(logoutAction());
      clearAllStorage();
      navigate('/login', { replace: true });
    }
  }, [dispatch, navigate]);

  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  const checkAuthStatus = useCallback(() => {
    return accessToken !== null && accessToken !== '';
  }, [accessToken]);

  const refreshToken = useCallback(async () => {
    try {
      if (!accessToken) return false;

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const { token: newToken } = await response.json();
      dispatch(setAccessToken(newToken));
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      logoutUser();
      return false;
    }
  }, [accessToken, dispatch, logoutUser]);

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    error,

    // Actions
    login,
    logout: logoutUser,
    clearError: clearAuthError,
    checkAuthStatus,
    refreshToken,
  };
};
