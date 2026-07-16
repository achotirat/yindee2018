'use client';

import { useState } from 'react';
import Link from 'next/link';
import { site } from '@/lib/site';

function BottleLogo({ size = 'desktop' }: { size?: 'mobile' | 'desktop' }) {
  const box = size === 'mobile' ? 'w-9 h-9 rounded-[9px]' : 'w-[42px] h-[42px] rounded-[10px]';
  const svg = size === 'mobile' ? { w: 17, h: 21 } : { w: 20, h: 24 };
  return (
    <div className={`${box} bg-primary flex items-center justify-center shrink-0`}>
      <svg width={svg.w} height={svg.h} viewBox="0 0 22 26" fill="none">
        <path d="M8 1h6v2.5h-6z" fill="#fff" />
        <path d="M8.5 4.5h5v2c0 1.5 3.5 3 3.5 7v8.5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V13.5c0-4 3.5-5.5 3.5-7v-2z" fill="#F5C64F" />
      </svg>
    </div>
  );
}

const LineSvg = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff">
    <path d="M12 2C6.48 2 2 5.64 2 10.13c0 4.03 3.58 7.4 8.41 8.04.33.07.77.22.89.5.1.26.07.66.03.92l-.14.86c-.04.26-.2 1.01.89.55 1.08-.46 5.84-3.44 7.97-5.89C21.62 13.5 22 11.9 22 10.13 22 5.64 17.52 2 12 2z" />
  </svg>
);

const PhoneSvg = ({ size = 15, fill = '#fff' }: { size?: number; fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill={fill} />
  </svg>
);

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-ink/8 bg-white">
      <div className="flex items-center justify-between px-[18px] py-[14px] lg:px-12">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 no-underline lg:gap-3">
          <span className="lg:hidden"><BottleLogo size="mobile" /></span>
          <span className="hidden lg:block"><BottleLogo size="desktop" /></span>
          <div>
            <div className="text-base font-bold leading-[1.1] text-ink lg:text-[19px]">
              ยินดี<span className="text-primary">2018</span>
            </div>
            <div className="text-[9.5px] font-medium text-muted lg:text-[11px]">
              {site.tagline}
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-8 lg:flex">
          <nav className="flex gap-7">
            <Link href="/" className="text-[14.5px] font-semibold text-ink-2 no-underline hover:text-primary">
              หน้าแรก
            </Link>
            <Link href="/products" className="text-[14.5px] font-semibold text-ink-2 no-underline hover:text-primary">
              สินค้า
            </Link>
            <Link href="/contact" className="text-[14.5px] font-semibold text-ink-2 no-underline hover:text-primary">
              ติดต่อเรา
            </Link>
          </nav>
          <Link
            href="/contact"
            className="rounded-[10px] bg-accent px-[22px] py-[11px] text-sm font-bold text-accent-text no-underline hover:bg-accent-hover"
          >
            สอบถามราคา
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(true)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] border-0 bg-transparent lg:hidden"
          aria-label="เปิดเมนู"
        >
          <span className="h-0.5 w-5 rounded-full bg-ink" />
          <span className="h-0.5 w-5 rounded-full bg-ink" />
          <span className="h-0.5 w-5 rounded-full bg-ink" />
        </button>
      </div>

      {/* Mobile overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden">
          <div className="flex items-center justify-between border-b border-ink/8 px-[18px] py-[14px]">
            <Link href="/" className="flex items-center gap-2.5 no-underline" onClick={() => setMenuOpen(false)}>
              <BottleLogo size="mobile" />
              <div>
                <div className="text-base font-bold leading-[1.1] text-ink">
                  ยินดี<span className="text-primary">2018</span>
                </div>
                <div className="text-[9.5px] font-medium text-muted">{site.tagline}</div>
              </div>
            </Link>
            <button
              onClick={() => setMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-[10px] border-0 bg-surface-blue"
              aria-label="ปิดเมนู"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 3l10 10M13 3L3 13" stroke="#2E62B5" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <nav className="flex flex-col px-[18px] pt-2.5">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-[10px] bg-surface-blue px-[14px] py-[15px] text-base font-bold text-primary no-underline"
            >
              หน้าแรก
            </Link>
            <Link
              href="/products"
              onClick={() => setMenuOpen(false)}
              className="px-[14px] py-[15px] text-base font-semibold text-ink no-underline"
            >
              สินค้า
            </Link>
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="px-[14px] py-[15px] text-base font-semibold text-ink no-underline"
            >
              ติดต่อเรา
            </Link>
          </nav>
          <div className="mt-auto flex gap-2.5 px-[18px] pb-8 pt-4">
            <a
              href={site.lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-[7px] rounded-[10px] bg-line-green py-3 text-sm font-bold text-white no-underline"
            >
              <LineSvg />LINE
            </a>
            <a
              href={site.phoneHref}
              className="flex flex-1 items-center justify-center gap-[7px] rounded-[10px] bg-primary py-3 text-sm font-bold text-white no-underline"
            >
              <PhoneSvg />โทรเลย
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
