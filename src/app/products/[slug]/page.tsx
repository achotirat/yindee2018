import Link from 'next/link';
import type { Metadata } from 'next';
import { getProducts, getProduct, getCategories, productImage } from '@/lib/catalog';
import { Gallery } from '@/components/Gallery';
import { SpecTable } from '@/components/SpecTable';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';
import { hasBottleTemplate } from '@/components/visualizer/bottle-templates';

export const dynamicParams = false;

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug)!;
  return {
    title: p.name,
    description: p.description || `${p.name} ขายส่ง-ปลีก โดย ${site.name}`,
    openGraph: { images: [productImage(p)] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug)!;
  const category = getCategories().find((c) => c.slug === p.category);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: `${site.url}${productImage(p)}`,
    brand: { '@type': 'Brand', name: site.name },
  };
  return (
    <div className="space-y-8 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-sm text-neutral-500">
        <Link href="/products">สินค้าทั้งหมด</Link>
        {category && (
          <>
            {' / '}
            <Link href={`/products?category=${category.slug}`}>{category.name}</Link>
          </>
        )}
      </p>
      <div className="grid gap-10 md:grid-cols-2">
        <Gallery images={p.images.map((_, i) => productImage(p, i))} alt={p.name} />
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">{p.name}</h1>
          {p.description && <p className="text-neutral-600">{p.description}</p>}
          <SpecTable product={p} />
          <div className="space-y-3 rounded-xl bg-neutral-50 p-5">
            <p className="font-medium">สนใจสินค้านี้? สอบถามราคาขายส่ง-ปลีกได้เลย</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/contact?product=${encodeURIComponent(p.name)}`} className="rounded-lg bg-neutral-900 px-5 py-2.5 font-medium text-white">
                สอบถามราคา
              </Link>
              {hasBottleTemplate(p.slug) && (
                <Link
                  href={`/design?bottle=${p.slug}`}
                  className="rounded-lg border border-neutral-300 px-5 py-2.5 font-medium"
                >
                  ออกแบบขวดนี้พร้อมโลโก้ของคุณ
                </Link>
              )}
            </div>
            <ContactActions />
          </div>
        </div>
      </div>
    </div>
  );
}
