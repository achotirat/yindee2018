'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { InquirySchema } from '@/lib/inquiry-schema';
import { ContactActions } from '@/components/ContactActions';
import {
  loadDesignHandoff,
  clearDesignHandoff,
  type DesignHandoff,
} from '@/components/visualizer/design-handoff';

type Status = { state: 'idle' | 'submitting' | 'success' } | { state: 'error'; message: string; fallback: boolean };

export function InquiryForm() {
  const sp = useSearchParams();
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const [design, setDesign] = useState<DesignHandoff | null>(null);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- hydration-safe one-shot read of sessionStorage after mount */
    if (sp.get('design') === '1') setDesign(loadDesignHandoff(window.sessionStorage));
    else setDesign(null);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [sp]);

  function removeDesign() {
    clearDesignHandoff(window.sessionStorage);
    setDesign(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());
    const parsed = InquirySchema.safeParse(raw);
    if (!parsed.success) {
      setStatus({ state: 'error', message: parsed.error.issues[0].message, fallback: false });
      return;
    }
    setStatus({ state: 'submitting' });
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...parsed.data,
          company: (raw.company as string) ?? '',
          designSummary: design?.summary ?? '',
          designImage: design?.image ?? '',
        }),
      });
      const body = await res.json();
      if (res.ok && body.ok) {
        clearDesignHandoff(window.sessionStorage);
        setStatus({ state: 'success' });
      } else {
        setStatus({ state: 'error', message: body.error ?? 'เกิดข้อผิดพลาด กรุณาลองใหม่', fallback: Boolean(body.fallback) });
      }
    } catch {
      setStatus({ state: 'error', message: 'ส่งไม่สำเร็จ กรุณาติดต่อทาง LINE หรือโทรหาเรา', fallback: true });
    }
  }

  if (status.state === 'success') {
    return (
      <div className="space-y-3 rounded-xl bg-green-50 p-6" role="status">
        <p className="font-medium text-green-800">ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด</p>
        <p className="text-sm text-green-700">หากต้องการคำตอบด่วน ติดต่อทาง LINE หรือโทรหาเราได้เลย</p>
        <ContactActions />
      </div>
    );
  }

  const inputCls = 'w-full rounded-lg border border-neutral-300 px-3 py-2';
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {design && (
        <div className="flex items-start gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          {design.image && (
            // eslint-disable-next-line @next/next/no-img-element -- user-generated data-URI preview, not a catalog product photo
            <img src={design.image} alt="แบบดีไซน์ขวดของคุณ" className="h-24 w-24 rounded-lg border border-amber-200 object-cover" />
          )}
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium text-amber-900">แนบแบบดีไซน์ขวดของคุณมาด้วย</p>
            <p className="whitespace-pre-wrap text-xs text-amber-800">{design.summary}</p>
            <button type="button" onClick={removeDesign} className="text-xs text-amber-700 underline">
              ลบแบบดีไซน์ออก
            </button>
          </div>
        </div>
      )}
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">ชื่อ *</label>
        <input id="name" name="name" className={inputCls} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium">เบอร์โทร</label>
          <input id="phone" name="phone" type="tel" className={inputCls} />
        </div>
        <div>
          <label htmlFor="lineId" className="mb-1 block text-sm font-medium">LINE ID</label>
          <input id="lineId" name="lineId" className={inputCls} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">อีเมล</label>
          <input id="email" name="email" type="email" className={inputCls} />
        </div>
      </div>
      <p className="text-xs text-neutral-500">กรอกช่องทางติดต่ออย่างน้อย 1 ช่องทาง</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="product" className="mb-1 block text-sm font-medium">สินค้าที่สนใจ</label>
          <input id="product" name="product" defaultValue={sp.get('product') ?? ''} className={inputCls} />
        </div>
        <div>
          <label htmlFor="quantity" className="mb-1 block text-sm font-medium">จำนวนโดยประมาณ</label>
          <input id="quantity" name="quantity" placeholder="เช่น 10 ลัง" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="mb-1 block text-sm font-medium">ข้อความเพิ่มเติม</label>
        <textarea id="message" name="message" rows={4} className={inputCls} />
      </div>
      {/* Honeypot: hidden from humans; bots that fill it get a fake success. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">บริษัท</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {status.state === 'error' && (
        <div className="space-y-3 rounded-lg bg-red-50 p-4" role="alert">
          <p className="text-sm text-red-700">{status.message}</p>
          {status.fallback && <ContactActions />}
        </div>
      )}
      <button type="submit" disabled={status.state === 'submitting'} className="rounded-lg bg-neutral-900 px-6 py-3 font-medium text-white disabled:opacity-50">
        {status.state === 'submitting' ? 'กำลังส่ง…' : 'ส่งคำถาม'}
      </button>
    </form>
  );
}
