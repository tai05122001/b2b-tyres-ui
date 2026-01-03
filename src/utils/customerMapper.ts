import type { Customer, CustomerFilters } from '@/types';
import type {
  CustomerResponse,
  CustomerSearchRequest,
} from '@/services/customerService';

/**
 * Map CustomerResponse from API to Customer type for UI
 */
export const mapCustomerResponseToCustomer = (
  customer: CustomerResponse
): Customer => {
  return {
    id: String(customer.id),
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    company: customer.companyName,
    address: customer.address,
    country: customer.country,
    status: customer.isActive ? 'active' : 'inactive',
    total_orders: 0, // API doesn't have this field, default to 0
    total_spent: 0, // API doesn't have this field, default to 0
    created_at: customer.createdAt || new Date().toISOString(),
    updated_at: customer.updatedAt || new Date().toISOString(),
  };
};

/**
 * Map CustomerFilters to CustomerSearchRequest for API
 */
export const mapFiltersToCustomerSearchRequest = (
  filters: CustomerFilters,
  searchValue: string
): CustomerSearchRequest => {
  const searchRequest: CustomerSearchRequest = {};

  // If there's a general search value, use keyword
  if (searchValue.trim()) {
    searchRequest.keyword = searchValue.trim();
  }

  // Map specific filters
  if (filters.name) {
    searchRequest.name = filters.name;
  }

  if (filters.email) {
    searchRequest.email = filters.email;
  }

  if (filters.phone) {
    searchRequest.phone = filters.phone;
  }

  if (filters.company) {
    searchRequest.companyName = filters.company;
  }

  // Map status filter
  if (filters.status) {
    if (filters.status === 'active') {
      searchRequest.isActive = true;
    } else if (filters.status === 'inactive') {
      searchRequest.isActive = false;
    }
    // 'pending' status not supported by API, skip it
  }

  return searchRequest;
};

