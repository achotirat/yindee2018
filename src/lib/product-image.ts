import type { Product } from './schema';

export const productImage = (p: Product, index = 0): string => `/products/${p.slug}/${p.images[index]}`;
