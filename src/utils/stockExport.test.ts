import { describe, it, expect } from 'vitest';
import { buildStockExportCsv } from './stockExport';
import { Order } from '@/types/order';

const order = (id: string, date: string, location: string, qty: number, status: Order['status'] = 'pending', name = 'Biscoff Yule Log'): Order => ({
  id, orderNumber: id, collectionName: 'X', collectionDate: date, collectionLocation: location,
  products: [{ name, quantity: qty }], status,
});

describe('buildStockExportCsv', () => {
  it('splits what is left by shop and by day', () => {
    const csv = buildStockExportCsv([
      order('1', '2026-12-23', 'Wilmslow', 1),
      order('2', '2026-12-23', 'Manchester', 1),
      order('3', '2026-12-24', 'Wilmslow', 2),
      order('4', '2026-12-24', 'Manchester', 6),
      order('5', '2026-12-24', 'Manchester', 3, 'collected'),
    ]);
    const [header, row] = csv.split('\n');
    const cols = header.split(',');
    const vals = row.split(',');
    const get = (c: string) => vals[cols.indexOf(c)];
    expect(get('Wilmslow 23rd')).toBe('1');
    expect(get('Manchester 23rd')).toBe('1');
    expect(get('Wilmslow 24th')).toBe('2');
    expect(get('Manchester 24th')).toBe('6');
    expect(get('Chester 24th')).toBe('0');
    expect(get('Total 24th')).toBe('8');
    expect(get('Remaining')).toBe('10');
  });

  it('leaves toppers and add-ons out', () => {
    const csv = buildStockExportCsv([order('1', '2026-12-23', 'Wilmslow', 1, 'pending', 'Cake Topper - Text')]);
    expect(csv.split('\n')).toHaveLength(1);
  });

  it('only counts the selected shop and excludes other shops entirely', () => {
    const csv = buildStockExportCsv([
      order('1', '2026-12-23', 'Wilmslow', 1),
      order('2', '2026-12-24', 'Wilmslow', 2),
      order('3', '2026-12-23', 'Manchester', 10),
      order('4', '2026-12-24', 'Chester', 5, 'pending', 'Chester cake'),
    ], ['Wilmslow']);
    expect(csv).not.toContain('Manchester');
    expect(csv).not.toContain('Chester');
    expect(csv.split('\n')[1]).toBe('Biscoff Yule Log,3,0,3,1,2,1,2,');
  });

  it('includes early-collection notes and does not count collected items as remaining', () => {
    const csv = buildStockExportCsv([
      { ...order('1', '2026-12-24', 'Wilmslow', 2, 'collected'), collectedAt: '2026-12-23T11:00:00Z' },
    ], ['Wilmslow']);
    expect(csv).toContain('Biscoff Yule Log,2,2,0,0,0,0,0,');
    expect(csv).toContain('Collected early — collected 23/12/2026, booked for 24/12/2026');
  });
});

it('exports pieces rather than packs by shop and date', () => {
  const pending = order('pack', '2026-12-23', 'Wilmslow', 2, 'pending', 'Cinnamon Rolls');
  pending.products[0].variant_title = '4';
  const collected = order('pies', '2026-12-24', 'Wilmslow', 1, 'collected', 'Mince Pies');
  collected.products[0].variant_title = '10';
  const csv = buildStockExportCsv([pending, collected], ['Wilmslow']);
  expect(csv).toContain('Cinnamon Rolls,8,0,8,8,0,8,0,');
  expect(csv).toContain('Mince Pies,10,10,0,0,0,0,0,');
});
