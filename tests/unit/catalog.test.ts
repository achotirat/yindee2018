import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { loadCatalog } from '@/lib/catalog';

const fx = (name: string) => ({
  data: path.join(__dirname, '..', 'fixtures', name, 'data'),
  pub: path.join(__dirname, '..', 'fixtures', name, 'public'),
});

describe('loadCatalog', () => {
  it('loads valid data', () => {
    const { data, pub } = fx('valid');
    const c = loadCatalog(data, pub);
    expect(c.products).toHaveLength(1);
    expect(c.categories[0].slug).toBe('round-bottles');
  });
  it('throws on unknown category with the file named', () => {
    const { data, pub } = fx('bad-category');
    expect(() => loadCatalog(data, pub)).toThrow(/x\.json.*does-not-exist/s);
  });
  it('throws when a referenced image file is missing', () => {
    const { data, pub } = fx('missing-image');
    expect(() => loadCatalog(data, pub)).toThrow(/01\.jpg/);
  });
  it('loads the real repo data without errors', () => {
    const c = loadCatalog();
    expect(c.products.length).toBeGreaterThanOrEqual(6);
    expect(c.categories.length).toBeGreaterThanOrEqual(3);
  });
});
