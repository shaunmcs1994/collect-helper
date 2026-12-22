import { describe, it, expect } from 'vitest';
import { isExcludedFromStock } from './stockExclusions';

describe('isExcludedFromStock', () => {
  it('leaves toppers out of stock', () => {
    expect(isExcludedFromStock('Cake Topper - Number')).toBe(true);
    expect(isExcludedFromStock('Cake Topper - Text')).toBe(true);
  });

  it('leaves product add-ons out of stock', () => {
    expect(isExcludedFromStock('£2 Product Add on')).toBe(true);
    expect(isExcludedFromStock('£3 Product Add on')).toBe(true);
    expect(isExcludedFromStock('50p add on')).toBe(true);
  });

  it('keeps real products in stock', () => {
    expect(isExcludedFromStock('Biscoff Brownie Yule Log')).toBe(false);
    expect(isExcludedFromStock('Loaded Cake')).toBe(false);
    expect(isExcludedFromStock('Mince Pies')).toBe(false);
  });
});
