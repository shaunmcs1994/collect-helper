import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import OrderLookup from './OrderLookup';
import CollectedOrders from './CollectedOrders';
import { orderMatchesSearch } from '@/lib/orderSearch';
import type { Order } from '@/types/order';

const orders: Order[] = [
  { id: '1', orderNumber: '1001', collectionName: 'Amy', collectionDate: '2026-12-23', collectionLocation: 'Manchester', products: [{ name: 'Chocolate Cake', quantity: 1 }, { name: 'Biscoff Brownie Yule Log', quantity: 1 }], status: 'pending' },
  { id: '2', orderNumber: '1002', collectionName: 'Beth', collectionDate: '2026-12-23', collectionLocation: 'Chester', products: [{ name: 'Biscoff Brownie Yule Log', quantity: 1 }], status: 'collected' },
  { id: '3', orderNumber: '1003', collectionName: 'Cara', collectionDate: '2026-12-24', collectionLocation: 'Manchester', products: [{ name: 'Mince Pies', quantity: 1 }], status: 'collected' },
];

vi.mock('@/context/OrderContext', () => ({
  useOrders: () => ({
    orders,
    searchOrders: (query: string) => orders.filter(order => orderMatchesSearch(order, query)),
    getOrdersByStatus: (status: Order['status']) => orders.filter(order => order.status === status),
    getRemainingCount: () => 1,
    getLocations: () => ['Manchester', 'Chester'],
    getAvailableDates: () => orders.map(order => order.collectionDate),
  }),
}));
vi.mock('@/components/OrderCard', () => ({
  OrderCard: ({ order }: { order: Order }) => <article>{order.collectionName}</article>,
}));
vi.mock('@/components/ShopifySyncButton', () => ({ ShopifySyncButton: () => null }));
vi.mock('@/components/OrderFilters', () => ({ OrderFilters: () => null }));

afterEach(cleanup);

function search(placeholder: string, value: string) {
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
}

describe('Order Lookup product search', () => {
  it('finds pending and collected customers by any matching product', () => {
    render(<MemoryRouter><OrderLookup /></MemoryRouter>);
    search('Type customer name, order number or product...', '  bIsCoFf  ');
    expect(screen.getAllByRole('article').map(card => card.textContent)).toEqual(['Amy', 'Beth']);
    expect(screen.getByText('Found 2 orders')).toBeInTheDocument();
  });
});

describe('Collected Orders product search', () => {
  it('finds only collected customers with a matching product', () => {
    render(<CollectedOrders />);
    search('Filter by name, order number or product...', 'brownie');
    expect(screen.getAllByRole('article').map(card => card.textContent)).toEqual(['Beth']);
    expect(screen.getByText('1 orders have been collected')).toBeInTheDocument();
  });
});
