import { describe, it, expect } from 'vitest';
import { ProductSchema, CategorySchema } from '@/lib/schema';

const validProduct = {
  slug: 'round-clear-250',
  name: 'ขวดกลมใส 250 มล.',
  category: 'round-bottles',
  capacityMl: 250,
  shape: 'round',
  color: 'clear',
  neckSizeMm: 24,
  capOptions: ['ฝาเกลียวอลูมิเนียม'],
  dimensions: { heightMm: 160, diameterMm: 55 },
  piecesPerBox: 77,
  description: 'ขวดแก้วกลมใส เหมาะสำหรับบรรจุน้ำผลไม้',
  images: ['01.jpg'],
  featured: true,
};

describe('ProductSchema', () => {
  it('parses a valid product and applies defaults', () => {
    const p = ProductSchema.parse(validProduct);
    expect(p.available).toBe(true);
    expect(p.featured).toBe(true);
  });
  it('rejects a product with no images', () => {
    expect(() => ProductSchema.parse({ ...validProduct, images: [] })).toThrow();
  });
  it('rejects a missing name', () => {
    const rest = Object.fromEntries(Object.entries(validProduct).filter(([k]) => k !== 'name'));
    expect(() => ProductSchema.parse(rest)).toThrow();
  });
  it('rejects unknown fields (catches typos like "Name")', () => {
    expect(() => ProductSchema.parse({ ...validProduct, price: 12 })).toThrow();
  });
  it('rejects a bad slug', () => {
    expect(() => ProductSchema.parse({ ...validProduct, slug: 'Round Clear' })).toThrow();
  });
});

describe('CategorySchema', () => {
  it('parses a valid category', () => {
    expect(
      CategorySchema.parse({ slug: 'jars', name: 'โหล/กระปุก', description: '', coverImage: '/products/jar-clear-330/01.jpg' }).slug,
    ).toBe('jars');
  });
  it('rejects unknown fields', () => {
    expect(() => CategorySchema.parse({ slug: 'jars', name: 'โหล', coverImage: 'x.jpg', extra: 1 })).toThrow();
  });
});
