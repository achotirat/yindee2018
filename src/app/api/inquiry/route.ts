import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { InquirySchema, PNG_DATA_URI_PREFIX } from '@/lib/inquiry-schema';
import { createRateLimiter } from '@/lib/rate-limit';

const limiter = createRateLimiter(5, 10 * 60_000);
const FALLBACK_MSG = 'ส่งไม่สำเร็จ กรุณาติดต่อทาง LINE หรือโทรหาเรา';

export async function POST(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim();
  if (!limiter.check(ip)) {
    return NextResponse.json({ ok: false, error: 'ส่งคำขอถี่เกินไป กรุณาลองใหม่อีกครั้งภายหลัง' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  // Honeypot: bots fill the hidden "company" field. Pretend success, send nothing.
  if (typeof body === 'object' && body !== null && 'company' in body && (body as Record<string, unknown>).company) {
    return NextResponse.json({ ok: true });
  }

  const parsed = InquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  if (process.env.INQUIRY_DRY_RUN === '1') {
    console.log('[inquiry:dry-run]', { ...d, designImage: d.designImage ? `<${d.designImage.length} chars>` : '' });
    return NextResponse.json({ ok: true });
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.INQUIRY_FROM_EMAIL ?? 'Yindee2018 <onboarding@resend.dev>',
      to: process.env.INQUIRY_TO_EMAIL as string,
      subject: `[สอบถามราคา] ${d.product || 'ไม่ระบุสินค้า'}${d.quantity ? ` — ${d.quantity}` : ''}${d.designImage ? ' (แนบแบบดีไซน์)' : ''}`,
      text: [
        `ชื่อ: ${d.name}`,
        d.phone && `โทร: ${d.phone}`,
        d.lineId && `LINE: ${d.lineId}`,
        d.email && `อีเมล: ${d.email}`,
        d.product && `สินค้า: ${d.product}`,
        d.quantity && `จำนวน: ${d.quantity}`,
        d.message && `ข้อความ:\n${d.message}`,
        d.designSummary && `\n— แบบดีไซน์จากระบบออกแบบขวด —\n${d.designSummary}`,
      ]
        .filter(Boolean)
        .join('\n'),
      ...(d.designImage
        ? { attachments: [{ filename: 'bottle-design.png', content: d.designImage.slice(PNG_DATA_URI_PREFIX.length) }] }
        : {}),
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[inquiry] send failed:', err);
    return NextResponse.json({ ok: false, fallback: true, error: FALLBACK_MSG }, { status: 502 });
  }
}
