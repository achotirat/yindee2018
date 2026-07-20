import { Suspense } from 'react';
import type { Metadata } from 'next';
import { InquiryForm } from '@/components/InquiryForm';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';
import { og } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'ติดต่อเรา',
  description: `สอบถามราคาขวดแก้ว ขายส่ง-ปลีก ${site.name} ทางฟอร์ม LINE หรือโทรศัพท์`,
  alternates: { canonical: '/contact' },
  openGraph: og({ url: '/contact' }),
};

export default function ContactPage() {
  return (
    <div className="bg-white px-5 py-5 lg:px-12 lg:py-11">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-5 text-2xl font-bold text-ink lg:mb-7 lg:text-[30px]">ติดต่อเรา</h1>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-12">
          {/* Left: business info */}
          <div className="rounded-[14px] bg-surface p-5 lg:rounded-[18px] lg:p-[28px_26px]">
            <div className="flex flex-col gap-4">
              <p className="text-sm leading-[1.7] text-ink-2 lg:text-[15px] lg:leading-[1.75]">
                จำหน่ายขวดแก้วขายส่งและปลีก ยินดีให้คำปรึกษาเรื่องบรรจุภัณฑ์สำหรับธุรกิจของท่านครับ
              </p>

              {/* Address */}
              <div className="flex gap-2.5 lg:gap-3">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="mt-0.5 shrink-0 lg:h-[18px] lg:w-[18px]">
                  <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z" stroke="#2E62B5" strokeWidth="2" />
                  <circle cx="12" cy="9" r="2.5" fill="#2E62B5" />
                </svg>
                <p className="text-[13px] leading-[1.6] text-ink lg:text-sm lg:leading-[1.65]">
                  {site.address}
                </p>
              </div>

              {/* Hours */}
              <div className="flex items-center gap-2.5 lg:gap-3">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 lg:h-[18px] lg:w-[18px]">
                  <circle cx="12" cy="12" r="9" stroke="#2E62B5" strokeWidth="2" />
                  <path d="M12 7v5l3.5 2" stroke="#2E62B5" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="text-[13px] text-ink lg:text-sm">{site.hours}</p>
              </div>

              <ContactActions />

              {/* Map placeholder */}
              <div className="h-[140px] overflow-hidden rounded-[10px] bg-surface-blue lg:h-[200px] lg:rounded-xl" />
            </div>
          </div>

          {/* Right: inquiry form */}
          <div className="flex flex-col gap-3.5 lg:gap-4">
            <h2 className="text-[17px] font-bold text-ink lg:text-[19px]">ส่งคำถามถึงเรา</h2>
            <Suspense>
              <InquiryForm />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
