import { z } from 'zod';

export const InquirySchema = z
  .object({
    name: z.string().trim().min(1, 'กรุณากรอกชื่อ'),
    phone: z.string().trim().max(30).optional().default(''),
    lineId: z.string().trim().max(60).optional().default(''),
    email: z.union([z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง'), z.literal('')]).optional().default(''),
    product: z.string().trim().max(200).optional().default(''),
    quantity: z.string().trim().max(100).optional().default(''),
    message: z.string().trim().max(2000).optional().default(''),
  })
  .refine((d) => d.phone !== '' || d.lineId !== '' || d.email !== '', {
    message: 'กรุณาระบุช่องทางติดต่ออย่างน้อย 1 ช่องทาง (เบอร์โทร LINE ID หรืออีเมล)',
    path: ['phone'],
  });

export type Inquiry = z.infer<typeof InquirySchema>;
