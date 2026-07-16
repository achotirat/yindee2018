import { z } from 'zod';

const slug = z.string().regex(/^[a-z0-9-]+$/, 'slug must be lowercase letters, digits, hyphens');

export const CategorySchema = z
  .object({
    slug,
    name: z.string().min(1),
    description: z.string().default(''),
    coverImage: z.string().min(1),
  })
  .strict();

export const ProductSchema = z
  .object({
    slug,
    name: z.string().min(1),
    category: z.string().min(1),
    capacityMl: z.number().int().positive(),
    shape: z.enum(['round', 'square', 'flat', 'jar', 'spray', 'pump']),
    color: z.enum(['clear', 'amber', 'green', 'blue', 'frosted']),
    neckSizeMm: z.number().positive().optional(),
    capOptions: z.array(z.string()).default([]),
    dimensions: z.object({ heightMm: z.number().positive(), diameterMm: z.number().positive() }).optional(),
    piecesPerBox: z.number().int().positive().optional(),
    description: z.string().default(''),
    images: z.array(z.string().min(1)).min(1),
    featured: z.boolean().default(false),
    available: z.boolean().default(true),
  })
  .strict();

export type Product = z.infer<typeof ProductSchema>;
export type Category = z.infer<typeof CategorySchema>;

export const SHAPE_LABELS: Record<Product['shape'], string> = {
  round: 'ขวดกลม',
  square: 'ขวดเหลี่ยม',
  flat: 'ขวดแบน',
  jar: 'โหล/กระปุก',
  spray: 'ขวดสเปรย์',
  pump: 'ขวดปั๊ม',
};

export const COLOR_LABELS: Record<Product['color'], string> = {
  clear: 'ใส',
  amber: 'สีชา',
  green: 'สีเขียว',
  blue: 'สีฟ้า',
  frosted: 'ขุ่น/พ่นทราย',
};
