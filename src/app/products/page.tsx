import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getProducts, getCategories } from '@/lib/catalog';
import { CatalogView } from '@/components/CatalogView';
import { og } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'สินค้าทั้งหมด',
  description: 'ขวดแก้วใส ขวดแก้วสีชา และขวดทรงพิเศษ ครบทุกขนาด ขายส่ง-ปลีก',
  alternates: { canonical: '/products' },
  openGraph: og({ url: '/products' }),
};

export default function ProductsPage() {
  return (
    <div className="bg-surface px-5 py-7 lg:px-12 lg:py-11">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-4 text-2xl font-bold text-ink lg:mb-[22px] lg:text-[30px]">
          สินค้าทั้งหมด
        </h1>
        <Suspense>
          <CatalogView products={getProducts()} categories={getCategories()} />
        </Suspense>
      </div>
    </div>
  );
}
