import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/catalog';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, priority: 1 },
    { url: `${site.url}/products`, priority: 0.9 },
    { url: `${site.url}/design`, priority: 0.9 },
    { url: `${site.url}/contact`, priority: 0.8 },
    ...getProducts().map((p) => ({ url: `${site.url}/products/${p.slug}`, priority: 0.7 })),
  ];
}
