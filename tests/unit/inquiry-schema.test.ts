import { describe, it, expect } from 'vitest';
import { InquirySchema } from '@/lib/inquiry-schema';

describe('InquirySchema', () => {
  it('accepts name + phone only', () => {
    const r = InquirySchema.safeParse({ name: 'สมชาย', phone: '0812345678' });
    expect(r.success).toBe(true);
  });
  it('accepts name + email only', () => {
    expect(InquirySchema.safeParse({ name: 'สมชาย', email: 'a@b.com' }).success).toBe(true);
  });
  it('rejects missing name with a Thai message', () => {
    const r = InquirySchema.safeParse({ phone: '0812345678' });
    expect(r.success).toBe(false);
  });
  it('rejects when no contact channel is given', () => {
    const r = InquirySchema.safeParse({ name: 'สมชาย' });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toContain('ช่องทางติดต่อ');
  });
  it('rejects an invalid email', () => {
    expect(InquirySchema.safeParse({ name: 'ก', email: 'not-an-email' }).success).toBe(false);
  });
});
