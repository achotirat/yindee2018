import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getProducts, getCategories } from '@/lib/catalog';
import { CatalogView } from '@/components/CatalogView';

export const metadata: Metadata = {
  title: 'สินค้าทั้งหมด',
  description: 'ขวดแก้ว โหลแก้ว กระปุกแก้ว ขวดสเปรย์ ครบทุกขนาด ขายส่ง-ปลีก',
};

export default function ProductsPage() {
  return (
    <div className="space-y-6 py-10">
      <h1 className="text-3xl font-bold">สินค้าทั้งหมด</h1>
      <Suspense>
        <CatalogView products={getProducts()} categories={getCategories()} />
      </Suspense>
    </div>
  );
}
