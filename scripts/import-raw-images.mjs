// Copies owner-supplied photos from Raw/<thai folder>/N.jpg into
// public/products/<slug>/0N.jpg, replacing any placeholder images.
// Also removes product image dirs that no longer have a data file.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();

const MAP = {
  'ขวดแก้วชา 100 ml': 'round-amber-100',
  'ขวดแก้วชา 240 ml': 'round-amber-240',
  'ขวดแก้วชา 450 ml': 'round-amber-450',
  'ขวดแก้วชา 500 ml': 'round-amber-500',
  'ขวดแก้วชา 1000 ml': 'round-amber-1000',
  'ขวดแก้วใส 50 ml': 'round-clear-50',
  'ขวดแก้วใส 100 ml': 'round-clear-100',
  'ขวดแก้วใส  180 ml': 'round-clear-180',
  'ขวดแก้วใส 240 ml': 'round-clear-240',
  'ขวดแก้วใส 250 ml': 'round-clear-250',
  'ขวดแก้วใส 450 ml': 'round-clear-450',
  'ขวดแก้วทรงสูง 700 ml': 'tall-clear-700',
  'ขวดแก้วแบนใส 187 ml': 'flat-clear-187',
  'ขวดแก้วแบนใส 300 ml': 'flat-clear-300',
  'ขวดแก้วแม่โขง 750 ml': 'mekhong-750',
  'ขวดแก้วโบว์ลิ้ง 300 ml': 'bowling-300',
};

// Remove placeholder product files that are not part of the Raw catalog
const keep = new Set(Object.values(MAP));
const dataProductsDir = path.join(root, 'data', 'products');
for (const f of readdirSync(dataProductsDir)) {
  if (!f.endsWith('.json')) continue;
  if (!keep.has(f.replace(/\.json$/, ''))) {
    rmSync(path.join(dataProductsDir, f));
    console.log(`removed stale data/products/${f}`);
  }
}

const rawDir = path.join(root, 'Raw');
for (const folder of readdirSync(rawDir)) {
  if (folder.startsWith('.')) continue;
  const slug = MAP[folder];
  if (!slug) throw new Error(`No slug mapping for Raw folder "${folder}"`);
  const src = path.join(rawDir, folder);
  const dest = path.join(root, 'public', 'products', slug);
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  const jpgs = readdirSync(src).filter((f) => /^\d+\.jpg$/.test(f));
  for (const f of jpgs) {
    const n = f.replace('.jpg', '').padStart(2, '0');
    cpSync(path.join(src, f), path.join(dest, `${n}.jpg`));
  }
  console.log(`${slug}: ${jpgs.length} images`);
}

// Drop image dirs for products that no longer exist in data/products
const dataSlugs = new Set(
  readdirSync(path.join(root, 'data', 'products')).map((f) => f.replace(/\.json$/, '')),
);
const productsDir = path.join(root, 'public', 'products');
for (const dir of readdirSync(productsDir)) {
  if (dir.startsWith('.')) continue;
  if (!dataSlugs.has(dir)) {
    rmSync(path.join(productsDir, dir), { recursive: true });
    console.log(`removed stale public/products/${dir}`);
  }
}
