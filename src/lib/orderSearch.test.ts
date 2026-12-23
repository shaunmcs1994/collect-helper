import { describe, expect, it } from 'vitest';
import { orderMatchesSearch } from './orderSearch';
import type { Order } from '@/types/order';

const order: Order = {
  id: '1',
  orderNumber: '1001',
  collectionName: 'Amy',
  alternativeName: 'Alice',
  collectionDate: '2026-12-23',
  collectionLocation: 'Manchester',
  products: [
    { name: 'Mince Pies', quantity: 1 },
    { name: 'Biscoff Brownie Yule Log', quantity: 1 },
  ],
  status: 'pending',
};

describe('order search', () => {
  it('matches partial product names case-insensitively, including later products', () => {
    expect(orderMatchesSearch(order, '  bIsCoFf  ')).toBe(true);
    expect(orderMatchesSearch(order, 'brownie yule')).toBe(true);
    expect(orderMatchesSearch(order, 'chocolate')).toBe(false);
  });

  it('still matches customer names, alternative names and order numbers', () => {
    expect(orderMatchesSearch(order, 'Amy')).toBe(true);
    expect(orderMatchesSearch(order, 'Alice')).toBe(true);
    expect(orderMatchesSearch(order, '1001')).toBe(true);
  });
});
