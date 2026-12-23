import { Product } from '@/types/order';

/** These products are sold in packs; Shopify quantity is the number of packs. */
export function productQuantity(product: Product): number {
  if (!/^(cinnamon rolls?|mince pies?)$/i.test(product.name.trim())) return product.quantity;
  const variant = product.variant_title?.trim() ?? '';
  const match = variant.match(/^(\d+)$/) ?? variant.match(/^(?:pack of|box of)\s+(\d+)$/i) ?? variant.match(/^(\d+)\s*(?:pack|pieces|rolls|pies)$/i);
  const packSize = match ? Number(match[1]) : 0;
  return packSize > 0 ? product.quantity * packSize : product.quantity;
}
