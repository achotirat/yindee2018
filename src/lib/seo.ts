import { site } from './site';
import { SHAPE_LABELS, COLOR_LABELS, type Product, type Category } from './schema';
import { productImage } from './product-image';

// Structured data (JSON-LD) builders for SEO and generative-engine (AI search)
// optimization. Business decision: no prices anywhere — never emit Offer/price.

// Next.js metadata merging is shallow: a page-level `openGraph` object fully
// replaces the layout's, so shared fields must be re-spread on every page.
export function og(overrides: Record<string, unknown> = {}) {
  return { type: 'website', siteName: site.name, locale: 'th_TH', ...overrides } as const;
}

export const keywords = [
  'ขวดแก้ว',
  'ขวดแก้วขายส่ง',
  'ขวดแก้วราคาส่ง',
  'ขวดแก้วใส',
  'ขวดแก้วสีชา',
  'ขวดน้ำผลไม้',
  'ขวดสมุนไพร',
  'บรรจุภัณฑ์แก้ว',
  'ขายส่งขวดแก้ว กรุงเทพ',
];

const address = {
  '@type': 'PostalAddress',
  streetAddress: '939 ซอยรัชดา3 แยก 16 (ซอยสุทธิพร)',
  addressLocality: 'เขตดินแดง',
  addressRegion: 'กรุงเทพมหานคร',
  postalCode: '10400',
  addressCountry: 'TH',
};

export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WholesaleStore',
    '@id': `${site.url}/#business`,
    name: site.name,
    alternateName: site.nameTh,
    description: site.description,
    url: site.url,
    telephone: '+66819596661',
    address,
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '08:00',
      closes: '17:00',
    },
    sameAs: [site.lineUrl],
    priceRange: 'สอบถามราคา',
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    url: site.url,
    inLanguage: 'th',
    publisher: { '@id': `${site.url}/#business` },
  };
}

export function productJsonLd(p: Product, category?: Category) {
  const additionalProperty = [
    p.neckSizeMm && {
      '@type': 'PropertyValue',
      name: 'ขนาดปากขวด',
      value: p.neckSizeMm,
      unitText: 'มม.',
    },
    p.dimensions && {
      '@type': 'PropertyValue',
      name: 'ขนาด (สูง × เส้นผ่านศูนย์กลาง)',
      value: `${p.dimensions.heightMm} × ${p.dimensions.diameterMm} มม.`,
    },
    p.piecesPerBox && {
      '@type': 'PropertyValue',
      name: 'จำนวนต่อลัง',
      value: p.piecesPerBox,
      unitText: 'ใบ',
    },
  ].filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${site.url}/products/${p.slug}#product`,
    name: p.name,
    sku: p.slug,
    description: p.description || `${p.name} ขายส่ง-ปลีก โดย ${site.name}`,
    url: `${site.url}/products/${p.slug}`,
    image: p.images.map((_, i) => `${site.url}${productImage(p, i)}`),
    brand: { '@type': 'Brand', name: site.name },
    category: category?.name ?? p.category,
    material: 'แก้ว',
    color: COLOR_LABELS[p.color],
    pattern: SHAPE_LABELS[p.shape],
    size: `${p.capacityMl} ml`,
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; url?: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: `${site.url}${item.url}` } : {}),
    })),
  };
}
