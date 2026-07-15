import type { Product } from './schema';

export type CapacityBucket = 'xs' | 's' | 'm' | 'l' | 'xl';

export const CAPACITY_BUCKETS: Record<CapacityBucket, { label: string; min: number; max: number }> = {
  xs: { label: 'ต่ำกว่า 100 มล.', min: 0, max: 99 },
  s: { label: '100–249 มล.', min: 100, max: 249 },
  m: { label: '250–499 มล.', min: 250, max: 499 },
  l: { label: '500–999 มล.', min: 500, max: 999 },
  xl: { label: '1,000 มล. ขึ้นไป', min: 1000, max: Infinity },
};

const SHAPES: Product['shape'][] = ['round', 'square', 'flat', 'jar', 'spray', 'pump'];

export interface CatalogFilter {
  category?: string;
  capacity?: CapacityBucket;
  shape?: Product['shape'];
}

export function filterProducts(products: Product[], f: CatalogFilter): Product[] {
  return products.filter((p) => {
    if (f.category && p.category !== f.category) return false;
    if (f.capacity) {
      const { min, max } = CAPACITY_BUCKETS[f.capacity];
      if (p.capacityMl < min || p.capacityMl > max) return false;
    }
    if (f.shape && p.shape !== f.shape) return false;
    return true;
  });
}

export function filterFromSearchParams(sp: URLSearchParams): CatalogFilter {
  const f: CatalogFilter = {};
  const category = sp.get('category');
  if (category) f.category = category;
  const capacity = sp.get('capacity');
  if (capacity && capacity in CAPACITY_BUCKETS) f.capacity = capacity as CapacityBucket;
  const shape = sp.get('shape');
  if (shape && (SHAPES as string[]).includes(shape)) f.shape = shape as Product['shape'];
  return f;
}

export function filterToSearchParams(f: CatalogFilter): URLSearchParams {
  const sp = new URLSearchParams();
  if (f.category) sp.set('category', f.category);
  if (f.capacity) sp.set('capacity', f.capacity);
  if (f.shape) sp.set('shape', f.shape);
  return sp;
}
