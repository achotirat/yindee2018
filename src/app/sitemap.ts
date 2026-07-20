import type { MetadataRoute } from 'next';
import { getProducts, productImage } from '@/lib/catalog';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: site.url, priority: 1, changeFrequency: 'weekly', lastModified },
    { url: `${site.url}/products`, priority: 0.9, changeFrequency: 'weekly', lastModified },
    { url: `${site.url}/contact`, priority: 0.8, changeFrequency: 'monthly', lastModified },
    ...getProducts().map((p) => ({
      url: `${site.url}/products/${p.slug}`,
      priority: 0.7,
      changeFrequency: 'weekly' as const,
      lastModified,
      images: p.images.map((_, i) => `${site.url}${productImage(p, i)}`),
    })),
  ];
}
