import { describe, it, expect } from 'vitest';
import {
  DESIGN_STORAGE_KEY,
  saveDesignHandoff,
  loadDesignHandoff,
  clearDesignHandoff,
} from '@/components/visualizer/design-handoff';
import { fontFaceCss, inlineSvg } from '@/components/visualizer/exportScene';

function fakeStorage(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
    key: () => null,
    get length() {
      return m.size;
    },
  } as Storage;
}

describe('design handoff storage', () => {
  it('round-trips a handoff through storage', () => {
    const s = fakeStorage();
    const h = { summary: 'ขวด: ขวดกลมใส 250 มล.', image: 'data:image/png;base64,AAAA', product: 'ขวดกลมใส 250 มล.' };
    saveDesignHandoff(s, h);
    expect(loadDesignHandoff(s)).toEqual(h);
    clearDesignHandoff(s);
    expect(loadDesignHandoff(s)).toBeNull();
  });

  it('returns null for corrupted payloads', () => {
    const s = fakeStorage();
    s.setItem(DESIGN_STORAGE_KEY, '{not json');
    expect(loadDesignHandoff(s)).toBeNull();
    s.setItem(DESIGN_STORAGE_KEY, JSON.stringify({ nope: 1 }));
    expect(loadDesignHandoff(s)).toBeNull();
  });
});

describe('export helpers', () => {
  it('fontFaceCss embeds the font as a woff2 data URI', () => {
    const css = fontFaceCss('QUJD');
    expect(css).toContain('@font-face');
    expect(css).toContain('data:font/woff2;base64,QUJD');
  });

  it('inlineSvg injects a style tag inside the svg element', () => {
    const out = inlineSvg('<svg viewBox="0 0 10 10"><rect/></svg>', '@font-face{}');
    expect(out).toMatch(/<svg[^>]*><style>@font-face\{\}<\/style><rect\/><\/svg>/);
  });
});
