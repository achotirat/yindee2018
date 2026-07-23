import Link from 'next/link';
import Image from 'next/image';
import { getFeaturedProducts, getCategories } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';
import { BottleScene } from '@/components/visualizer/BottleScene';
import { DEFAULT_DESIGN, type DesignState } from '@/components/visualizer/design-state';

const TEASER_DESIGN: DesignState = {
  ...DEFAULT_DESIGN,
  brandName: 'แบรนด์ของคุณ',
  scene: 'cafe',
  tagline: 'ขวดของคุณ สีของคุณ โลโก้ของคุณ',
};

export default function HomePage() {
  const featured = getFeaturedProducts();
  const categories = getCategories();
  return (
    <div className="space-y-16 py-10">
      <section className="space-y-4 text-center">
        <h1 className="text-4xl font-bold">{site.name}</h1>
        <p className="text-xl text-neutral-600">{site.tagline}</p>
        <p className="mx-auto max-w-xl text-neutral-600">{site.description}</p>
        <div className="flex justify-center gap-3">
          <Link href="/products" className="rounded-lg bg-neutral-900 px-6 py-3 font-medium text-white">
            ดูสินค้าทั้งหมด
          </Link>
          <Link href="/contact" className="rounded-lg border border-neutral-300 px-6 py-3 font-medium">
            สอบถามราคา
          </Link>
        </div>
      </section>

      <section className="grid gap-6 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100 p-8 sm:grid-cols-2 sm:items-center">
        <div className="space-y-3">
          <h2 className="text-2xl font-bold">ออกแบบขวดของคุณเอง</h2>
          <p className="text-neutral-600">
            เลือกสีเครื่องดื่ม ใส่โลโก้ของแบรนด์ แล้วดูขวดของคุณเป็นภาพโฆษณา — ส่งแบบให้เราประเมินราคาได้ทันที
          </p>
          <Link href="/design" className="inline-block rounded-lg bg-neutral-900 px-6 py-3 font-medium text-white">
            ลองออกแบบเลย
          </Link>
        </div>
        <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-xl">
          <BottleScene design={TEASER_DESIGN} idPrefix="teaser" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">หมวดหมู่สินค้า</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {categories.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="overflow-hidden rounded-xl border border-neutral-200">
              <Image src={c.coverImage} alt={c.name} width={400} height={300} className="aspect-[4/3] w-full object-cover" />
              <div className="p-3">
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-neutral-500">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">สินค้าแนะนำ</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-neutral-50 p-8 text-center">
        <h2 className="text-2xl font-bold">สนใจสินค้า ติดต่อเราได้เลย</h2>
        <p className="text-neutral-600">ขายส่ง-ปลีก ยินดีให้คำปรึกษาเรื่องบรรจุภัณฑ์แก้ว</p>
        <div className="flex justify-center">
          <ContactActions />
        </div>
      </section>
    </div>
  );
}
