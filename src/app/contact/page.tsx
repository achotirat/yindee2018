import { Suspense } from 'react';
import type { Metadata } from 'next';
import { InquiryForm } from '@/components/InquiryForm';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ติดต่อเรา',
  description: `สอบถามราคาขวดแก้ว ขายส่ง-ปลีก ${site.name} ทางฟอร์ม LINE หรือโทรศัพท์`,
};

export default function ContactPage() {
  return (
    <div className="space-y-8 py-10">
      <h1 className="text-3xl font-bold">ติดต่อเรา</h1>
      <div className="grid gap-10 md:grid-cols-[1fr_1.5fr]">
        <div className="space-y-4">
          <p>{site.description}</p>
          <p>
            ที่อยู่: {site.address}
            <br />
            เปิดทำการ: {site.hours}
          </p>
          <ContactActions />
        </div>
        <div>
          <h2 className="mb-4 text-xl font-bold">ส่งคำถามถึงเรา</h2>
          <Suspense>
            <InquiryForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
