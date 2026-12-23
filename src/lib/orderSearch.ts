import { Order } from '@/types/order';

export function orderMatchesSearch(order: Order, searchQuery: string): boolean {
  const query = searchQuery.trim().toLowerCase();
  if (!query) return true;

  return order.orderNumber.toLowerCase().includes(query) ||
    order.collectionName.toLowerCase().includes(query) ||
    Boolean(order.alternativeName?.toLowerCase().includes(query)) ||
    order.products.some(product => product.name.toLowerCase().includes(query));
}
