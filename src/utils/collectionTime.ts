import type { Order } from '@/types/order';

export type CollectionSort = 'name' | 'time-asc' | 'time-desc';

// Sort time slots by their start time; unrecognised or missing times go last.
export function collectionTimeMinutes(value?: string): number | null {
  const match = value?.trim().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?(?=\s|[-–—]|$)/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  const period = match[3]?.toLowerCase();
  if (minute > 59 || hour > (period ? 12 : 23) || (period && hour < 1)) return null;
  if (period) hour = hour % 12 + (period === 'pm' ? 12 : 0);
  return hour * 60 + minute;
}

export function compareCollectionOrders(a: Order, b: Order, sort: CollectionSort): number {
  if (sort !== 'name') {
    const aTime = collectionTimeMinutes(a.pickupTime);
    const bTime = collectionTimeMinutes(b.pickupTime);
    if (aTime === null && bTime !== null) return 1;
    if (bTime === null && aTime !== null) return -1;
    if (aTime !== null && bTime !== null && aTime !== bTime) {
      return sort === 'time-asc' ? aTime - bTime : bTime - aTime;
    }
  }
  return a.collectionName.localeCompare(b.collectionName, 'en', { sensitivity: 'base' });
}