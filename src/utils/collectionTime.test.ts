import { describe, expect, it } from 'vitest';
import type { Order } from '@/types/order';
import { collectionTimeMinutes, compareCollectionOrders } from './collectionTime';

const order = (collectionName: string, pickupTime?: string) => ({ collectionName, pickupTime } as Order);

describe('collection-time sorting', () => {
  it('puts earliest pickups first, using the start of a time slot', () => {
    const orders = [order('Late', '14:00'), order('Morning', '9:30 - 10:00'), order('Noon', '12pm')];
    expect(orders.sort((a, b) => compareCollectionOrders(a, b, 'time-asc')).map(o => o.collectionName))
      .toEqual(['Morning', 'Noon', 'Late']);
  });
  it('puts latest pickups first but leaves missing or invalid times at the end', () => {
    const orders = [order('Missing'), order('Morning', '9am'), order('Invalid', 'TBC'), order('Late', '3:15 PM')];
    expect(orders.sort((a, b) => compareCollectionOrders(a, b, 'time-desc')).map(o => o.collectionName))
      .toEqual(['Late', 'Morning', 'Invalid', 'Missing']);
  });
  it('sorts equal pickup times alphabetically', () => {
    expect(compareCollectionOrders(order('Beth', '10:00'), order('Amy', '10:00'), 'time-asc')).toBeGreaterThan(0);
  });
  it('keeps the alphabetical option independent of pickup times', () => {
    expect(compareCollectionOrders(order('Amy', '14:00'), order('Beth', '09:00'), 'name')).toBeLessThan(0);
  });
  it('handles 12-hour boundaries and rejects invalid times', () => {
    expect(collectionTimeMinutes('12am')).toBe(0);
    expect(collectionTimeMinutes('12:30 pm')).toBe(750);
    expect(collectionTimeMinutes('09.15')).toBe(555);
    expect(collectionTimeMinutes('24:00')).toBeNull();
    expect(collectionTimeMinutes('10:99')).toBeNull();
  });
});