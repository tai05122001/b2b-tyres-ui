// Common types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'user' | 'admin';
}

export interface ApiResponse<T = any> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  totalRecords: number;
  totalPages: number;
  currentPage: number;
}

// Tyre types
export type TyreStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'on_order' | 'discontinued';

export interface Tyre {
  id: string;
  code: string;
  name: string;
  description?: string;
  brand: string;
  category: string;
  size: string;
  price: number;
  quantity: number;
  status: TyreStatus;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TyreListParams extends PaginationParams {
  search?: string;
  brand?: string;
  category?: string;
  status?: TyreStatus;
}

// Tyre Quotation types
export type TyreQuotationStatus = 'SEND_BILLED' | 'ORDERED' | 'PENDING' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface TyreQuotation {
  id: string;
  product_name: string;
  pattern: string;
  brand: string;
  origin: string;
  load_index: number;
  speed_index: string;
  quantity: number;
  unit_price: number;
  markup: number;
  final_price: number;
  // New price fields
  cif_price?: number;
  fob_price?: number;
  cif_price_final?: number;
  fob_price_final?: number;
  qpc?: number;
  supplier_name?: string;
  status: TyreQuotationStatus;
  received_date: string;
  fileName?: string;
  fileImportAt?: string;
}

export interface TyreQuotationFilters {
  product_name?: string;
  pattern?: string;
  brand?: string;
  origin?: string;
  min_price?: number;
  max_price?: number;
  availability?: 'in_stock' | 'out_of_stock';
  status?: TyreQuotationStatus;
  fileName?: string;
}

// Customer types
export type CustomerStatus = 'active' | 'inactive' | 'pending';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  address?: string;
  country?: string;
  status: CustomerStatus;
  total_orders: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export interface CustomerFilters {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  country?: string;
  status?: CustomerStatus;
}

// Order types
export type OrderStatus = 'new' | 'ordered' | 'pending' | 'cancelled';
export type OrderSource = 'whatsapp' | 'email';

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  customer_name: string;
  customer_email?: string;
  customer_phone: string;
  supplier_name?: string;
  source: OrderSource;
  status: OrderStatus;
  delivery_address: string;
  delivery_date?: string;
  sent_date?: string;
  unit_price: number;
  quantity: number;
  total_amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderFilters {
  order_number?: string;
  customer_name?: string;
  customer_phone?: string;
  source?: OrderSource;
  status?: OrderStatus;
}

// Real Estate Customer types
export interface RealEstateCustomer {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  phone?: string;
  address?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface RealEstateCustomerFilters {
  name?: string;
  email?: string;
  whatsapp?: string;
  phone?: string;
}

// Real Estate Feedback types
export type RealEstateFeedbackStatus = 'pending' | 'responded';

export interface RealEstateFeedback {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  source: 'email' | 'whatsapp';
  content: string;
  status: RealEstateFeedbackStatus;
  created_at: string;
  updated_at: string;
}

export interface RealEstateFeedbackFilters {
  customer_name?: string;
  customer_email?: string;
  source?: 'email' | 'whatsapp';
  status?: RealEstateFeedbackStatus;
}

// History types
export interface TyreSendHistory {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  tyres: {
    product_name: string;
    pattern: string;
    brand: string;
  }[];
  source: 'email' | 'whatsapp';
  sent_at: string;
}

export interface RealEstateHistory {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  documents: string[];
  source: 'email' | 'whatsapp';
  sent_at: string;
}

export interface TyreSendHistoryFilters {
  customer_name?: string;
  source?: 'email' | 'whatsapp';
}

export interface RealEstateHistoryFilters {
  customer_name?: string;
  source?: 'email' | 'whatsapp';
}
