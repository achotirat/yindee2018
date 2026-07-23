import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_DESIGN,
  BOTTLE_LABELS,
  formatDesignSummary,
  liquidColorLabel,
} from '@/components/visualizer/design-state';
import { BEVERAGE_PRESETS } from '@/components/visualizer/beverage-presets';
import { TEXT_STYLES } from '@/components/visualizer/text-styles';
import { SCENES } from '@/components/visualizer/scenes';

describe('visualizer data modules', () => {
  it('has 7 beverage presets with valid hex colors and Thai names', () => {
    expect(BEVERAGE_PRESETS).toHaveLength(7);
    for (const p of BEVERAGE_PRESETS) {
      expect(p.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.name.length).toBeGreaterThan(0);
    }
  });

  it('has exactly 4 scenes and 3 text styles', () => {
    expect(SCENES.map((s) => s.id)).toEqual(['studio', 'cafe', 'fruity', 'minimal']);
    expect(TEXT_STYLES.map((t) => t.id)).toEqual(['classic', 'modern', 'fun']);
  });

  it('bottle labels match catalog product names exactly', () => {
    for (const slug of ['round-clear-250', 'round-clear-1000'] as const) {
      const file = path.join(process.cwd(), 'data', 'products', `${slug}.json`);
      const product = JSON.parse(fs.readFileSync(file, 'utf8')) as { name: string };
      expect(BOTTLE_LABELS[slug]).toBe(product.name);
    }
  });

  it('liquidColorLabel returns preset name for known color, hex otherwise', () => {
    expect(liquidColorLabel('#C75B12')).toBe('ชาไทย (#C75B12)');
    expect(liquidColorLabel('#123456')).toBe('#123456');
  });

  it('formatDesignSummary includes every chosen aspect in Thai', () => {
    const s = formatDesignSummary({
      ...DEFAULT_DESIGN,
      bottle: 'round-clear-1000',
      liquidColor: '#7BA05B',
      brandName: 'สวนชาใจดี',
      tagline: 'ชาแท้จากยอดดอย',
      scene: 'cafe',
    });
    expect(s).toContain('ขวดกลมใส 1,000 มล.');
    expect(s).toContain('ชาเขียว');
    expect(s).toContain('สวนชาใจดี');
    expect(s).toContain('ชาแท้จากยอดดอย');
    expect(s).toContain('คาเฟ่อบอุ่น');
  });

  it('formatDesignSummary notes an uploaded logo', () => {
    const s = formatDesignSummary({ ...DEFAULT_DESIGN, logoImage: 'data:image/png;base64,AAAA' });
    expect(s).toContain('อัปโหลดโลโก้');
  });
});
