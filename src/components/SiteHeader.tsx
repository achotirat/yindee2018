import Link from 'next/link';
import { site } from '@/lib/site';

export function SiteHeader() {
  return (
    <header className="border-b border-neutral-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-bold">
          {site.name} <span className="font-normal text-neutral-500">{site.tagline}</span>
        </Link>
        <nav className="flex gap-5 text-sm">
          <Link href="/">หน้าแรก</Link>
          <Link href="/products">สินค้า</Link>
          <Link href="/contact">ติดต่อเรา</Link>
        </nav>
      </div>
    </header>
  );
}
