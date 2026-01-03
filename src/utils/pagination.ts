import type { AxiosResponse } from 'axios';

/**
 * Extract pagination information from response headers
 */
export interface PaginationInfo {
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/**
 * Extract pagination info from Axios response headers
 * @param response - Axios response object
 * @returns Pagination info object
 */
export const extractPaginationFromHeaders = (
  response: AxiosResponse
): PaginationInfo => {
  const headers = response.headers;
  
  return {
    totalRecords: parseInt(headers['x-total-count'] || '0', 10),
    totalPages: parseInt(headers['x-total-pages'] || '0', 10),
    currentPage: parseInt(headers['x-page-number'] || '0', 10) + 1, // API returns 0-based, convert to 1-based
    pageSize: parseInt(headers['x-page-size'] || '20', 10),
    hasNext: headers['x-has-next'] === 'true',
    hasPrevious: headers['x-has-previous'] === 'true',
  };
};
