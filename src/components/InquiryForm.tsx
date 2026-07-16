'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { InquirySchema } from '@/lib/inquiry-schema';
import { ContactActions } from '@/components/ContactActions';

type Status = { state: 'idle' | 'submitting' | 'success' } | { state: 'error'; message: string; fallback: boolean };

export function InquiryForm() {
  const sp = useSearchParams();
  const [status, setStatus] = useState<Status>({ state: 'idle' });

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
        body: JSON.stringify({ ...parsed.data, company: (raw.company as string) ?? '' }),
      });
      const body = await res.json();
      if (res.ok && body.ok) {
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
      <div className="flex gap-3 rounded-xl border border-success/35 bg-success-bg p-[18px]" role="status">
        <svg width="22" height="22" viewBox="0 0 24 24" className="shrink-0">
          <circle cx="12" cy="12" r="10" fill="#1E8E4A" />
          <path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div>
          <p className="text-[15.5px] font-bold text-[#175F35]">ส่งคำถามเรียบร้อยแล้ว</p>
          <p className="mt-1 text-[13.5px] leading-[1.6] text-[#2a6f44]">
            เราจะติดต่อกลับโดยเร็วที่สุดครับ ขอบคุณที่สนใจสินค้าของยินดี2018
          </p>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full rounded-[10px] border border-ink/18 bg-white px-3.5 py-3 text-sm text-ink placeholder:text-[#b5aca0] focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/15';

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3.5" noValidate>
      <div className="grid gap-3.5 lg:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-[13px] font-semibold text-ink lg:text-[13.5px]">
            ชื่อ <span className="text-error">*</span>
          </label>
          <input id="name" name="name" placeholder="กรอกชื่อของท่าน" className={inputCls} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="text-[13px] font-semibold text-ink lg:text-[13.5px]">
            เบอร์โทร
          </label>
          <input id="phone" name="phone" type="tel" placeholder="08x-xxx-xxxx" className={inputCls} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lineId" className="text-[13px] font-semibold text-ink lg:text-[13.5px]">
            LINE ID
          </label>
          <input id="lineId" name="lineId" placeholder="LINE ID ของท่าน" className={inputCls} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-[13px] font-semibold text-ink lg:text-[13.5px]">
            อีเมล
          </label>
          <input id="email" name="email" type="email" placeholder="name@example.com" className={inputCls} />
        </div>
      </div>

      <p className="rounded-lg bg-surface px-3 py-2.5 text-xs text-muted lg:text-[12.5px]">
        กรุณากรอกชื่อ และช่องทางติดต่ออย่างน้อย 1 ช่องทาง (เบอร์โทร, LINE ID หรืออีเมล)
      </p>

      <div className="grid gap-3.5 lg:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="product" className="text-[13px] font-semibold text-ink lg:text-[13.5px]">
            สินค้าที่สนใจ
          </label>
          <input id="product" name="product" defaultValue={sp.get('product') ?? ''} placeholder="เลือกสินค้า" className={inputCls} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="quantity" className="text-[13px] font-semibold text-ink lg:text-[13.5px]">
            จำนวนโดยประมาณ
          </label>
          <input id="quantity" name="quantity" placeholder="เช่น 10 ลัง หรือ 350 ใบ" className={inputCls} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-[13px] font-semibold text-ink lg:text-[13.5px]">
          ข้อความเพิ่มเติม
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          placeholder="รายละเอียดเพิ่มเติม หรือกำหนดการรับสินค้า"
          className={`${inputCls} min-h-[84px] lg:min-h-[96px]`}
        />
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">บริษัท</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      {status.state === 'error' && (
        <div className="flex flex-col gap-3 rounded-xl border border-error/35 bg-error-bg p-3.5" role="alert">
          <div className="flex gap-2.5">
            <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 shrink-0">
              <circle cx="12" cy="12" r="9" fill="#C0392B" />
              <path d="M12 7v6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="16.5" r="1.2" fill="#fff" />
            </svg>
            <p className="text-[13px] font-semibold leading-[1.55] text-[#8f2b1f]">{status.message}</p>
          </div>
          {status.fallback && <ContactActions />}
        </div>
      )}

      <button
        type="submit"
        disabled={status.state === 'submitting'}
        className="w-full rounded-[10px] bg-accent py-[14px] text-[15px] font-bold text-accent-text hover:bg-accent-hover disabled:bg-[#F0EBDF] disabled:text-[#b5aca0] lg:w-auto lg:self-start lg:min-w-[220px] lg:rounded-[11px] lg:py-[15px] lg:text-[15.5px]"
      >
        {status.state === 'submitting' ? 'กำลังส่ง…' : 'ส่งคำถาม'}
      </button>
    </form>
  );
}
