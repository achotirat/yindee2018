import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getFeaturedProducts, getCategories } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';
import { og } from '@/lib/seo';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: og({ url: '/', images: ['/products/round-clear-250/01.jpg'] }),
};

export default function HomePage() {
  const featured = getFeaturedProducts();
  const categories = getCategories();
  return (
    <>
      {/* Hero */}
      <section className="bg-surface px-5 py-7 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12">
          <div className="flex flex-col gap-4 lg:gap-[18px]">
            <div className="text-xs font-bold tracking-[1px] text-primary lg:text-[13px] lg:tracking-[1.2px]">
              {site.nameTh} {site.tagline}
            </div>
            <h1 className="text-[30px] font-bold leading-[1.25] text-ink lg:text-[46px] lg:leading-[1.2]">
              ขวดแก้วคุณภาพ
              <br />
              สำหรับธุรกิจของท่าน
            </h1>
            <p className="text-[14.5px] leading-[1.65] text-ink-2 lg:max-w-[480px] lg:text-[16.5px] lg:leading-[1.7]">
              {site.description}
            </p>
            <div className="mt-1 flex gap-3 lg:mt-[6px] lg:gap-3">
              <Link
                href="/products"
                className="flex-1 rounded-[10px] bg-accent px-4 py-[14px] text-center text-[15px] font-bold text-accent-text no-underline hover:bg-accent-hover lg:flex-initial lg:px-[30px] lg:py-[15px] lg:text-base"
              >
                ดูสินค้าทั้งหมด
              </Link>
              <Link
                href="/contact"
                className="flex-1 rounded-[10px] border-[1.5px] border-primary bg-white px-4 py-[14px] text-center text-[15px] font-semibold text-primary no-underline hover:bg-surface-blue lg:flex-initial lg:px-[30px] lg:py-[15px] lg:text-base"
              >
                สอบถามราคา
              </Link>
            </div>
          </div>
          <div className="mt-4 h-[210px] overflow-hidden rounded-[14px] bg-white lg:mt-0 lg:h-[400px] lg:rounded-[18px]">
            <Image
              src="/products/round-clear-250/01.jpg"
              alt="ขวดแก้วใสทรงกลม สินค้าขายส่งจากยินดี2018"
              width={800}
              height={400}
              className="h-full w-full object-contain"
              priority
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white px-5 py-5 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-3.5 text-xl font-bold text-ink lg:mb-[22px] lg:text-[26px]">
            หมวดหมู่สินค้า
          </h2>
          {/* Mobile: list rows */}
          <div className="flex flex-col gap-3 lg:hidden">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/products?category=${c.slug}`}
                className="flex items-center gap-3.5 rounded-xl border border-ink/10 p-3 no-underline"
              >
                <div className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-white">
                  <Image src={c.coverImage} alt={c.name} width={76} height={76} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-[15.5px] font-bold text-ink">{c.name}</p>
                  <p className="mt-[3px] text-[12.5px] leading-[1.5] text-muted">{c.description}</p>
                </div>
                <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0">
                  <path d="M6 3l5 5-5 5" stroke="#2E62B5" strokeWidth="2" strokeLinecap="round" fill="none" />
                </svg>
              </Link>
            ))}
          </div>
          {/* Desktop: 3-col grid */}
          <div className="hidden gap-[22px] lg:grid lg:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/products?category=${c.slug}`}
                className="group overflow-hidden rounded-2xl border border-ink/10 no-underline"
              >
                <div className="h-[190px] bg-white">
                  <Image src={c.coverImage} alt={c.name} width={400} height={190} className="h-full w-full object-contain" />
                </div>
                <div className="p-5">
                  <p className="text-[17.5px] font-bold text-ink">{c.name}</p>
                  <p className="mt-[5px] text-[13.5px] leading-[1.6] text-muted">{c.description}</p>
                  <p className="mt-2.5 text-[13.5px] font-bold text-primary">ดูสินค้า →</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="bg-surface px-5 py-5 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-3.5 flex items-baseline justify-between lg:mb-[22px]">
            <h2 className="text-xl font-bold text-ink lg:text-[26px]">สินค้าแนะนำ</h2>
            <Link href="/products" className="text-[13px] font-semibold text-primary no-underline lg:text-[14.5px] lg:font-bold">
              ดูทั้งหมด →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-[22px]">
            {featured.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA strip */}
      <section className="bg-primary-dark px-5 py-5 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="mb-3.5 lg:mb-0">
            <h2 className="text-[19px] font-bold leading-[1.4] text-white lg:text-2xl">
              สนใจสินค้า ติดต่อเราได้เลย
            </h2>
            <p className="mt-1 text-[13.5px] leading-[1.6] text-white/75 lg:mt-[6px] lg:text-[14.5px]">
              ทีมงานยินดีให้คำแนะนำเรื่องขนาด ตอบกลับรวดเร็วในเวลาทำการครับ
            </p>
          </div>
          <div className="w-full lg:w-auto">
            <ContactActions variant="dark" />
          </div>
        </div>
      </section>
    </>
  );
}
