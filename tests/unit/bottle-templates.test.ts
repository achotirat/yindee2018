import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  BOTTLE_TEMPLATES,
  getBottleTemplate,
  hasBottleTemplate,
} from '@/components/visualizer/bottle-templates';

describe('bottle templates', () => {
  const slugs = Object.keys(BOTTLE_TEMPLATES);

  it('covers exactly the two hero bottles', () => {
    expect([...slugs].sort()).toEqual(['round-clear-1000', 'round-clear-250']);
  });

  it('every template slug is a real catalog product', () => {
    for (const slug of slugs) {
      const file = path.join(process.cwd(), 'data', 'products', `${slug}.json`);
      expect(fs.existsSync(file), `${file} missing`).toBe(true);
    }
  });

  it('geometry is internally consistent', () => {
    for (const t of Object.values(BOTTLE_TEMPLATES)) {
      expect(t.glassPath.startsWith('M ')).toBe(true);
      expect(t.capPath.startsWith('M ')).toBe(true);
      // label sits inside the viewBox
      expect(t.labelRect.x + t.labelRect.w).toBeLessThanOrEqual(t.viewBox.w);
      expect(t.labelRect.y + t.labelRect.h).toBeLessThanOrEqual(t.viewBox.h);
      // liquid surface is inside the bottle body
      expect(t.liquidTopY).toBeGreaterThan(0);
      expect(t.liquidTopY).toBeLessThan(t.labelRect.y);
      expect(t.meniscus.cy).toBe(t.liquidTopY);
    }
  });

  it('hasBottleTemplate narrows arbitrary strings', () => {
    expect(hasBottleTemplate('round-clear-250')).toBe(true);
    expect(hasBottleTemplate('spray-clear-100')).toBe(false);
    expect(hasBottleTemplate('constructor')).toBe(false);
    expect(getBottleTemplate('round-clear-1000').viewBox.h).toBeGreaterThan(
      getBottleTemplate('round-clear-250').viewBox.h
    );
  });
});
