import { describe, it, expect } from 'vitest';
import { filterProducts, filterFromSearchParams, filterToSearchParams } from '@/lib/filter';
import type { Product } from '@/lib/schema';

const mk = (o: Partial<Product>): Product => ({
  slug: 's', name: 'n', category: 'round-bottles', capacityMl: 250, shape: 'round', color: 'clear',
  capOptions: [], description: '', images: ['01.jpg'], featured: false, available: true, ...o,
});
const products = [
  mk({ slug: 'a', capacityMl: 250, shape: 'round', category: 'round-bottles' }),
  mk({ slug: 'b', capacityMl: 730, shape: 'jar', category: 'jars' }),
  mk({ slug: 'c', capacityMl: 100, shape: 'spray', category: 'spray-pump' }),
];

describe('filterProducts', () => {
  it('returns all with empty filter', () => {
    expect(filterProducts(products, {})).toHaveLength(3);
  });
  it('filters by category', () => {
    expect(filterProducts(products, { category: 'jars' }).map((p) => p.slug)).toEqual(['b']);
  });
  it('filters by capacity bucket (m = 250-499)', () => {
    expect(filterProducts(products, { capacity: 'm' }).map((p) => p.slug)).toEqual(['a']);
  });
  it('filters by shape and combines criteria (AND)', () => {
    expect(filterProducts(products, { shape: 'jar', category: 'jars' }).map((p) => p.slug)).toEqual(['b']);
    expect(filterProducts(products, { shape: 'jar', category: 'round-bottles' })).toHaveLength(0);
  });
});

describe('URL param codec', () => {
  it('round-trips', () => {
    const f = { category: 'jars', capacity: 'l' as const };
    expect(filterFromSearchParams(filterToSearchParams(f))).toEqual(f);
  });
  it('ignores invalid values', () => {
    expect(filterFromSearchParams(new URLSearchParams('capacity=huge&shape=bad'))).toEqual({});
  });
});
