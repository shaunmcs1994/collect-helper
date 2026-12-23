import { describe, expect, it } from 'vitest';
import { productQuantity } from './productQuantity';

describe('piece quantities', () => {
  it('shows six cinnamon rolls for one pack of six', () => {
    expect(productQuantity({ name: 'Cinnamon Rolls', quantity: 1, variant_title: '6' })).toBe(6);
  });
  it('multiplies the pack size by the number of packs', () => {
    expect(productQuantity({ name: 'Cinnamon Rolls', quantity: 2, variant_title: '4' })).toBe(8);
  });
  it('shows ten mince pies for one pack of ten', () => {
    expect(productQuantity({ name: 'Mince Pies', quantity: 1, variant_title: '10' })).toBe(10);
  });
  it('keeps cakes and other products unchanged', () => {
    expect(productQuantity({ name: '4 tier cinnamon roll cake', quantity: 1, variant_title: '4' })).toBe(1);
    expect(productQuantity({ name: 'Brownie', quantity: 2, variant_title: '6' })).toBe(2);
  });
  it('does not guess when the pack size is missing or invalid', () => {
    for (const variant_title of [undefined, 'Christmas', '0']) {
      expect(productQuantity({ name: 'Mince Pies', quantity: 2, variant_title })).toBe(2);
    }
  });
});
