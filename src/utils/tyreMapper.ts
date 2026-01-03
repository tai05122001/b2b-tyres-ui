import type {
  TyreResponse,
  TyreSearchRequest,
} from '@/services/tyreService';
import type { TyreQuotation, TyreQuotationFilters } from '@/types';

/**
 * Map TyreResponse from API to TyreQuotation for UI
 */
export const mapTyreResponseToQuotation = (
  tyre: TyreResponse
): TyreQuotation => {
  // Determine status based on quantity
  const status: TyreQuotation['status'] =
    tyre.quantity === 0
      ? 'OUT_OF_STOCK'
      : tyre.quantity < 10
        ? 'LOW_STOCK'
        : 'PENDING';

  // Calculate unit_price (use fobSpPrice or fobCost as fallback)
  const unitPrice = tyre.fobSpPrice || tyre.fobCost || 0;

  return {
    id: String(tyre.id),
    product_name: tyre.productName,
    pattern: tyre.pattern || '',
    brand: tyre.brand,
    origin: tyre.origin || '',
    load_index: Number.parseInt(tyre.loadIndex || '0', 10),
    speed_index: tyre.speedSymbol || '',
    quantity: tyre.quantity,
    unit_price: unitPrice,
    markup: tyre.markup || 0,
    final_price: unitPrice, // Will be updated when markup changes
    // New price fields from API
    cif_price: tyre.cifPortCost,
    fob_price: tyre.fobCost,
    cif_price_final: tyre.cifFinalPrice,
    fob_price_final: tyre.fobFinalPrice,
    qpc: tyre.qpc,
    supplier_name: tyre.supplierName,
    status,
    received_date: tyre.createdDate || tyre.createdAt || new Date().toISOString(),
    fileName: tyre.fileName,
    fileImportAt: tyre.fileImportAt,
  };
};

/**
 * Map frontend sortBy field names to API field names
 */
const mapSortByToApiField = (sortBy: string): string => {
  const fieldMap: Record<string, string> = {
    product_name: 'productName',
    load_index: 'loadIndex',
    speed_index: 'speedSymbol',
    unit_price: 'fobSpPrice', // Use fobSpPrice as default for price sorting
    quantity: 'quantity',
    pattern: 'pattern',
    brand: 'brand',
    origin: 'origin',
  };

  return fieldMap[sortBy] || sortBy;
};

/**
 * Map TyreQuotationFilters to TyreSearchRequest for API
 */
export const mapFiltersToSearchRequest = (
  filters: TyreQuotationFilters,
  searchValue?: string
): TyreSearchRequest => {
  const searchRequest: TyreSearchRequest = {};

  // Map keyword from searchValue
  if (searchValue?.trim()) {
    searchRequest.keyword = searchValue.trim();
  }

  // Map product_name
  if (filters.product_name) {
    searchRequest.productName = filters.product_name;
  }

  // Map pattern
  if (filters.pattern) {
    searchRequest.pattern = filters.pattern;
  }

  // Map brand
  if (filters.brand) {
    searchRequest.brand = filters.brand;
  }

  // Map origin
  if (filters.origin) {
    searchRequest.origin = filters.origin;
  }

  // Map price filters (min_price/max_price -> minFobCost/maxFobCost)
  if (filters.min_price !== undefined) {
    searchRequest.minFobCost = filters.min_price;
  }

  if (filters.max_price !== undefined) {
    searchRequest.maxFobCost = filters.max_price;
  }

  // Map availability filter
  if (filters.availability === 'out_of_stock') {
    searchRequest.maxQuantity = 0;
  } else if (filters.availability === 'in_stock') {
    searchRequest.minQuantity = 1;
  }

  // Map fileName filter
  if (filters.fileName) {
    searchRequest.fileName = filters.fileName;
  }

  // Note: status filter is not directly mappable to API
  // TyreResponse doesn't have status field, it's derived from quantity

  return searchRequest;
};

/**
 * Map frontend sortBy to API sortBy field name
 */
export const mapSortByToApi = (sortBy: string | undefined): string => {
  if (!sortBy) return 'id';
  return mapSortByToApiField(sortBy);
};
