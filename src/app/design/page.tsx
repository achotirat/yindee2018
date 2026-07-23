import { Suspense } from 'react';
import type { Metadata } from 'next';
import { DesignEditor } from '@/components/visualizer/DesignEditor';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ออกแบบขวดของคุณ',
  description: `เลือกสีเครื่องดื่ม ใส่โลโก้ แล้วดูขวดแก้วของคุณเป็นภาพโฆษณา — ส่งแบบให้ ${site.name} ประเมินราคาได้ทันที`,
};

export default function DesignPage() {
  return (
    <div className="space-y-8 py-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">ออกแบบขวดของคุณ</h1>
        <p className="max-w-2xl text-neutral-600">
          เลือกขวด เติมสีเครื่องดื่มของคุณ ใส่โลโก้หรือชื่อแบรนด์ แล้วดูสินค้าของคุณเป็นภาพโฆษณา
          พอใจแล้วส่งแบบมาสอบถามราคาได้เลย
        </p>
      </div>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-xl space-y-4" role="status" aria-label="กำลังโหลด">
            <div className="aspect-square w-full animate-pulse rounded-2xl bg-neutral-100" />
            <p className="text-center text-sm text-neutral-500">กำลังโหลดเครื่องมือออกแบบ…</p>
          </div>
        }
      >
        <DesignEditor />
      </Suspense>
    </div>
  );
}
