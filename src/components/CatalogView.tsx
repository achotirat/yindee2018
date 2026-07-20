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
  const hasFilter = filter.category || filter.capacity || filter.shape;

  const update = (patch: Partial<CatalogFilter>) => {
    const next = filterToSearchParams({ ...filter, ...patch });
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  const clearAll = () => update({ category: undefined, capacity: undefined, shape: undefined });

  const base = 'cursor-pointer rounded-[9px] border px-3.5 py-[9px] text-[13px] font-semibold transition-colors flex items-center gap-1.5 lg:px-4 lg:py-2.5 lg:text-[13.5px] lg:gap-2';
  const inactive = `${base} border-ink/15 bg-white text-ink`;
  const active = `${base} border-primary bg-surface-blue text-primary font-bold`;

  const chevron = (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" className="shrink-0">
      <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );

  return (
    <div className="space-y-4 lg:space-y-[22px]">
      <div className="flex flex-wrap gap-2.5">
        <label className="relative">
          <select
            aria-label="หมวดหมู่"
            className={`${filter.category ? active : inactive} appearance-none pr-7`}
            value={filter.category ?? ''}
            onChange={(e) => update({ category: e.target.value || undefined })}
          >
            <option value="">หมวดหมู่</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">{chevron}</span>
        </label>
        <label className="relative">
          <select
            aria-label="ความจุ"
            className={`${filter.capacity ? active : inactive} appearance-none pr-7`}
            value={filter.capacity ?? ''}
            onChange={(e) => update({ capacity: (e.target.value || undefined) as CatalogFilter['capacity'] })}
          >
            <option value="">ความจุ</option>
            {Object.entries(CAPACITY_BUCKETS).map(([k, b]) => (
              <option key={k} value={k}>{b.label}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">{chevron}</span>
        </label>
        <label className="relative">
          <select
            aria-label="รูปทรง"
            className={`${filter.shape ? active : inactive} appearance-none pr-7`}
            value={filter.shape ?? ''}
            onChange={(e) => update({ shape: (e.target.value || undefined) as CatalogFilter['shape'] })}
          >
            <option value="">รูปทรง</option>
            {Object.entries(SHAPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">{chevron}</span>
        </label>
      </div>

      <p className="text-[12.5px] text-muted lg:text-[13px]">
        พบสินค้า {shown.length} รายการ
      </p>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[14px] border border-ink/18 py-14">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-blue">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <circle cx="10.5" cy="10.5" r="6.5" stroke="#2E62B5" strokeWidth="2" />
              <path d="M15.5 15.5L20 20" stroke="#2E62B5" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-center text-[15px] font-bold text-ink">
            ไม่พบสินค้าตามเงื่อนไขที่เลือก
          </p>
          <p className="text-center text-[13px] leading-[1.6] text-muted">
            ลองปรับตัวกรอง หรือสอบถามสินค้าที่ต้องการกับเราโดยตรงได้ครับ
          </p>
          {hasFilter && (
            <button
              onClick={clearAll}
              className="rounded-[9px] border-[1.5px] border-primary bg-white px-5 py-2.5 text-[13.5px] font-bold text-primary"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-[22px]">
          {shown.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
