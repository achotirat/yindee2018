import { z } from 'zod';

export const PNG_DATA_URI_PREFIX = 'data:image/png;base64,';
export const DESIGN_IMAGE_MAX_CHARS = 1_600_000; // ~1.2 MB decoded, inside Vercel's 4.5 MB body limit

export function sanitizeDesignImage(s: string): string {
  if (!s.startsWith(PNG_DATA_URI_PREFIX)) return '';
  if (s.length > DESIGN_IMAGE_MAX_CHARS) return '';
  const b64 = s.slice(PNG_DATA_URI_PREFIX.length);
  return /^[A-Za-z0-9+/]+={0,2}$/.test(b64) ? s : '';
}

export const InquirySchema = z
  .object({
    name: z.string().trim().min(1, 'กรุณากรอกชื่อ'),
    phone: z.string().trim().max(30).optional().default(''),
    lineId: z.string().trim().max(60).optional().default(''),
    email: z.union([z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง'), z.literal('')]).optional().default(''),
    product: z.string().trim().max(200).optional().default(''),
    quantity: z.string().trim().max(100).optional().default(''),
    message: z.string().trim().max(2000).optional().default(''),
    // Tolerant by design: the inquiry must never 400 over optional design fields.
    designSummary: z.unknown().optional().transform((v) => (typeof v === 'string' ? v.trim().slice(0, 1500) : '')),
    designImage: z.unknown().optional().transform((v) => (typeof v === 'string' ? sanitizeDesignImage(v) : '')),
  })
  .refine((d) => d.phone !== '' || d.lineId !== '' || d.email !== '', {
    message: 'กรุณาระบุช่องทางติดต่ออย่างน้อย 1 ช่องทาง (เบอร์โทร LINE ID หรืออีเมล)',
    path: ['phone'],
  });

export type Inquiry = z.infer<typeof InquirySchema>;
