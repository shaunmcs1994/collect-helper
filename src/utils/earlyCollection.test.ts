import { describe, expect, it } from 'vitest';
import { Order } from '@/types/order';
import { earlyCollectionNote } from './earlyCollection';

const order: Order = {
  id: '1', orderNumber: '#1', collectionName: 'Customer', collectionLocation: 'Wilmslow',
  collectionDate: '2026-12-24', status: 'collected', collectedAt: '2026-12-23T11:00:00Z', products: [],
};
describe('early collection notes', () => {
  it('flags a collection the day before the booked day', () => {
    expect(earlyCollectionNote(order)).toBe('Collected early — collected 23/12/2026, booked for 24/12/2026');
  });
  it('does not flag same-day or later collections', () => {
    expect(earlyCollectionNote({ ...order, collectedAt: '2026-12-24T09:00:00Z' })).toBeNull();
    expect(earlyCollectionNote({ ...order, collectedAt: '2026-12-25T09:00:00Z' })).toBeNull();
  });
  it('does not flag pending, missing or invalid timestamps', () => {
    expect(earlyCollectionNote({ ...order, status: 'pending' })).toBeNull();
    expect(earlyCollectionNote({ ...order, collectedAt: undefined })).toBeNull();
    expect(earlyCollectionNote({ ...order, collectedAt: 'invalid' })).toBeNull();
  });
  it('uses UK dates during summer time', () => {
    expect(earlyCollectionNote({ ...order, collectionDate: '2026-06-24', collectedAt: '2026-06-23T23:30:00Z' })).toBeNull();
  });
});