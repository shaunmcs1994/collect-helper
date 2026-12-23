import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PendingOrders from './PendingOrders';
import type { Order } from '@/types/order';

const orders: Order[] = [
  { id: '1', orderNumber: '1001', collectionName: 'Amy', alternativeName: 'Alice', collectionDate: '2026-12-23', collectionLocation: 'Manchester', products: [{ name: 'Biscoff Brownie Yule Log', quantity: 1 }], status: 'pending' },
  { id: '2', orderNumber: '1002', collectionName: 'Beth', collectionDate: '2026-12-23', collectionLocation: 'Chester', products: [{ name: 'Mince Pies', quantity: 1 }, { name: 'Biscoff Brownie Yule Log', quantity: 2 }], status: 'pending' },
  { id: '3', orderNumber: '1003', collectionName: 'Cara', collectionDate: '2026-12-23', collectionLocation: 'Manchester', products: [{ name: 'Chocolate Cake', quantity: 1 }], status: 'pending' },
  { id: '4', orderNumber: '1004', collectionName: 'Dan', collectionDate: '2026-12-24', collectionLocation: 'Manchester', products: [{ name: 'Biscoff Brownie Yule Log', quantity: 1 }], status: 'pending' },
];

vi.mock('@/context/OrderContext', () => ({
  useOrders: () => ({
    getOrdersByStatus: () => [...orders],
    getLocations: () => ['Manchester', 'Chester'],
    getAvailableDates: () => orders.map(order => order.collectionDate),
  }),
}));
vi.mock('@/components/OrderCard', () => ({
  OrderCard: ({ order }: { order: Order }) => <article>{order.collectionName}</article>,
}));
vi.mock('@/components/ShopifySyncButton', () => ({ ShopifySyncButton: () => null }));

afterEach(cleanup);

function search(value: string) {
  fireEvent.change(screen.getByPlaceholderText('Filter by name, order number or product...'), { target: { value } });
}

describe('Pending product search', () => {
  it('finds every customer with a matching product, including a later product in an order', () => {
    render(<PendingOrders />);
    fireEvent.click(screen.getByRole('button', { name: 'Both Days' }));
    search('  bIsCoFf  ');
    expect(screen.getAllByRole('article').map(card => card.textContent)).toEqual(['Amy', 'Beth', 'Dan']);
    search('nothing matches');
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });

  it('keeps date and location filters applied when searching by product', () => {
    render(<PendingOrders />);
    fireEvent.click(screen.getByRole('button', { name: '23rd Dec' }));
    fireEvent.click(screen.getByRole('button', { name: 'Manchester' }));
    search('brownie');
    expect(screen.getAllByRole('article').map(card => card.textContent)).toEqual(['Amy']);
  });

  it('still finds customer names, alternative names and order numbers, and clears search', () => {
    render(<PendingOrders />);
    fireEvent.click(screen.getByRole('button', { name: 'Both Days' }));
    for (const value of ['Amy', 'Alice', '1001']) {
      search(value);
      expect(screen.getAllByRole('article').map(card => card.textContent)).toEqual(['Amy']);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });
});