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
