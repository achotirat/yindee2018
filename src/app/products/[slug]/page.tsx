import Link from 'next/link';
import type { Metadata } from 'next';
import { getProducts, getProduct, getCategories, productImage } from '@/lib/catalog';
import { Gallery } from '@/components/Gallery';
import { SpecTable } from '@/components/SpecTable';
import { ContactActions } from '@/components/ContactActions';
import { JsonLd } from '@/components/JsonLd';
import { site } from '@/lib/site';
import { og, productJsonLd, breadcrumbJsonLd } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug)!;
  const description = p.description || `${p.name} ขายส่ง-ปลีก โดย ${site.name}`;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: og({
      url: `/products/${p.slug}`,
      title: p.name,
      description,
      images: [{ url: productImage(p), alt: p.name }],
    }),
    twitter: { card: 'summary_large_image' },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug)!;
  const category = getCategories().find((c) => c.slug === p.category);
  return (
    <div className="bg-white px-5 py-5 lg:px-12 lg:py-11">
      <div className="mx-auto max-w-6xl">
        <JsonLd
          data={[
            productJsonLd(p, category),
            breadcrumbJsonLd([
              { name: 'หน้าแรก', url: '/' },
              { name: 'สินค้าทั้งหมด', url: '/products' },
              ...(category ? [{ name: category.name, url: `/products?category=${category.slug}` }] : []),
              { name: p.name },
            ]),
          ]}
        />

        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-6 text-[12.5px] text-muted lg:mb-6 lg:text-[13.5px]">
          <Link href="/products" className="font-semibold text-primary no-underline">
            สินค้าทั้งหมด
          </Link>
          {category && (
            <>
              {' › '}
              {category.name}
            </>
          )}
        </nav>

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-14">
          {/* Gallery */}
          <Gallery images={p.images.map((_, i) => productImage(p, i))} alt={p.name} />

          {/* Info */}
          <div className="flex flex-col gap-4 lg:gap-5">
            <div>
              <h1 className="text-2xl font-bold leading-[1.3] text-ink lg:text-[32px]">
                {p.name}
              </h1>
              <p className="mt-1 text-[13px] text-muted lg:mt-[5px] lg:text-sm">
                หมวดหมู่: {category?.name ?? p.category}
              </p>
            </div>

            {p.description && (
              <p className="text-sm leading-[1.7] text-ink-2 lg:text-[15px] lg:leading-[1.75]">
                {p.description}
              </p>
            )}

            <SpecTable product={p} />

            {/* CTA card */}
            <div className="flex flex-col gap-3 rounded-[14px] bg-surface-blue p-[20px_18px] lg:gap-3.5 lg:rounded-2xl lg:p-[24px_22px]">
              <p className="text-[15.5px] font-bold leading-[1.45] text-ink lg:text-[17px]">
                สนใจสินค้านี้? สอบถามราคาขายส่ง-ปลีกได้เลยครับ
              </p>
              <Link
                href={`/contact?product=${encodeURIComponent(p.name)}`}
                className="w-full rounded-[10px] bg-accent py-[14px] text-center text-[15px] font-bold text-accent-text no-underline hover:bg-accent-hover lg:rounded-[11px]"
              >
                สอบถามราคา
              </Link>
              <ContactActions />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
