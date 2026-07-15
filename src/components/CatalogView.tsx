'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import type { Product, Category } from '@/lib/schema';
import { SHAPE_LABELS } from '@/lib/schema';
import { CAPACITY_BUCKETS, filterProducts, filterFromSearchParams, filterToSearchParams, type CatalogFilter } from '@/lib/filter';
import { ProductCard } from '@/components/ProductCard';

export function CatalogView({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const filter = filterFromSearchParams(new URLSearchParams(sp.toString()));
  const shown = filterProducts(products, filter);

  const update = (patch: Partial<CatalogFilter>) => {
    const next = filterToSearchParams({ ...filter, ...patch });
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  const selectCls = 'rounded-lg border border-neutral-300 px-3 py-2 text-sm';
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <select aria-label="หมวดหมู่" className={selectCls} value={filter.category ?? ''} onChange={(e) => update({ category: e.target.value || undefined })}>
          <option value="">ทุกหมวดหมู่</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select aria-label="ความจุ" className={selectCls} value={filter.capacity ?? ''} onChange={(e) => update({ capacity: (e.target.value || undefined) as CatalogFilter['capacity'] })}>
          <option value="">ทุกขนาด</option>
          {Object.entries(CAPACITY_BUCKETS).map(([k, b]) => (
            <option key={k} value={k}>{b.label}</option>
          ))}
        </select>
        <select aria-label="รูปทรง" className={selectCls} value={filter.shape ?? ''} onChange={(e) => update({ shape: (e.target.value || undefined) as CatalogFilter['shape'] })}>
          <option value="">ทุกรูปทรง</option>
          {Object.entries(SHAPE_LABELS).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </div>
      {shown.length === 0 ? (
        <p className="py-12 text-center text-neutral-500">ไม่พบสินค้าตามเงื่อนไขที่เลือก</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
