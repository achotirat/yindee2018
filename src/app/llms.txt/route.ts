import { getProducts, getCategories } from '@/lib/catalog';
import { SHAPE_LABELS, COLOR_LABELS, type Product } from '@/lib/schema';
import { site } from '@/lib/site';

// llms.txt — a plain-text summary of the business and catalog for AI crawlers
// and answer engines (https://llmstxt.org). Generated from product data at
// build time so it never drifts from the catalog.

export const dynamic = 'force-static';

function productLine(p: Product): string {
  const specs = [
    `ความจุ ${p.capacityMl} มล.`,
    SHAPE_LABELS[p.shape],
    `สี${COLOR_LABELS[p.color]}`,
    p.neckSizeMm ? `ปากขวด ${p.neckSizeMm} มม.` : null,
    p.dimensions ? `สูง ${p.dimensions.heightMm} มม. เส้นผ่านศูนย์กลาง ${p.dimensions.diameterMm} มม.` : null,
    p.piecesPerBox ? `${p.piecesPerBox} ใบ/ลัง` : null,
  ].filter(Boolean);
  return `- [${p.name}](${site.url}/products/${p.slug}): ${specs.join(', ')}${p.description ? ` — ${p.description}` : ''}`;
}

export function GET() {
  const categories = getCategories();
  const products = getProducts();

  const sections = categories
    .map((c) => {
      const items = products.filter((p) => p.category === c.slug);
      if (items.length === 0) return null;
      return `### ${c.name}\n\n${items.map(productLine).join('\n')}`;
    })
    .filter(Boolean);

  const body = `# ${site.name} (${site.nameTh})

> ${site.name} จำหน่ายขวดแก้วขายส่งและปลีกในกรุงเทพฯ ประเทศไทย — ขวดแก้วใส ขวดแก้วสีชา
> และขวดทรงพิเศษ สำหรับน้ำผลไม้ สมุนไพร เครื่องดื่ม และบรรจุภัณฑ์ทั่วไป
> Yindee2018 is a glass bottle wholesaler and retailer in Bangkok, Thailand.

ข้อมูลสำคัญ:

- เว็บไซต์นี้ไม่แสดงราคา — สอบถามราคาขายส่ง-ปลีกผ่านฟอร์มติดต่อ LINE หรือโทรศัพท์เท่านั้น
  (Prices are not published; quotes are provided on inquiry.)
- โทร: ${site.phone}
- LINE: ${site.lineId} (${site.lineUrl})
- ที่อยู่: ${site.address}
- เวลาทำการ: ${site.hours}
- ติดต่อ/สอบถามราคา: ${site.url}/contact

## สินค้า (Products)

รายการสินค้าทั้งหมด: ${site.url}/products

${sections.join('\n\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
