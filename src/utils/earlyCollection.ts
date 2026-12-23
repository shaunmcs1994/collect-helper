import { Order } from '@/types/order';

// Use the bakery's calendar day, not UTC or the device's timezone.
export function earlyCollectionNote(order: Order): string | null {
  if (order.status !== 'collected' || !order.collectedAt) return null;
  const timestamp = new Date(order.collectedAt);
  if (Number.isNaN(timestamp.getTime()) || !/^\d{4}-\d{2}-\d{2}$/.test(order.collectionDate)) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(timestamp);
  const part = (type: string) => parts.find(p => p.type === type)?.value;
  const actual = `${part('year')}-${part('month')}-${part('day')}`;
  if (actual >= order.collectionDate) return null;
  const display = (date: string) => date.split('-').reverse().join('/');
  return `Collected early — collected ${display(actual)}, booked for ${display(order.collectionDate)}`;
}