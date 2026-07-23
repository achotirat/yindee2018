import { describe, it, expect } from 'vitest';
import { InquirySchema, sanitizeDesignImage, PNG_DATA_URI_PREFIX, DESIGN_IMAGE_MAX_CHARS } from '@/lib/inquiry-schema';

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
  it('accepts an inquiry with design fields and passes them through', () => {
    const r = InquirySchema.safeParse({
      name: 'สมชาย',
      phone: '0812345678',
      designSummary: 'ขวด: ขวดกลมใส 250 มล.',
      designImage: `${PNG_DATA_URI_PREFIX}iVBORw0KGgo=`,
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.designSummary).toBe('ขวด: ขวดกลมใส 250 มล.');
      expect(r.data.designImage).toBe(`${PNG_DATA_URI_PREFIX}iVBORw0KGgo=`);
    }
  });

  it('silently drops a non-PNG or malformed designImage instead of failing', () => {
    const r = InquirySchema.safeParse({
      name: 'สมชาย',
      phone: '0812345678',
      designImage: 'data:image/svg+xml;base64,PHN2Zz4=',
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.designImage).toBe('');
  });

  it('drops an oversized designImage', () => {
    const big = PNG_DATA_URI_PREFIX + 'A'.repeat(DESIGN_IMAGE_MAX_CHARS);
    expect(sanitizeDesignImage(big)).toBe('');
  });

  it('drops base64 payloads with illegal characters', () => {
    expect(sanitizeDesignImage(`${PNG_DATA_URI_PREFIX}<script>`)).toBe('');
  });

  it('never 400s over a non-string designImage — coerces to empty string', () => {
    const r = InquirySchema.safeParse({ name: 'สมชาย', phone: '0812345678', designImage: 123 });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.designImage).toBe('');
  });

  it('never 400s over an overlong designSummary — truncates to 1500 chars', () => {
    const r = InquirySchema.safeParse({ name: 'สมชาย', phone: '0812345678', designSummary: 'ก'.repeat(1600) });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.designSummary).toHaveLength(1500);
  });

  it('rejects base64 with padding in the middle', () => {
    expect(sanitizeDesignImage('data:image/png;base64,A=B=')).toBe('');
  });
});
