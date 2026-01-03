/**
 * Validation utility functions for LMS Smart UI
 */

/**
 * Validate email format
 * @param email - Email string to validate
 * @returns True if email is valid
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param password - Password to validate
 * @returns Validation result object
 */
export const validatePassword = (
  password: string
): {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong';
} => {
  const errors: string[] = [];

  if (password.length < 6) {
    errors.push('Mật khẩu phải có ít nhất 6 ký tự');
  }

  if (password.length > 20) {
    errors.push('Mật khẩu không được quá 20 ký tự');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 chữ hoa');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 chữ thường');
  }

  if (!/\d/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 số');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 ký tự đặc biệt');
  }

  // Calculate strength
  let strength: 'weak' | 'medium' | 'strong' = 'weak';
  if (password.length >= 8 && errors.length <= 2) {
    strength = 'medium';
  }
  if (password.length >= 10 && errors.length <= 1) {
    strength = 'strong';
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
};

/**
 * Validate file type and size
 * @param file - File object to validate
 * @param allowedTypes - Array of allowed MIME types
 * @param maxSizeInMB - Maximum file size in MB
 * @returns Validation result object
 */
export const validateFileType = (
  file: File,
  allowedTypes: string[] = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
  ],
  maxSizeInMB: number = 5
): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    errors.push(
      `Loại file không được hỗ trợ. Chỉ chấp nhận: ${allowedTypes.join(', ')}`
    );
  }

  // Check file size
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  if (file.size > maxSizeInBytes) {
    errors.push(`Dung lượng tối đa ${maxSizeInMB}MB`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate Vietnamese phone number
 * @param phone - Phone number to validate
 * @returns True if phone number is valid
 */
export const validatePhoneNumber = (phone: string): boolean => {
  // Remove all non-digit characters
  const cleanPhone = phone.replace(/\D/g, '');

  // Vietnamese phone number patterns
  const patterns = [
    /^0[3|5|7|8|9][0-9]{8}$/, // Mobile numbers starting with 0
    /^\+84[3|5|7|8|9][0-9]{8}$/, // International format
    /^84[3|5|7|8|9][0-9]{8}$/, // Without + sign
  ];

  return patterns.some(pattern => pattern.test(cleanPhone));
};

/**
 * Validate required field
 * @param value - Value to validate
 * @param fieldName - Name of the field for error message
 * @returns Validation result object
 */
export const validateRequired = (
  value: any,
  fieldName: string
): {
  isValid: boolean;
  error: string | null;
} => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return {
      isValid: false,
      error: `Vui lòng nhập ${fieldName}`,
    };
  }

  return {
    isValid: true,
    error: null,
  };
};

/**
 * Validate text length
 * @param text - Text to validate
 * @param minLength - Minimum length
 * @param maxLength - Maximum length
 * @param fieldName - Name of the field for error message
 * @returns Validation result object
 */
export const validateTextLength = (
  text: string,
  minLength: number,
  maxLength: number,
  fieldName: string
): {
  isValid: boolean;
  error: string | null;
} => {
  if (text.length < minLength) {
    return {
      isValid: false,
      error: `${fieldName} phải có ít nhất ${minLength} ký tự`,
    };
  }

  if (text.length > maxLength) {
    return {
      isValid: false,
      error: `${fieldName} không được quá ${maxLength} ký tự`,
    };
  }

  return {
    isValid: true,
    error: null,
  };
};

/**
 * Validate URL format
 * @param url - URL to validate
 * @returns True if URL is valid
 */
export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate date format (DD/MM/YYYY)
 * @param dateString - Date string to validate
 * @returns True if date is valid
 */
export const validateDate = (dateString: string): boolean => {
  const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = dateString.match(dateRegex);

  if (!match) return false;

  const [, day, month, year] = match;
  const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));

  return (
    date.getDate() === parseInt(day) &&
    date.getMonth() === parseInt(month) - 1 &&
    date.getFullYear() === parseInt(year)
  );
};
