/**
 * String utility functions for LMS Smart UI
 */

/**
 * Truncate text to specified length
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @param suffix - Suffix to add when truncated (default: '...')
 * @returns Truncated text
 */
export const truncateText = (
  text: string,
  maxLength: number,
  suffix: string = '...'
): string => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength - suffix.length) + suffix;
};

/**
 * Convert text to URL-friendly slug
 * @param text - Text to convert
 * @returns URL-friendly slug
 */
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

/**
 * Capitalize first letter of text
 * @param text - Text to capitalize
 * @returns Text with first letter capitalized
 */
export const capitalizeFirstLetter = (text: string): string => {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Convert text to title case (capitalize each word)
 * @param text - Text to convert
 * @returns Title case text
 */
export const toTitleCase = (text: string): string => {
  if (!text) return '';
  return text
    .toLowerCase()
    .split(' ')
    .map(word => capitalizeFirstLetter(word))
    .join(' ');
};

/**
 * Remove HTML tags from text
 * @param html - HTML string
 * @returns Plain text without HTML tags
 */
export const stripHtml = (html: string): string => {
  return html.replace(/<[^>]*>/g, '');
};

/**
 * Convert text to camelCase
 * @param text - Text to convert
 * @returns camelCase text
 */
export const toCamelCase = (text: string): string => {
  return text
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
      return index === 0 ? word.toLowerCase() : word.toUpperCase();
    })
    .replace(/\s+/g, '');
};

/**
 * Convert text to PascalCase
 * @param text - Text to convert
 * @returns PascalCase text
 */
export const toPascalCase = (text: string): string => {
  return text
    .replace(/(?:^\w|[A-Z]|\b\w)/g, word => word.toUpperCase())
    .replace(/\s+/g, '');
};

/**
 * Convert text to kebab-case
 * @param text - Text to convert
 * @returns kebab-case text
 */
export const toKebabCase = (text: string): string => {
  return text
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
};

/**
 * Convert text to snake_case
 * @param text - Text to convert
 * @returns snake_case text
 */
export const toSnakeCase = (text: string): string => {
  return text
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toLowerCase();
};

/**
 * Highlight search terms in text
 * @param text - Original text
 * @param searchTerm - Term to highlight
 * @param className - CSS class for highlighting
 * @returns Text with highlighted search terms
 */
export const highlightSearchTerm = (
  text: string,
  searchTerm: string,
  className: string = 'highlight'
): string => {
  if (!searchTerm) return text;

  const regex = new RegExp(`(${searchTerm})`, 'gi');
  return text.replace(regex, `<span class="${className}">$1</span>`);
};

/**
 * Extract initials from name
 * @param name - Full name
 * @returns Initials
 */
export const extractInitials = (name: string): string => {
  if (!name) return '';

  const words = name.trim().split(/\s+/);
  if (words.length === 1) {
    return words[0].substring(0, 2).toUpperCase();
  }

  return words
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('');
};

/**
 * Format Vietnamese phone number
 * @param phone - Phone number
 * @returns Formatted phone number
 */
export const formatVietnamesePhone = (phone: string): string => {
  const cleanPhone = phone.replace(/\D/g, '');

  if (cleanPhone.length === 10 && cleanPhone.startsWith('0')) {
    return cleanPhone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }

  if (cleanPhone.length === 11 && cleanPhone.startsWith('84')) {
    return cleanPhone.replace(/(84)(\d{3})(\d{3})(\d{3})/, '+$1 $2 $3 $4');
  }

  return phone;
};

/**
 * Generate random string
 * @param length - Length of random string
 * @param chars - Character set to use
 * @returns Random string
 */
export const generateRandomString = (
  length: number,
  chars: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
): string => {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Mask sensitive information
 * @param text - Text to mask
 * @param visibleChars - Number of visible characters at start and end
 * @param maskChar - Character to use for masking
 * @returns Masked text
 */
export const maskText = (
  text: string,
  visibleChars: number = 2,
  maskChar: string = '*'
): string => {
  if (!text || text.length <= visibleChars * 2) return text;

  const start = text.substring(0, visibleChars);
  const end = text.substring(text.length - visibleChars);
  const middle = maskChar.repeat(text.length - visibleChars * 2);

  return start + middle + end;
};

/**
 * Normalize Vietnamese text
 * @param text - Vietnamese text
 * @returns Normalized text
 */
export const normalizeVietnameseText = (text: string): string => {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
};

/**
 * Format currency in Vietnamese Dong (VND)
 * @param amount - Amount to format
 * @returns Formatted currency string (e.g., "1.000.000 ₫")
 */
export const formatCurrencyVND = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

/**
 * Format currency in US Dollar (USD) with half round up to 2 decimal places
 * @param amount - Amount to format (can be undefined or null)
 * @returns Formatted currency string (e.g., "$31.50") or "-" if amount is undefined/null
 * @example
 * formatCurrencyUSD(31.505) // "$31.51" (half round up)
 * formatCurrencyUSD(31.504) // "$31.50" (half round down)
 * formatCurrencyUSD(undefined) // "-"
 */
export const formatCurrencyUSD = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return '-';
  }

  // Half round up to 2 decimal places: multiply by 100, round, divide by 100
  const roundedAmount = Math.round(Number(amount) * 100) / 100;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(roundedAmount);
};