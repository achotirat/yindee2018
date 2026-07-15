# Yindee2018 Product Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Yindee2018 glass-bottle catalog website: static Next.js pages from repo JSON data, with an inquiry flow (form → email via Resend, LINE deep link, tel link).

**Architecture:** All pages statically generated from zod-validated JSON files in `data/`; the only server code is `POST /api/inquiry`. Client-side catalog filtering synced to URL params. Minimal styling now — the final UI pass is gated on the owner's Claude Design handoff (Phase 2).

**Tech Stack:** Next.js (App Router, latest), TypeScript strict, Tailwind CSS 4, zod, Resend, Vitest, Playwright, sharp (dev-only, placeholder images).

**Spec:** `docs/superpowers/specs/2026-07-10-yindee2018-website-design.md`

## Global Constraints

- Thai language only — all UI copy in Thai. No i18n plumbing, no `/en` routes.
- No prices anywhere on the site. No price field in any schema.
- No database, no CMS. Products = `data/products/*.json`; a malformed file must fail the build loudly.
- An inquiry must never dead-end: on email failure show Thai fallback with LINE button + phone.
- Product photos only via `next/image` — never raw `<img>`.
- Font is Google Sans (self-hosted, `src/fonts/`), weights 400–700; never load fonts from a CDN.
- Code, comments, commit messages in English; UI copy in Thai.
- Secrets (`RESEND_API_KEY`, `INQUIRY_TO_EMAIL`) only in env vars / `.env.local`, never committed.
- TypeScript strict mode; `npm run build` must pass at the end of every task.
- Owner-content markers: values commented `// OWNER:` (phone, LINE ID, address, hours) are intentional stand-ins the owner will replace — do not "fix" them, do not block on them.

## File Structure

```
data/
  categories.json               # category list
  products/*.json               # one file per product
public/products/<slug>/01.jpg   # product photos (placeholders for now)
scripts/placeholder-images.mjs  # dev-only: generates placeholder JPEGs
src/
  fonts/GoogleSans-Thai.woff2   # subsetted variable font (Task 2)
  lib/
    schema.ts                   # zod: ProductSchema, CategorySchema (+types, labels)
    catalog.ts                  # load + validate data dir, accessors
    filter.ts                   # pure catalog filter logic + URL param codec
    rate-limit.ts               # tiny in-memory rate limiter
    inquiry-schema.ts           # zod schema shared by form + API route
    site.ts                     # business constants (name, phone, LINE, hours)
  app/
    fonts.ts                    # next/font/local loader
    layout.tsx                  # html lang="th", font, header/footer
    page.tsx                    # home
    products/page.tsx           # catalog (filters)
    products/[slug]/page.tsx    # product detail + JSON-LD
    contact/page.tsx            # inquiry form + contact info
    api/inquiry/route.ts        # POST: validate → Resend email
    sitemap.ts, robots.ts
  components/
    SiteHeader.tsx, SiteFooter.tsx
    ProductCard.tsx             # grid card
    CatalogView.tsx             # client: filters + grid, URL-synced
    Gallery.tsx                 # client: image gallery
    SpecTable.tsx               # product spec rows
    ContactActions.tsx          # LINE button + tel link
    InquiryForm.tsx             # client: validated form → /api/inquiry
tests/
  unit/*.test.ts                # Vitest
  fixtures/                     # catalog test data
  e2e/inquiry.spec.ts           # Playwright smoke
vitest.config.ts, playwright.config.ts
```

---

### Task 1: Scaffold Next.js app

**Files:**
- Create: entire Next.js scaffold (`package.json`, `src/app/*`, `tsconfig.json`, …) merged into the existing repo (which already has `CLAUDE.md`, `docs/`, `src/fonts/`)

**Interfaces:**
- Produces: working `npm run dev` / `npm run build`; `@/*` alias → `src/*`; Tailwind 4 via `src/app/globals.css`

- [ ] **Step 1: Scaffold into a temp dir (create-next-app refuses non-empty dirs), merge, install**

```bash
npx create-next-app@latest /tmp/yd-scaffold --yes --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --skip-install
rsync -a --exclude='.git' /tmp/yd-scaffold/ /Users/temtem/projects/yindee2018/
rm -rf /tmp/yd-scaffold
npm install
```

- [ ] **Step 2: Verify build passes**

Run: `npm run build`
Expected: build succeeds, `/` route listed as static (○).

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "chore: scaffold Next.js app (TS, Tailwind, App Router, src dir)"
```

---

### Task 2: Google Sans font pipeline

**Files:**
- Create: `src/fonts/GoogleSans-Thai.woff2`, `src/app/fonts.ts`
- Modify: `src/app/layout.tsx` (temporary minimal version; Task 9 rewrites it)

**Interfaces:**
- Produces: `googleSans` export from `@/app/fonts` (`next/font/local`, weight `'400 700'`), `<html lang="th">`

- [ ] **Step 1: Instance the variable font (drop GRAD/opsz, keep wght 400–700) and subset to Thai+Latin woff2**

```bash
python3 -m venv /tmp/fontenv && /tmp/fontenv/bin/pip install -q fonttools brotli
/tmp/fontenv/bin/fonttools varLib.instancer src/fonts/GoogleSans-Variable.ttf GRAD=0 opsz=18 wght=400:700 -o /tmp/gs-inst.ttf
/tmp/fontenv/bin/pyftsubset /tmp/gs-inst.ttf --flavor=woff2 --layout-features='*' \
  --unicodes="U+0000-00FF,U+0E00-0E7F,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026" \
  --output-file=src/fonts/GoogleSans-Thai.woff2
ls -l src/fonts/GoogleSans-Thai.woff2
```

Expected: `GoogleSans-Thai.woff2` exists and is **under 500 KB** (typically 150–350 KB). If larger, stop and investigate.

- [ ] **Step 2: Create the font loader**

```ts
// src/app/fonts.ts
import localFont from 'next/font/local';

