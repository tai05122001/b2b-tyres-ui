import type { Order } from '@/types';
import type { OrderResponse } from '@/services/orderService';

/**
 * Map OrderResponse from API to Order type for UI
 */
export const mapOrderResponseToOrder = (orderResponse: OrderResponse): Order => {
  // Calculate total amount from items if available
  const totalAmount = orderResponse.items?.reduce((sum, item) => {
    const price = item.negotiatedPrice || item.originalFobPrice || item.originalCifPrice || 0;
    const quantity = item.requestedQuantity || 0;
    return sum + price * quantity;
  }, 0) || 0;

  // Calculate total quantity from items if available
  const totalQuantity = orderResponse.items?.reduce((sum, item) => {
    return sum + (item.requestedQuantity || 0);
  }, 0) || 0;

  // Get unit price (average or first item price)
  const unitPrice = orderResponse.items && orderResponse.items.length > 0
    ? (orderResponse.items[0].negotiatedPrice || 
       orderResponse.items[0].originalFobPrice || 
       orderResponse.items[0].originalCifPrice || 0)
    : 0;

  // Map status from API to UI status
  // Backend enum: SENT, VIEWED, PARTIALLY_ACCEPTED, FULLY_ACCEPTED, REJECTED, EXPIRED, NEGOTIATING
  const mapStatus = (status: string): Order['status'] => {
    switch (status) {
      case 'SENT':
        return 'new';
      case 'VIEWED':
        return 'pending';
      case 'PARTIALLY_ACCEPTED':
      case 'FULLY_ACCEPTED':
        return 'ordered';
      case 'REJECTED':
        return 'cancelled';
      case 'EXPIRED':
        return 'cancelled';
      case 'NEGOTIATING':
        return 'pending';
      default:
        return 'pending';
    }
  };

  // Get supplier name from supplier object or supplierName field
  const supplierName = orderResponse.supplier?.name || orderResponse.supplierName || 'Unknown';

  // Get customer name and phone from customer object or fields
  const customerName = orderResponse.customer?.name || orderResponse.customerName || 'Unknown';
  const customerPhone = orderResponse.customer?.phone || orderResponse.customerPhone || '';
  const customerEmail = orderResponse.customer?.email || orderResponse.customerEmail;

  // Determine source based on whatsappMediaId
  const source: Order['source'] = orderResponse.whatsappMediaId ? 'whatsapp' : 'email';

  return {
    id: String(orderResponse.id),
    order_number: orderResponse.orderCode,
    customer_id: String(orderResponse.customerId),
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    supplier_name: supplierName,
    source,
    status: mapStatus(orderResponse.status),
    delivery_address: '', // Not available in API response
    delivery_date: orderResponse.expiryDate,
    sent_date: orderResponse.sentDate,
    unit_price: unitPrice,
    quantity: totalQuantity,
    total_amount: totalAmount,
    notes: orderResponse.notes,
    created_at: orderResponse.createdDate || new Date().toISOString(),
    updated_at: orderResponse.lastModifiedDate || orderResponse.createdDate || new Date().toISOString(),
  };
};

