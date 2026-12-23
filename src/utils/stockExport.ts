import { Order } from '@/types/order';
import { christmasDay } from '@/utils/christmas';
import { isExcludedFromStock } from '@/utils/stockExclusions';

export const STOCK_STORES = ['Wilmslow', 'Manchester', 'Chester'] as const;
const DAYS = [
  { key: '23', label: '23rd' },
  { key: '24', label: '24th' },
] as const;

function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Stock export: for every product, how many are still to collect
 * for each shop on each Christmas day (23rd and 24th).
 */
export function buildStockExportCsv(orders: Order[], stores: readonly string[] = STOCK_STORES): string {
  type Row = { ordered: number; collected: number; left: Record<string, number> };
  const rows = new Map<string, Row>();

  for (const order of orders) {
    const day = christmasDay(order.collectionDate);
    const store = STOCK_STORES.find((s) => s.toLowerCase() === order.collectionLocation?.toLowerCase());
    for (const product of order.products) {
      if (isExcludedFromStock(product.name)) continue;
      const row = rows.get(product.name) ?? { ordered: 0, collected: 0, left: {} };
      row.ordered += product.quantity;
      if (order.status === 'collected') {
        row.collected += product.quantity;
      } else if (day && store) {
        const k = `${store}|${day}`;
        row.left[k] = (row.left[k] ?? 0) + product.quantity;
      }
      rows.set(product.name, row);
    }
  }

  const headers = ['Product', 'Ordered', 'Collected', 'Remaining'];
  for (const day of DAYS) for (const store of stores) headers.push(`${store} ${day.label}`);
  for (const day of DAYS) headers.push(`Total ${day.label}`);

  const lines = [headers.map(csvCell).join(',')];
  const names = Array.from(rows.keys()).sort((a, b) => a.localeCompare(b));
  for (const name of names) {
    const r = rows.get(name)!;
    const cells: (string | number)[] = [name, r.ordered, r.collected, r.ordered - r.collected];
    for (const day of DAYS) for (const store of stores) cells.push(r.left[`${store}|${day.key}`] ?? 0);
    for (const day of DAYS) cells.push(stores.reduce((sum, s) => sum + (r.left[`${s}|${day.key}`] ?? 0), 0));
    lines.push(cells.map(csvCell).join(','));
  }
  return lines.join('\n');
}
