import { describe, it, expect, vi, beforeEach } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('resend', () => ({
  Resend: vi.fn(() => ({ emails: { send: sendMock } })),
}));

import { POST } from '@/app/api/inquiry/route';

let ipCounter = 0;
const req = (body: unknown, ip = `10.0.0.${++ipCounter}`) =>
  new Request('http://localhost/api/inquiry', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });
const valid = { name: 'สมชาย', phone: '0812345678', product: 'ขวดกลมใส 250 มล.', quantity: '10 ลัง' };

beforeEach(() => {
  sendMock.mockReset().mockResolvedValue({ data: { id: 'x' }, error: null });
  process.env.RESEND_API_KEY = 'test-key';
  process.env.INQUIRY_TO_EMAIL = 'owner@example.com';
  delete process.env.INQUIRY_DRY_RUN;
});

describe('POST /api/inquiry', () => {
  it('sends email and returns 200 for a valid inquiry', async () => {
    const res = await POST(req(valid));
    expect(res.status).toBe(200);
    expect(sendMock).toHaveBeenCalledOnce();
    const arg = sendMock.mock.calls[0][0];
    expect(arg.to).toBe('owner@example.com');
    expect(arg.subject).toContain('ขวดกลมใส 250 มล.');
  });
  it('returns 400 with Thai error for invalid body', async () => {
    const res = await POST(req({ name: '' }));
    expect(res.status).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });
  it('returns fake 200 and sends nothing when honeypot is filled', async () => {
    const res = await POST(req({ ...valid, company: 'spam corp' }));
    expect(res.status).toBe(200);
    expect(sendMock).not.toHaveBeenCalled();
  });
  it('returns 502 with fallback flag when email send fails', async () => {
    sendMock.mockRejectedValue(new Error('resend down'));
    const res = await POST(req(valid));
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.fallback).toBe(true);
  });
  it('rate limits the 6th request from the same IP', async () => {
    const ip = '10.9.9.9';
    for (let i = 0; i < 5; i++) expect((await POST(req(valid, ip))).status).toBe(200);
    expect((await POST(req(valid, ip))).status).toBe(429);
  });
  it('skips sending in dry-run mode', async () => {
    process.env.INQUIRY_DRY_RUN = '1';
    const res = await POST(req(valid));
    expect(res.status).toBe(200);
    expect(sendMock).not.toHaveBeenCalled();
  });
  it('attaches the design PNG and includes the summary in the body', async () => {
    const res = await POST(
      req({
        ...valid,
        designSummary: 'ขวด: ขวดกลมใส 250 มล.\nสีเครื่องดื่ม: ชาไทย (#C75B12)',
        designImage: 'data:image/png;base64,iVBORw0KGgo=',
      })
    );
    expect(res.status).toBe(200);
    const arg = sendMock.mock.calls[0][0];
    expect(arg.subject).toContain('(แนบแบบดีไซน์)');
    expect(arg.text).toContain('ชาไทย (#C75B12)');
    expect(arg.attachments).toEqual([{ filename: 'bottle-design.png', content: 'iVBORw0KGgo=' }]);
  });

  it('sends without attachment when designImage is invalid', async () => {
    const res = await POST(req({ ...valid, designImage: 'data:image/gif;base64,R0lGOD=' }));
    expect(res.status).toBe(200);
    const arg = sendMock.mock.calls[0][0];
    expect(arg.attachments).toBeUndefined();
    expect(arg.subject).not.toContain('(แนบแบบดีไซน์)');
  });
});