export const googleSans = localFont({
  src: '../fonts/GoogleSans-Thai.woff2',
  weight: '400 700',
  display: 'swap',
});
```

- [ ] **Step 3: Wire into layout (minimal for now)**

Replace the scaffold's `src/app/layout.tsx` with:

```tsx
import type { Metadata } from 'next';
import { googleSans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Yindee2018',
  description: 'ขวดแก้ว ขายส่ง-ปลีก',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${googleSans.className} antialiased`}>{children}</body>
    </html>
  );
}
```

- [ ] **Step 4: Verify build passes**

Run: `npm run build`
Expected: PASS, no font errors.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: self-host Google Sans (Thai+Latin subset, wght 400-700)"
```

---

### Task 3: Vitest setup + data schemas (TDD)

**Files:**
- Create: `vitest.config.ts`, `src/lib/schema.ts`, `tests/unit/schema.test.ts`
- Modify: `package.json` (scripts + devDeps)

**Interfaces:**
- Produces:
  - `ProductSchema`, `CategorySchema` (zod, `.strict()`), types `Product`, `Category`
  - `SHAPE_LABELS: Record<Product['shape'], string>`, `COLOR_LABELS: Record<Product['color'], string>` (Thai labels)
  - shapes: `'round'|'square'|'flat'|'jar'|'spray'|'pump'`; colors: `'clear'|'amber'|'green'|'blue'|'frosted'`
  - **No price field — by design.**

- [ ] **Step 1: Install and configure Vitest**

```bash
npm install -D vitest
```

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: { environment: 'node', include: ['tests/unit/**/*.test.ts'] },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
});
```

Add to `package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 2: Write the failing tests**

```ts
// tests/unit/schema.test.ts
import { describe, it, expect } from 'vitest';
import { ProductSchema, CategorySchema } from '@/lib/schema';

const validProduct = {
  slug: 'round-clear-250',
  name: 'ขวดกลมใส 250 มล.',
  category: 'round-bottles',
  capacityMl: 250,
  shape: 'round',
  color: 'clear',
  neckSizeMm: 24,
  capOptions: ['ฝาเกลียวอลูมิเนียม'],
  dimensions: { heightMm: 160, diameterMm: 55 },
  piecesPerBox: 77,
  description: 'ขวดแก้วกลมใส เหมาะสำหรับบรรจุน้ำผลไม้',
  images: ['01.jpg'],
  featured: true,
};

describe('ProductSchema', () => {
  it('parses a valid product and applies defaults', () => {
    const p = ProductSchema.parse(validProduct);
    expect(p.available).toBe(true);
    expect(p.featured).toBe(true);
  });
  it('rejects a product with no images', () => {
    expect(() => ProductSchema.parse({ ...validProduct, images: [] })).toThrow();
  });
  it('rejects a missing name', () => {
    const { name: _name, ...rest } = validProduct;
    expect(() => ProductSchema.parse(rest)).toThrow();
  });
  it('rejects unknown fields (catches typos like "Name")', () => {
    expect(() => ProductSchema.parse({ ...validProduct, price: 12 })).toThrow();
  });
  it('rejects a bad slug', () => {
    expect(() => ProductSchema.parse({ ...validProduct, slug: 'Round Clear' })).toThrow();
  });
});

describe('CategorySchema', () => {
  it('parses a valid category', () => {
    expect(
      CategorySchema.parse({ slug: 'jars', name: 'โหล/กระปุก', description: '', coverImage: '/products/jar-clear-330/01.jpg' }).slug,
    ).toBe('jars');
  });
  it('rejects unknown fields', () => {
    expect(() => CategorySchema.parse({ slug: 'jars', name: 'โหล', coverImage: 'x.jpg', extra: 1 })).toThrow();
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — cannot resolve `@/lib/schema`.

- [ ] **Step 4: Implement the schemas**

```bash
npm install zod
```

```ts
// src/lib/schema.ts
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
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test` — Expected: all schema tests PASS.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: product/category zod schemas with Thai labels"
```

---

### Task 4: Catalog loader + sample data (TDD)

**Files:**
- Create: `src/lib/catalog.ts`, `tests/unit/catalog.test.ts`, `tests/fixtures/` (test data), `data/categories.json`, `data/products/*.json` (6 samples), `scripts/placeholder-images.mjs`, `public/products/<slug>/01.jpg` (generated)

**Interfaces:**
- Consumes: `ProductSchema`, `CategorySchema`, `Product`, `Category` from `@/lib/schema`
- Produces (from `@/lib/catalog`):
  - `loadCatalog(dataDir?: string, publicDir?: string): { products: Product[]; categories: Category[] }` — throws `Error` with file path in message on any invalid file, unknown category reference, duplicate slug, or missing image file
  - `getProducts(): Product[]` — available only, cached
  - `getProduct(slug: string): Product | undefined`
  - `getCategories(): Category[]`
  - `getFeaturedProducts(): Product[]`
  - `productImage(p: Product, index?: number): string` — `/products/<slug>/<file>`

- [ ] **Step 1: Create test fixtures**

```bash
mkdir -p tests/fixtures/valid/data/products tests/fixtures/valid/public/products/round-clear-250
mkdir -p tests/fixtures/bad-category/data/products tests/fixtures/bad-category/public
mkdir -p tests/fixtures/missing-image/data/products tests/fixtures/missing-image/public
touch tests/fixtures/valid/public/products/round-clear-250/01.jpg
```

`tests/fixtures/valid/data/categories.json`:

```json
[{ "slug": "round-bottles", "name": "ขวดกลม", "description": "", "coverImage": "/products/round-clear-250/01.jpg" }]
```

`tests/fixtures/valid/data/products/round-clear-250.json`:

```json
{
  "slug": "round-clear-250", "name": "ขวดกลมใส 250 มล.", "category": "round-bottles",
  "capacityMl": 250, "shape": "round", "color": "clear", "images": ["01.jpg"], "featured": true
}
```

`tests/fixtures/bad-category/data/categories.json`: `[]`
`tests/fixtures/bad-category/data/products/x.json`: same product JSON as above but `"category": "does-not-exist"`.
`tests/fixtures/missing-image/data/categories.json`: same as valid's categories.json.
`tests/fixtures/missing-image/data/products/x.json`: same product JSON as valid's (references `01.jpg`, but no image file exists under this fixture's `public/`).

- [ ] **Step 2: Write the failing tests**

```ts
// tests/unit/catalog.test.ts
import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { loadCatalog } from '@/lib/catalog';

const fx = (name: string) => ({
  data: path.join(__dirname, '..', 'fixtures', name, 'data'),
  pub: path.join(__dirname, '..', 'fixtures', name, 'public'),
});

describe('loadCatalog', () => {
  it('loads valid data', () => {
    const { data, pub } = fx('valid');
    const c = loadCatalog(data, pub);
    expect(c.products).toHaveLength(1);
    expect(c.categories[0].slug).toBe('round-bottles');
  });
  it('throws on unknown category with the file named', () => {
    const { data, pub } = fx('bad-category');
    expect(() => loadCatalog(data, pub)).toThrow(/x\.json.*does-not-exist/s);
  });
  it('throws when a referenced image file is missing', () => {
    const { data, pub } = fx('missing-image');
    expect(() => loadCatalog(data, pub)).toThrow(/01\.jpg/);
  });
  it('loads the real repo data without errors', () => {
    const c = loadCatalog();
    expect(c.products.length).toBeGreaterThanOrEqual(6);
    expect(c.categories.length).toBeGreaterThanOrEqual(3);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test` — Expected: FAIL, `@/lib/catalog` not found.

- [ ] **Step 4: Implement the loader**

```ts
// src/lib/catalog.ts
import fs from 'node:fs';
import path from 'node:path';
import { ProductSchema, CategorySchema, type Product, type Category } from './schema';

export function loadCatalog(
  dataDir: string = path.join(process.cwd(), 'data'),
  publicDir: string = path.join(process.cwd(), 'public'),
): { products: Product[]; categories: Category[] } {
  const categoriesRaw = JSON.parse(fs.readFileSync(path.join(dataDir, 'categories.json'), 'utf8'));
  const categories = CategorySchema.array().parse(categoriesRaw);
  const catSlugs = new Set(categories.map((c) => c.slug));

  const productsDir = path.join(dataDir, 'products');
  const products: Product[] = [];
  const seen = new Set<string>();
  for (const file of fs.readdirSync(productsDir).filter((f) => f.endsWith('.json')).sort()) {
    const full = path.join(productsDir, file);
    let product: Product;
    try {
      product = ProductSchema.parse(JSON.parse(fs.readFileSync(full, 'utf8')));
    } catch (err) {
      throw new Error(`Invalid product file ${full}:\n${err instanceof Error ? err.message : String(err)}`);
    }
    if (!catSlugs.has(product.category)) {
      throw new Error(`Invalid product file ${full}: unknown category "${product.category}"`);
    }
    if (seen.has(product.slug)) throw new Error(`Duplicate product slug "${product.slug}" (${full})`);
    seen.add(product.slug);
    for (const img of product.images) {
      const imgPath = path.join(publicDir, 'products', product.slug, img);
      if (!fs.existsSync(imgPath)) throw new Error(`Missing image for ${full}: ${imgPath} (${img})`);
    }
    products.push(product);
  }
  return { products, categories };
}

let cache: { products: Product[]; categories: Category[] } | null = null;
function catalog() {
  cache ??= loadCatalog();
  return cache;
}

export const getProducts = (): Product[] => catalog().products.filter((p) => p.available);
export const getProduct = (slug: string): Product | undefined => getProducts().find((p) => p.slug === slug);
export const getCategories = (): Category[] => catalog().categories;
export const getFeaturedProducts = (): Product[] => getProducts().filter((p) => p.featured);
export const productImage = (p: Product, index = 0): string => `/products/${p.slug}/${p.images[index]}`;
```

- [ ] **Step 5: Create real sample data (owner replaces with the real catalog later)**

`data/categories.json`:

```json
[
  { "slug": "round-bottles", "name": "ขวดกลม", "description": "ขวดแก้วทรงกลม สำหรับน้ำผลไม้ น้ำสมุนไพร และเครื่องดื่ม", "coverImage": "/products/round-clear-250/01.jpg" },
  { "slug": "jars", "name": "โหล/กระปุก", "description": "โหลแก้วและกระปุกแก้ว สำหรับอาหาร น้ำพริก และของดอง", "coverImage": "/products/jar-clear-330/01.jpg" },
  { "slug": "spray-pump", "name": "ขวดสเปรย์/ปั๊ม", "description": "ขวดแก้วสเปรย์และหัวปั๊ม สำหรับเครื่องสำอางและสมุนไพร", "coverImage": "/products/spray-clear-100/01.jpg" }
]
```

Six product files in `data/products/` (filename = `<slug>.json`):

```json
{ "slug": "round-clear-250", "name": "ขวดกลมใส 250 มล.", "category": "round-bottles", "capacityMl": 250, "shape": "round", "color": "clear", "neckSizeMm": 24, "capOptions": ["ฝาเกลียวอลูมิเนียม", "ฝาพลาสติก"], "dimensions": { "heightMm": 160, "diameterMm": 55 }, "piecesPerBox": 77, "description": "ขวดแก้วกลมใส ยอดนิยมสำหรับน้ำผลไม้และน้ำสมุนไพร", "images": ["01.jpg"], "featured": true }
```

```json
{ "slug": "round-amber-500", "name": "ขวดกลมสีชา 500 มล.", "category": "round-bottles", "capacityMl": 500, "shape": "round", "color": "amber", "neckSizeMm": 28, "capOptions": ["ฝาเกลียวอลูมิเนียม"], "dimensions": { "heightMm": 225, "diameterMm": 68 }, "piecesPerBox": 35, "description": "ขวดสีชากันแสง เหมาะสำหรับผลิตภัณฑ์ที่ไวต่อแสง", "images": ["01.jpg"], "featured": true }
```

```json
{ "slug": "round-clear-1000", "name": "ขวดกลมใส 1,000 มล.", "category": "round-bottles", "capacityMl": 1000, "shape": "round", "color": "clear", "neckSizeMm": 28, "capOptions": ["ฝาเกลียวอลูมิเนียม"], "dimensions": { "heightMm": 280, "diameterMm": 85 }, "piecesPerBox": 20, "description": "ขวดแก้วกลมใสขนาดใหญ่ สำหรับเครื่องดื่มขนาดลิตร", "images": ["01.jpg"] }
```

```json
{ "slug": "jar-clear-330", "name": "กระปุกแก้วใส 330 มล.", "category": "jars", "capacityMl": 330, "shape": "jar", "color": "clear", "neckSizeMm": 70, "capOptions": ["ฝาล็อกอลูมิเนียม", "ฝาทอง"], "dimensions": { "heightMm": 110, "diameterMm": 80 }, "piecesPerBox": 24, "description": "กระปุกแก้วปากกว้าง สำหรับน้ำพริก แยม และของดอง", "images": ["01.jpg"] }
```

```json
{ "slug": "jar-clear-730", "name": "โหลแก้วใส 730 มล.", "category": "jars", "capacityMl": 730, "shape": "jar", "color": "clear", "neckSizeMm": 82, "capOptions": ["ฝาล็อกอลูมิเนียม"], "dimensions": { "heightMm": 165, "diameterMm": 95 }, "piecesPerBox": 12, "description": "โหลแก้วขนาดใหญ่ ปากกว้าง สำหรับอาหารและวัตถุดิบ", "images": ["01.jpg"], "featured": true }
```

```json
{ "slug": "spray-clear-100", "name": "ขวดสเปรย์แก้ว 100 มล.", "category": "spray-pump", "capacityMl": 100, "shape": "spray", "color": "clear", "neckSizeMm": 18, "capOptions": ["หัวสเปรย์", "หัวปั๊ม"], "dimensions": { "heightMm": 120, "diameterMm": 40 }, "piecesPerBox": 100, "description": "ขวดแก้วพร้อมหัวสเปรย์ สำหรับเครื่องสำอางและสเปรย์สมุนไพร", "images": ["01.jpg"] }
```

- [ ] **Step 6: Generate placeholder images**

```bash
npm install -D sharp
```

```js
// scripts/placeholder-images.mjs
// Dev-only: solid-color stand-ins until real product photos arrive.
import sharp from 'sharp';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';

const colors = ['#cfd8dc', '#ffe0b2', '#c8e6c9', '#b3e5fc', '#d7ccc8', '#f0f4c3'];
const files = readdirSync('data/products').filter((f) => f.endsWith('.json')).sort();
for (const [i, f] of files.entries()) {
  const p = JSON.parse(readFileSync(`data/products/${f}`, 'utf8'));
  const dir = `public/products/${p.slug}`;
  mkdirSync(dir, { recursive: true });
  await sharp({ create: { width: 800, height: 800, channels: 3, background: colors[i % colors.length] } })
    .jpeg({ quality: 70 })
    .toFile(`${dir}/01.jpg`);
  console.log(`${dir}/01.jpg`);
}
```

Run: `node scripts/placeholder-images.mjs` — Expected: 6 JPEGs created.

- [ ] **Step 7: Run tests to verify they pass**

Run: `npm test` — Expected: all catalog tests PASS (including real-data load).

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: catalog loader with build-failing validation + sample data"
```

---

### Task 5: Catalog filter logic (TDD)

**Files:**
- Create: `src/lib/filter.ts`, `tests/unit/filter.test.ts`

**Interfaces:**
- Consumes: `Product` from `@/lib/schema`
- Produces (from `@/lib/filter`):
  - `type CapacityBucket = 'xs'|'s'|'m'|'l'|'xl'`
  - `CAPACITY_BUCKETS: Record<CapacityBucket, { label: string; min: number; max: number }>`
  - `interface CatalogFilter { category?: string; capacity?: CapacityBucket; shape?: Product['shape'] }`
  - `filterProducts(products: Product[], f: CatalogFilter): Product[]`
  - `filterFromSearchParams(sp: URLSearchParams): CatalogFilter` (ignores invalid values)
  - `filterToSearchParams(f: CatalogFilter): URLSearchParams`

- [ ] **Step 1: Write the failing tests**

```ts
// tests/unit/filter.test.ts
import { describe, it, expect } from 'vitest';
import { filterProducts, filterFromSearchParams, filterToSearchParams } from '@/lib/filter';
import type { Product } from '@/lib/schema';

const mk = (o: Partial<Product>): Product => ({
  slug: 's', name: 'n', category: 'round-bottles', capacityMl: 250, shape: 'round', color: 'clear',
  capOptions: [], description: '', images: ['01.jpg'], featured: false, available: true, ...o,
});
const products = [
  mk({ slug: 'a', capacityMl: 250, shape: 'round', category: 'round-bottles' }),
  mk({ slug: 'b', capacityMl: 730, shape: 'jar', category: 'jars' }),
  mk({ slug: 'c', capacityMl: 100, shape: 'spray', category: 'spray-pump' }),
];

describe('filterProducts', () => {
  it('returns all with empty filter', () => {
    expect(filterProducts(products, {})).toHaveLength(3);
  });
  it('filters by category', () => {
    expect(filterProducts(products, { category: 'jars' }).map((p) => p.slug)).toEqual(['b']);
  });
  it('filters by capacity bucket (m = 250-499)', () => {
    expect(filterProducts(products, { capacity: 'm' }).map((p) => p.slug)).toEqual(['a']);
  });
  it('filters by shape and combines criteria (AND)', () => {
    expect(filterProducts(products, { shape: 'jar', category: 'jars' }).map((p) => p.slug)).toEqual(['b']);
    expect(filterProducts(products, { shape: 'jar', category: 'round-bottles' })).toHaveLength(0);
  });
});

describe('URL param codec', () => {
  it('round-trips', () => {
    const f = { category: 'jars', capacity: 'l' as const };
    expect(filterFromSearchParams(filterToSearchParams(f))).toEqual(f);
  });
  it('ignores invalid values', () => {
    expect(filterFromSearchParams(new URLSearchParams('capacity=huge&shape=bad'))).toEqual({});
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test` — Expected: FAIL, `@/lib/filter` not found.

- [ ] **Step 3: Implement**

```ts
// src/lib/filter.ts
import type { Product } from './schema';

export type CapacityBucket = 'xs' | 's' | 'm' | 'l' | 'xl';

export const CAPACITY_BUCKETS: Record<CapacityBucket, { label: string; min: number; max: number }> = {
  xs: { label: 'ต่ำกว่า 100 มล.', min: 0, max: 99 },
  s: { label: '100–249 มล.', min: 100, max: 249 },
  m: { label: '250–499 มล.', min: 250, max: 499 },
  l: { label: '500–999 มล.', min: 500, max: 999 },
  xl: { label: '1,000 มล. ขึ้นไป', min: 1000, max: Infinity },
};

const SHAPES: Product['shape'][] = ['round', 'square', 'flat', 'jar', 'spray', 'pump'];

export interface CatalogFilter {
  category?: string;
  capacity?: CapacityBucket;
  shape?: Product['shape'];
}

export function filterProducts(products: Product[], f: CatalogFilter): Product[] {
  return products.filter((p) => {
    if (f.category && p.category !== f.category) return false;
    if (f.capacity) {
      const { min, max } = CAPACITY_BUCKETS[f.capacity];
      if (p.capacityMl < min || p.capacityMl > max) return false;
    }
    if (f.shape && p.shape !== f.shape) return false;
    return true;
  });
}

export function filterFromSearchParams(sp: URLSearchParams): CatalogFilter {
  const f: CatalogFilter = {};
  const category = sp.get('category');
  if (category) f.category = category;
  const capacity = sp.get('capacity');
  if (capacity && capacity in CAPACITY_BUCKETS) f.capacity = capacity as CapacityBucket;
  const shape = sp.get('shape');
  if (shape && (SHAPES as string[]).includes(shape)) f.shape = shape as Product['shape'];
  return f;
}

export function filterToSearchParams(f: CatalogFilter): URLSearchParams {
  const sp = new URLSearchParams();
  if (f.category) sp.set('category', f.category);
  if (f.capacity) sp.set('capacity', f.capacity);
  if (f.shape) sp.set('shape', f.shape);
  return sp;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: catalog filter logic with URL param codec"
```

---

### Task 6: Inquiry validation schema + rate limiter (TDD)

**Files:**
- Create: `src/lib/inquiry-schema.ts`, `src/lib/rate-limit.ts`, `tests/unit/inquiry-schema.test.ts`, `tests/unit/rate-limit.test.ts`

**Interfaces:**
- Produces:
  - `InquirySchema` (zod) and `type Inquiry = z.infer<typeof InquirySchema>` from `@/lib/inquiry-schema` — fields `name` (required), `phone`, `lineId`, `email`, `product`, `quantity`, `message` (all strings, default `''`); refinement: at least one of phone/lineId/email non-empty; Thai error messages. **Honeypot is NOT in this schema** — the route handles it before validation.
  - `createRateLimiter(limit: number, windowMs: number): { check(key: string): boolean }` from `@/lib/rate-limit` — `check` returns `false` once `limit` calls per `key` are exceeded within the window.

- [ ] **Step 1: Write the failing tests**

```ts
// tests/unit/inquiry-schema.test.ts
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
```

```ts
// tests/unit/rate-limit.test.ts
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRateLimiter } from '@/lib/rate-limit';

afterEach(() => vi.useRealTimers());

describe('createRateLimiter', () => {
  it('allows up to the limit, then blocks', () => {
    const rl = createRateLimiter(3, 60_000);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(false);
    expect(rl.check('b')).toBe(true); // separate key unaffected
  });
  it('resets after the window passes', () => {
    vi.useFakeTimers();
    const rl = createRateLimiter(1, 60_000);
    expect(rl.check('a')).toBe(true);
    expect(rl.check('a')).toBe(false);
    vi.advanceTimersByTime(61_000);
    expect(rl.check('a')).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test` — Expected: FAIL, modules not found.

- [ ] **Step 3: Implement**

```ts
// src/lib/inquiry-schema.ts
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
```

```ts
// src/lib/rate-limit.ts
// In-memory, per-instance. Fine for this site's scale; a Vercel instance
// restart resets counts, which only ever errs toward allowing requests.
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return {
    check(key: string): boolean {
      const now = Date.now();
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      return true;
    },
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: shared inquiry schema (Thai errors) and rate limiter"
```

---

### Task 7: Inquiry API route (TDD)

**Files:**
- Create: `src/app/api/inquiry/route.ts`, `tests/unit/inquiry-route.test.ts`, `.env.local.example`

**Interfaces:**
- Consumes: `InquirySchema` from `@/lib/inquiry-schema`, `createRateLimiter` from `@/lib/rate-limit`
- Produces: `POST /api/inquiry` accepting JSON `{ name, phone?, lineId?, email?, product?, quantity?, message?, company? }`. Responses:
  - `200 { ok: true }` — sent (or honeypot `company` non-empty: fake success, no email; or `INQUIRY_DRY_RUN=1`: logged, no email)
  - `400 { ok: false, error }` — validation failure (Thai message)
  - `429 { ok: false, error }` — rate limited (>5 requests / 10 min / IP)
  - `502 { ok: false, fallback: true, error: 'ส่งไม่สำเร็จ กรุณาติดต่อทาง LINE หรือโทรหาเรา' }` — email send failed
- Env: `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, optional `INQUIRY_FROM_EMAIL` (default `Yindee2018 <onboarding@resend.dev>`), test-only `INQUIRY_DRY_RUN`

- [ ] **Step 1: Install Resend and write the failing tests**

```bash
npm install resend
```

```ts
// tests/unit/inquiry-route.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('resend', () => ({
  Resend: vi.fn(() => ({ emails: { send: sendMock } })),
}));

import { POST } from '@/app/api/inquiry/route';

let ipCounter = 0;
const req = (body: unknown, ip = `10.0.0.${++ipCounter}`) =>
  new Request('http://localhost/api/inquiry', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });
const valid = { name: 'สมชาย', phone: '0812345678', product: 'ขวดกลมใส 250 มล.', quantity: '10 ลัง' };

beforeEach(() => {
  sendMock.mockReset().mockResolvedValue({ data: { id: 'x' }, error: null });
  process.env.RESEND_API_KEY = 'test-key';
  process.env.INQUIRY_TO_EMAIL = 'owner@example.com';
  delete process.env.INQUIRY_DRY_RUN;
});

describe('POST /api/inquiry', () => {
  it('sends email and returns 200 for a valid inquiry', async () => {
    const res = await POST(req(valid));
    expect(res.status).toBe(200);
    expect(sendMock).toHaveBeenCalledOnce();
    const arg = sendMock.mock.calls[0][0];
    expect(arg.to).toBe('owner@example.com');
    expect(arg.subject).toContain('ขวดกลมใส 250 มล.');
  });
  it('returns 400 with Thai error for invalid body', async () => {
    const res = await POST(req({ name: '' }));
    expect(res.status).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });
  it('returns fake 200 and sends nothing when honeypot is filled', async () => {
    const res = await POST(req({ ...valid, company: 'spam corp' }));
    expect(res.status).toBe(200);
    expect(sendMock).not.toHaveBeenCalled();
  });
  it('returns 502 with fallback flag when email send fails', async () => {
    sendMock.mockRejectedValue(new Error('resend down'));
    const res = await POST(req(valid));
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.fallback).toBe(true);
  });
  it('rate limits the 6th request from the same IP', async () => {
    const ip = '10.9.9.9';
    for (let i = 0; i < 5; i++) expect((await POST(req(valid, ip))).status).toBe(200);
    expect((await POST(req(valid, ip))).status).toBe(429);
  });
  it('skips sending in dry-run mode', async () => {
    process.env.INQUIRY_DRY_RUN = '1';
    const res = await POST(req(valid));
    expect(res.status).toBe(200);
    expect(sendMock).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test` — Expected: FAIL, route module not found.

- [ ] **Step 3: Implement the route**

```ts
// src/app/api/inquiry/route.ts
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { InquirySchema } from '@/lib/inquiry-schema';
import { createRateLimiter } from '@/lib/rate-limit';

const limiter = createRateLimiter(5, 10 * 60_000);
const FALLBACK_MSG = 'ส่งไม่สำเร็จ กรุณาติดต่อทาง LINE หรือโทรหาเรา';

export async function POST(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim();
  if (!limiter.check(ip)) {
    return NextResponse.json({ ok: false, error: 'ส่งคำขอถี่เกินไป กรุณาลองใหม่อีกครั้งภายหลัง' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  // Honeypot: bots fill the hidden "company" field. Pretend success, send nothing.
  if (typeof body === 'object' && body !== null && 'company' in body && (body as Record<string, unknown>).company) {
    return NextResponse.json({ ok: true });
  }

  const parsed = InquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  if (process.env.INQUIRY_DRY_RUN === '1') {
    console.log('[inquiry:dry-run]', d);
    return NextResponse.json({ ok: true });
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.INQUIRY_FROM_EMAIL ?? 'Yindee2018 <onboarding@resend.dev>',
      to: process.env.INQUIRY_TO_EMAIL as string,
      subject: `[สอบถามราคา] ${d.product || 'ไม่ระบุสินค้า'}${d.quantity ? ` — ${d.quantity}` : ''}`,
      text: [
        `ชื่อ: ${d.name}`,
        d.phone && `โทร: ${d.phone}`,
        d.lineId && `LINE: ${d.lineId}`,
        d.email && `อีเมล: ${d.email}`,
        d.product && `สินค้า: ${d.product}`,
        d.quantity && `จำนวน: ${d.quantity}`,
        d.message && `ข้อความ:\n${d.message}`,
      ]
        .filter(Boolean)
        .join('\n'),
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[inquiry] send failed:', err);
    return NextResponse.json({ ok: false, fallback: true, error: FALLBACK_MSG }, { status: 502 });
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test` — Expected: all PASS.

- [ ] **Step 5: Create `.env.local.example` and commit**

```bash
# .env.local.example
RESEND_API_KEY=re_xxxxxxxx
INQUIRY_TO_EMAIL=owner@example.com
# INQUIRY_FROM_EMAIL="Yindee2018 <inquiry@yourdomain.com>"  # requires verified domain in Resend
```

```bash
git add -A && git commit -m "feat: inquiry API route (Resend, honeypot, rate limit, fallback)"
```

---

### Task 8: Site config, layout, header/footer

**Files:**
- Create: `src/lib/site.ts`, `src/components/SiteHeader.tsx`, `src/components/SiteFooter.tsx`, `src/components/ContactActions.tsx`
- Modify: `src/app/layout.tsx`, `src/app/globals.css` (leave scaffold Tailwind import; remove scaffold demo styles if any)
- Delete: scaffold demo assets (`src/app/page.tsx` gets rewritten in Task 9; delete unused `public/*.svg` from scaffold)

**Interfaces:**
- Produces:
  - `site` object from `@/lib/site`: `{ name, tagline, description, phone, phoneHref, lineId, lineUrl, email, address, hours, url }` (all strings)
  - `<SiteHeader />`, `<SiteFooter />` server components
  - `<ContactActions />` (no props) — LINE link (green button) + tel link. Product context is NOT passed to LINE (deep links don't support prefill text reliably); it travels via the form path (`/contact?product=…`) instead.

- [ ] **Step 1: Site config**

```ts
// src/lib/site.ts
// OWNER: values below are stand-ins — replace with real business details.
export const site = {
  name: 'Yindee2018',
  tagline: 'ขวดแก้ว ขายส่ง-ปลีก',
  description: 'ยินดี2018 จำหน่ายขวดแก้ว โหลแก้ว กระปุกแก้ว ขายส่งและปลีก พร้อมฝาหลากหลายแบบ',
  phone: '02-000-0000', // OWNER
  phoneHref: 'tel:+6620000000', // OWNER
  lineId: '@yindee2018', // OWNER
  lineUrl: 'https://line.me/R/ti/p/@yindee2018', // OWNER
  email: 'achotirat@gmail.com', // OWNER: inquiry destination shown publicly? if not, remove from footer
  address: 'กรุงเทพมหานคร', // OWNER
  hours: 'จันทร์–เสาร์ 8:00–17:00', // OWNER
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://yindee2018.vercel.app',
};
```

- [ ] **Step 2: Components**

```tsx
// src/components/ContactActions.tsx
import { site } from '@/lib/site';

export function ContactActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={site.lineUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-[#06C755] px-5 py-2.5 font-medium text-white"
      >
        LINE: {site.lineId}
      </a>
      <a href={site.phoneHref} className="rounded-lg border border-neutral-300 px-5 py-2.5 font-medium">
        โทร {site.phone}
      </a>
    </div>
  );
}
```

```tsx
// src/components/SiteHeader.tsx
import Link from 'next/link';
import { site } from '@/lib/site';

export function SiteHeader() {
  return (
    <header className="border-b border-neutral-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-bold">
          {site.name} <span className="font-normal text-neutral-500">{site.tagline}</span>
        </Link>
        <nav className="flex gap-5 text-sm">
          <Link href="/">หน้าแรก</Link>
          <Link href="/products">สินค้า</Link>
          <Link href="/contact">ติดต่อเรา</Link>
        </nav>
      </div>
    </header>
  );
}
```

```tsx
// src/components/SiteFooter.tsx
import { site } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-neutral-200 py-8 text-sm text-neutral-600">
      <div className="mx-auto max-w-6xl space-y-1 px-4">
        <p className="font-medium text-neutral-900">
          {site.name} — {site.tagline}
        </p>
        <p>{site.address}</p>
        <p>เปิดทำการ {site.hours}</p>
        <p>
          โทร <a href={site.phoneHref}>{site.phone}</a> · LINE {site.lineId}
        </p>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Final layout**

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next';
import { googleSans } from './fonts';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { site } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${googleSans.className} antialiased`}>
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-4">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
```

Also delete scaffold demo icons: `rm -f public/next.svg public/vercel.svg public/globe.svg public/file.svg public/window.svg` (keep whatever exists of them; ignore misses).

- [ ] **Step 4: Verify build + tests**

Run: `npm run build && npm test` — Expected: build PASS (home page still scaffold content — replaced next task), tests PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: site config, layout with Thai header/footer, contact actions"
```

---

### Task 9: Home page

**Files:**
- Create: `src/components/ProductCard.tsx`
- Modify: `src/app/page.tsx` (replace scaffold entirely)

**Interfaces:**
- Consumes: `getFeaturedProducts`, `getCategories`, `productImage` from `@/lib/catalog`; `site`; `<ContactActions />`
- Produces: `<ProductCard product={Product} />` (used again in Task 10) — links to `/products/[slug]`, shows image via `next/image` (`width={400} height={400}`), name, capacity

- [ ] **Step 1: ProductCard**

```tsx
// src/components/ProductCard.tsx
import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/schema';
import { productImage } from '@/lib/catalog';

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block overflow-hidden rounded-xl border border-neutral-200">
      <Image
        src={productImage(product)}
        alt={product.name}
        width={400}
        height={400}
        className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
      />
      <div className="p-3">
        <p className="font-medium">{product.name}</p>
        <p className="text-sm text-neutral-500">{product.capacityMl.toLocaleString('th-TH')} มล.</p>
      </div>
    </Link>
  );
}
```

- [ ] **Step 2: Home page**

```tsx
// src/app/page.tsx
import Link from 'next/link';
import Image from 'next/image';
import { getFeaturedProducts, getCategories } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';

export default function HomePage() {
  const featured = getFeaturedProducts();
  const categories = getCategories();
  return (
    <div className="space-y-16 py-10">
      <section className="space-y-4 text-center">
        <h1 className="text-4xl font-bold">{site.name}</h1>
        <p className="text-xl text-neutral-600">{site.tagline}</p>
        <p className="mx-auto max-w-xl text-neutral-600">{site.description}</p>
        <div className="flex justify-center gap-3">
          <Link href="/products" className="rounded-lg bg-neutral-900 px-6 py-3 font-medium text-white">
            ดูสินค้าทั้งหมด
          </Link>
          <Link href="/contact" className="rounded-lg border border-neutral-300 px-6 py-3 font-medium">
            สอบถามราคา
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">หมวดหมู่สินค้า</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {categories.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="overflow-hidden rounded-xl border border-neutral-200">
              <Image src={c.coverImage} alt={c.name} width={400} height={300} className="aspect-[4/3] w-full object-cover" />
              <div className="p-3">
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-neutral-500">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">สินค้าแนะนำ</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-neutral-50 p-8 text-center">
        <h2 className="text-2xl font-bold">สนใจสินค้า ติดต่อเราได้เลย</h2>
        <p className="text-neutral-600">ขายส่ง-ปลีก ยินดีให้คำปรึกษาเรื่องบรรจุภัณฑ์แก้ว</p>
        <div className="flex justify-center">
          <ContactActions />
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npm run build` — Expected: PASS, `/` static. Then `npm run dev`, open `http://localhost:3000`, confirm hero, 3 categories, featured grid render with Thai text and placeholder images.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: home page with categories, featured products, contact strip"
```

---

### Task 10: Catalog page with filters

**Files:**
- Create: `src/components/CatalogView.tsx`, `src/app/products/page.tsx`

**Interfaces:**
- Consumes: `getProducts`, `getCategories`; `filterProducts`, `filterFromSearchParams`, `filterToSearchParams`, `CAPACITY_BUCKETS`; `SHAPE_LABELS`; `<ProductCard />`
- Produces: `/products` route; `<CatalogView products categories />` client component synced to `?category=&capacity=&shape=`

- [ ] **Step 1: CatalogView (client)**

```tsx
// src/components/CatalogView.tsx
'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import type { Product, Category } from '@/lib/schema';
import { SHAPE_LABELS } from '@/lib/schema';
import { CAPACITY_BUCKETS, filterProducts, filterFromSearchParams, filterToSearchParams, type CatalogFilter } from '@/lib/filter';
import { ProductCard } from '@/components/ProductCard';

export function CatalogView({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const filter = filterFromSearchParams(new URLSearchParams(sp.toString()));
  const shown = filterProducts(products, filter);

  const update = (patch: Partial<CatalogFilter>) => {
    const next = filterToSearchParams({ ...filter, ...patch });
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  const selectCls = 'rounded-lg border border-neutral-300 px-3 py-2 text-sm';
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <select aria-label="หมวดหมู่" className={selectCls} value={filter.category ?? ''} onChange={(e) => update({ category: e.target.value || undefined })}>
          <option value="">ทุกหมวดหมู่</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select aria-label="ความจุ" className={selectCls} value={filter.capacity ?? ''} onChange={(e) => update({ capacity: (e.target.value || undefined) as CatalogFilter['capacity'] })}>
          <option value="">ทุกขนาด</option>
          {Object.entries(CAPACITY_BUCKETS).map(([k, b]) => (
            <option key={k} value={k}>{b.label}</option>
          ))}
        </select>
        <select aria-label="รูปทรง" className={selectCls} value={filter.shape ?? ''} onChange={(e) => update({ shape: (e.target.value || undefined) as CatalogFilter['shape'] })}>
          <option value="">ทุกรูปทรง</option>
          {Object.entries(SHAPE_LABELS).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </div>
      {shown.length === 0 ? (
        <p className="py-12 text-center text-neutral-500">ไม่พบสินค้าตามเงื่อนไขที่เลือก</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Page (server, wraps client view in Suspense — required for useSearchParams)**

```tsx
// src/app/products/page.tsx
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getProducts, getCategories } from '@/lib/catalog';
import { CatalogView } from '@/components/CatalogView';

export const metadata: Metadata = {
  title: 'สินค้าทั้งหมด',
  description: 'ขวดแก้ว โหลแก้ว กระปุกแก้ว ขวดสเปรย์ ครบทุกขนาด ขายส่ง-ปลีก',
};

export default function ProductsPage() {
  return (
    <div className="space-y-6 py-10">
      <h1 className="text-3xl font-bold">สินค้าทั้งหมด</h1>
      <Suspense>
        <CatalogView products={getProducts()} categories={getCategories()} />
      </Suspense>
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npm run build` — PASS. In `npm run dev`: `/products` shows 6 products; `/products?category=jars` shows 2; changing a select updates the URL and grid.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: catalog page with URL-synced filters"
```

---

### Task 11: Product detail page

**Files:**
- Create: `src/app/products/[slug]/page.tsx`, `src/components/Gallery.tsx`, `src/components/SpecTable.tsx`

**Interfaces:**
- Consumes: `getProducts`, `getProduct`, `getCategories`, `productImage`; `SHAPE_LABELS`, `COLOR_LABELS`; `<ContactActions />`; `site`
- Produces: static `/products/[slug]` pages (`generateStaticParams`, `dynamicParams = false`); JSON-LD `Product` (no offers/price); "สอบถามราคา" links to `/contact?product=<name>`

- [ ] **Step 1: Gallery (client) and SpecTable**

```tsx
// src/components/Gallery.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <Image src={images[active]} alt={alt} width={800} height={800} priority className="aspect-square w-full rounded-xl border border-neutral-200 object-cover" />
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((src, i) => (
            <button key={src} onClick={() => setActive(i)} aria-label={`รูปที่ ${i + 1}`} className={`overflow-hidden rounded-lg border-2 ${i === active ? 'border-neutral-900' : 'border-transparent'}`}>
              <Image src={src} alt="" width={80} height={80} className="aspect-square object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

```tsx
// src/components/SpecTable.tsx
import type { Product } from '@/lib/schema';
import { SHAPE_LABELS, COLOR_LABELS } from '@/lib/schema';

export function SpecTable({ product: p }: { product: Product }) {
  const rows: [string, string][] = [
    ['ความจุ', `${p.capacityMl.toLocaleString('th-TH')} มล.`],
    ['รูปทรง', SHAPE_LABELS[p.shape]],
    ['สี', COLOR_LABELS[p.color]],
  ];
  if (p.neckSizeMm) rows.push(['ขนาดปากขวด', `${p.neckSizeMm} มม.`]);
  if (p.dimensions) rows.push(['ขนาด (สูง × กว้าง)', `${p.dimensions.heightMm} × ${p.dimensions.diameterMm} มม.`]);
  if (p.capOptions.length) rows.push(['ฝาที่รองรับ', p.capOptions.join(', ')]);
  if (p.piecesPerBox) rows.push(['จำนวนต่อลัง', `${p.piecesPerBox} ใบ`]);
  return (
    <table className="w-full text-sm">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k} className="border-b border-neutral-100">
            <th scope="row" className="w-40 py-2 pr-4 text-left font-medium text-neutral-500">{k}</th>
            <td className="py-2">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 2: Page**

```tsx
// src/app/products/[slug]/page.tsx
import Link from 'next/link';
import type { Metadata } from 'next';
import { getProducts, getProduct, getCategories, productImage } from '@/lib/catalog';
import { Gallery } from '@/components/Gallery';
import { SpecTable } from '@/components/SpecTable';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug)!;
  return {
    title: p.name,
    description: p.description || `${p.name} ขายส่ง-ปลีก โดย ${site.name}`,
    openGraph: { images: [productImage(p)] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug)!;
  const category = getCategories().find((c) => c.slug === p.category);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: `${site.url}${productImage(p)}`,
    brand: { '@type': 'Brand', name: site.name },
  };
  return (
    <div className="space-y-8 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-sm text-neutral-500">
        <Link href="/products">สินค้าทั้งหมด</Link>
        {category && (
          <>
            {' / '}
            <Link href={`/products?category=${category.slug}`}>{category.name}</Link>
          </>
        )}
      </p>
      <div className="grid gap-10 md:grid-cols-2">
        <Gallery images={p.images.map((_, i) => productImage(p, i))} alt={p.name} />
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">{p.name}</h1>
          {p.description && <p className="text-neutral-600">{p.description}</p>}
          <SpecTable product={p} />
          <div className="space-y-3 rounded-xl bg-neutral-50 p-5">
            <p className="font-medium">สนใจสินค้านี้? สอบถามราคาขายส่ง-ปลีกได้เลย</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/contact?product=${encodeURIComponent(p.name)}`} className="rounded-lg bg-neutral-900 px-5 py-2.5 font-medium text-white">
                สอบถามราคา
              </Link>
            </div>
            <ContactActions />
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npm run build` — PASS; 6 `/products/[slug]` pages listed as SSG (●). In dev, check `/products/round-clear-250`: gallery, spec table, no price shown anywhere, JSON-LD in page source without `offers`.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: static product detail pages with specs and JSON-LD"
```

---

### Task 12: Contact page + inquiry form

**Files:**
- Create: `src/components/InquiryForm.tsx`, `src/app/contact/page.tsx`

**Interfaces:**
- Consumes: `InquirySchema` from `@/lib/inquiry-schema` (client-side validation, same Thai messages); `POST /api/inquiry` contract from Task 7; `<ContactActions />`; `site`
- Produces: `/contact` route; form pre-fills `product` from `?product=` param. **Exact copy used by the Playwright test (Task 14):** submit button `ส่งคำถาม`, success text `ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด`

- [ ] **Step 1: InquiryForm (client)**

```tsx
// src/components/InquiryForm.tsx
'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { InquirySchema } from '@/lib/inquiry-schema';
import { ContactActions } from '@/components/ContactActions';

type Status = { state: 'idle' | 'submitting' | 'success' } | { state: 'error'; message: string; fallback: boolean };

export function InquiryForm() {
  const sp = useSearchParams();
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());
    const parsed = InquirySchema.safeParse(raw);
    if (!parsed.success) {
      setStatus({ state: 'error', message: parsed.error.issues[0].message, fallback: false });
      return;
    }
    setStatus({ state: 'submitting' });
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...parsed.data, company: (raw.company as string) ?? '' }),
      });
      const body = await res.json();
      if (res.ok && body.ok) {
        setStatus({ state: 'success' });
      } else {
        setStatus({ state: 'error', message: body.error ?? 'เกิดข้อผิดพลาด กรุณาลองใหม่', fallback: Boolean(body.fallback) });
      }
    } catch {
      setStatus({ state: 'error', message: 'ส่งไม่สำเร็จ กรุณาติดต่อทาง LINE หรือโทรหาเรา', fallback: true });
    }
  }

  if (status.state === 'success') {
    return (
      <div className="space-y-3 rounded-xl bg-green-50 p-6" role="status">
        <p className="font-medium text-green-800">ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด</p>
        <p className="text-sm text-green-700">หากต้องการคำตอบด่วน ติดต่อทาง LINE หรือโทรหาเราได้เลย</p>
        <ContactActions />
      </div>
    );
  }

  const inputCls = 'w-full rounded-lg border border-neutral-300 px-3 py-2';
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">ชื่อ *</label>
        <input id="name" name="name" className={inputCls} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium">เบอร์โทร</label>
          <input id="phone" name="phone" type="tel" className={inputCls} />
        </div>
        <div>
          <label htmlFor="lineId" className="mb-1 block text-sm font-medium">LINE ID</label>
          <input id="lineId" name="lineId" className={inputCls} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">อีเมล</label>
          <input id="email" name="email" type="email" className={inputCls} />
        </div>
      </div>
      <p className="text-xs text-neutral-500">กรอกช่องทางติดต่ออย่างน้อย 1 ช่องทาง</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="product" className="mb-1 block text-sm font-medium">สินค้าที่สนใจ</label>
          <input id="product" name="product" defaultValue={sp.get('product') ?? ''} className={inputCls} />
        </div>
        <div>
          <label htmlFor="quantity" className="mb-1 block text-sm font-medium">จำนวนโดยประมาณ</label>
          <input id="quantity" name="quantity" placeholder="เช่น 10 ลัง" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="mb-1 block text-sm font-medium">ข้อความเพิ่มเติม</label>
        <textarea id="message" name="message" rows={4} className={inputCls} />
      </div>
      {/* Honeypot: hidden from humans; bots that fill it get a fake success. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">บริษัท</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {status.state === 'error' && (
        <div className="space-y-3 rounded-lg bg-red-50 p-4" role="alert">
          <p className="text-sm text-red-700">{status.message}</p>
          {status.fallback && <ContactActions />}
        </div>
      )}
      <button type="submit" disabled={status.state === 'submitting'} className="rounded-lg bg-neutral-900 px-6 py-3 font-medium text-white disabled:opacity-50">
        {status.state === 'submitting' ? 'กำลังส่ง…' : 'ส่งคำถาม'}
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Contact page**

```tsx
// src/app/contact/page.tsx
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { InquiryForm } from '@/components/InquiryForm';
import { ContactActions } from '@/components/ContactActions';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ติดต่อเรา',
  description: `สอบถามราคาขวดแก้ว ขายส่ง-ปลีก ${site.name} ทางฟอร์ม LINE หรือโทรศัพท์`,
};

export default function ContactPage() {
  return (
    <div className="space-y-8 py-10">
      <h1 className="text-3xl font-bold">ติดต่อเรา</h1>
      <div className="grid gap-10 md:grid-cols-[1fr_1.5fr]">
        <div className="space-y-4">
          <p>{site.description}</p>
          <p>
            ที่อยู่: {site.address}
            <br />
            เปิดทำการ: {site.hours}
          </p>
          <ContactActions />
        </div>
        <div>
          <h2 className="mb-4 text-xl font-bold">ส่งคำถามถึงเรา</h2>
          <Suspense>
            <InquiryForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify (manual, dry-run)**

Add `INQUIRY_DRY_RUN=1` to `.env.local`, run `npm run dev`:
- `/contact?product=ขวดกลมใส 250 มล.` pre-fills the product field.
- Submitting with empty name shows Thai error without a network call.
- Submitting name + phone shows the success panel.

- [ ] **Step 4: Run full checks and commit**

Run: `npm run build && npm test` — Expected: PASS.

```bash
git add -A && git commit -m "feat: contact page with validated inquiry form and fallback"
```

---

### Task 13: SEO — sitemap + robots

**Files:**
- Create: `src/app/sitemap.ts`, `src/app/robots.ts`

**Interfaces:**
- Consumes: `getProducts` from `@/lib/catalog`, `site` from `@/lib/site`

- [ ] **Step 1: Implement**

```ts
// src/app/sitemap.ts
import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/catalog';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, priority: 1 },
    { url: `${site.url}/products`, priority: 0.9 },
    { url: `${site.url}/contact`, priority: 0.8 },
    ...getProducts().map((p) => ({ url: `${site.url}/products/${p.slug}`, priority: 0.7 })),
  ];
}
```

```ts
// src/app/robots.ts
import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
```

- [ ] **Step 2: Verify and commit**

Run: `npm run build` — PASS; then in dev, `curl -s localhost:3000/sitemap.xml | grep round-clear-250` returns a URL entry; `curl -s localhost:3000/robots.txt` shows the sitemap line.

```bash
git add -A && git commit -m "feat: sitemap and robots"
```

---

### Task 14: Playwright smoke test

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/inquiry.spec.ts`
- Modify: `package.json` (scripts)

**Interfaces:**
- Consumes: built app on port 3100 with `INQUIRY_DRY_RUN=1` (no real email); sample product `ขวดกลมใส 250 มล.` (slug `round-clear-250`); copy strings from Task 12

- [ ] **Step 1: Install**

```bash
npm install -D @playwright/test
npx playwright install chromium
```

Add scripts to `package.json`: `"e2e": "playwright test"`, `"e2e:server": "next build && next start -p 3100"`.

- [ ] **Step 2: Config**

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:3100' },
  webServer: {
    command: 'npm run e2e:server',
    port: 3100,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    env: { INQUIRY_DRY_RUN: '1' },
  },
});
```

- [ ] **Step 3: The smoke test**

```ts
// tests/e2e/inquiry.spec.ts
import { test, expect } from '@playwright/test';

test('visitor browses to a product and submits an inquiry', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Yindee2018' })).toBeVisible();

  await page.getByRole('link', { name: 'ดูสินค้าทั้งหมด' }).click();
  await expect(page).toHaveURL(/\/products$/);

  await page.getByRole('link', { name: /ขวดกลมใส 250 มล\./ }).first().click();
  await expect(page).toHaveURL(/\/products\/round-clear-250$/);
  await expect(page.locator('body')).not.toContainText('บาท'); // no prices, ever

  await page.getByRole('link', { name: 'สอบถามราคา' }).click();
  await expect(page).toHaveURL(/\/contact/);
  await expect(page.getByLabel('สินค้าที่สนใจ')).toHaveValue('ขวดกลมใส 250 มล.');

  await page.getByLabel('ชื่อ *').fill('ทดสอบ ระบบ');
  await page.getByLabel('เบอร์โทร').fill('0812345678');
  await page.getByRole('button', { name: 'ส่งคำถาม' }).click();

  await expect(page.getByText('ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด')).toBeVisible();
});
```

- [ ] **Step 4: Run it**

Run: `npm run e2e`
Expected: 1 passed. (First run builds the app — allow a few minutes.)

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "test: Playwright smoke for the browse-and-inquire flow"
```

---

### Task 15: Deploy preview to Vercel

**Files:**
- Create: `.vercel/` (link metadata; gitignored by default)

**Interfaces:**
- Consumes: the finished app; owner-provided env values

**Owner actions required (flag to the user, don't fake them):** a Resend account + API key, and the real `INQUIRY_TO_EMAIL`. Until provided, deploy with `INQUIRY_DRY_RUN=1` so the form works end-to-end without sending email.

- [ ] **Step 1: Link and configure**

```bash
npm i -g vercel@latest
vercel link          # create/link project "yindee2018" (interactive; needs user login)
vercel env add INQUIRY_DRY_RUN preview   # value: 1 (until Resend key exists)
# When the owner supplies real values:
# vercel env add RESEND_API_KEY production
# vercel env add INQUIRY_TO_EMAIL production
```

- [ ] **Step 2: Deploy preview and verify**

```bash
vercel
```

Expected: preview URL. Open it: home renders with the Google Sans Thai font, product pages load, inquiry form submits successfully (dry-run), `/sitemap.xml` serves.

- [ ] **Step 3: Commit any config produced**

```bash
git add -A && git commit -m "chore: link Vercel project" --allow-empty
```

---

## Phase 2 — GATED: UI styling pass from Claude Design handoff

**Do not start until the owner delivers the Claude Design deliverable.** This phase intentionally contains no concrete code — the design does not exist yet; writing speculative CSS here would violate the spec ("implementation follows that deliverable, not an invented direction").

When the handoff arrives:

1. Import/inspect the deliverable (Claude Design URL or exported files; `DesignSync` tooling if applicable).
2. Extract design tokens (colors, radii, spacing, type scale) into `src/app/globals.css` `@theme` — single source of truth; components consume tokens, never hard-coded hex.
3. Restyle in this order, verifying against the design after each: layout/header/footer → home → ProductCard + catalog → product detail → contact/form states (including error + fallback panels).
4. Keep all Global Constraints (Thai copy, no prices, `next/image`, Google Sans, mobile-first). The design handoff governs *appearance*, not these invariants.
5. Verification: `npm run build && npm test && npm run e2e` still pass (the e2e test asserts copy, not styling); manual side-by-side at mobile (375px) and desktop (1280px) widths against the design.
6. Commit per page/section, then redeploy preview and review with the owner.

---

## Verification checklist (end of Phase 1)

- `npm run build` — all routes static except `/api/inquiry`
- `npm test` — schema, catalog, filter, rate-limit, inquiry-schema, route suites pass
- `npm run e2e` — smoke passes
- Manual: no Thai text renders in a fallback font; no price appears anywhere; form failure path (stop dev server env `INQUIRY_DRY_RUN`, no `RESEND_API_KEY`) shows the LINE/phone fallback panel
