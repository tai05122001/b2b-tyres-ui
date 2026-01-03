import { toast } from 'react-toastify';

type ToastId = string | number;

/**
 * Toast options type
 * Extracted from react-toastify toast function parameters
 */
export type ToastOptions = Parameters<typeof toast.success>[1];

/**
 * Toast notification utility functions
 * Wrapper around react-toastify for consistent usage
 */

/**
 * Default toast options
 */
const defaultOptions: ToastOptions = {
  position: 'top-right',
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  theme: 'light',
};

/**
 * Show success toast notification
 * @param message - Success message
 * @param options - Optional toast options
 * @returns Toast ID
 */
export const toastSuccess = (message: string, options?: ToastOptions): ToastId => {
  return toast.success(message, {
    ...defaultOptions,
    ...options,
  });
};

/**
 * Show error toast notification
 * @param message - Error message
 * @param options - Optional toast options
 * @returns Toast ID
 */
export const toastError = (message: string, options?: ToastOptions): ToastId => {
  return toast.error(message, {
    ...defaultOptions,
    autoClose: 6000, // Error messages stay longer
    ...options,
  });
};

/**
 * Show warning toast notification
 * @param message - Warning message
 * @param options - Optional toast options
 * @returns Toast ID
 */
export const toastWarning = (message: string, options?: ToastOptions): ToastId => {
  return toast.warning(message, {
    ...defaultOptions,
    autoClose: 5500,
    ...options,
  });
};

/**
 * Show info toast notification
 * @param message - Info message
 * @param options - Optional toast options
 * @returns Toast ID
 */
export const toastInfo = (message: string, options?: ToastOptions): ToastId => {
  return toast.info(message, {
    ...defaultOptions,
    ...options,
  });
};

/**
 * Show default toast notification
 * @param message - Message
 * @param options - Optional toast options
 * @returns Toast ID
 */
export const toastDefault = (message: string, options?: ToastOptions): ToastId => {
  return toast(message, {
    ...defaultOptions,
    ...options,
  });
};

/**
 * Dismiss a specific toast
 * @param toastId - Toast ID to dismiss
 */
export const toastDismiss = (toastId?: ToastId): void => {
  toast.dismiss(toastId);
};

/**
 * Dismiss all toasts
 */
export const toastDismissAll = (): void => {
  toast.dismiss();
};

/**
 * Promise toast - Show loading toast that resolves/rejects
 * @param promise - Promise to track
 * @param messages - Success and error messages
 * @param options - Optional toast options
 */
export const toastPromise = <T>(
  promise: Promise<T>,
  messages: {
    pending?: string;
    success: string | ((data: T) => string);
    error: string | ((error: any) => string);
  },
  options?: ToastOptions
): Promise<T> => {
  return toast.promise(promise, messages as any, {
    ...defaultOptions,
    ...options,
  }) as Promise<T>;
};

