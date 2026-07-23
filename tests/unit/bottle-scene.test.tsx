import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BottleScene, labelFontSize } from '@/components/visualizer/BottleScene';
import { DEFAULT_DESIGN } from '@/components/visualizer/design-state';

const render = (overrides = {}) =>
  renderToStaticMarkup(<BottleScene design={{ ...DEFAULT_DESIGN, ...overrides }} />);

describe('BottleScene', () => {
  it('renders a 1080x1080 svg with the liquid color', () => {
    const html = render({ liquidColor: '#7BA05B' });
    expect(html).toContain('viewBox="0 0 1080 1080"');
    expect(html).toContain('#7BA05B');
  });

  it('shows brand name on the label and as headline when no logo image', () => {
    const html = render({ brandName: 'สวนชาใจดี' });
    expect(html.match(/สวนชาใจดี/g)!.length).toBeGreaterThanOrEqual(2);
  });

  it('shows placeholder label text when no brand name and no logo', () => {
    expect(render()).toContain('โลโก้ของคุณ');
  });

  it('embeds the uploaded logo image instead of label text', () => {
    const html = render({ logoImage: 'data:image/png;base64,AAAA', brandName: 'ชื่อแบรนด์' });
    expect(html).toContain('data:image/png;base64,AAAA');
    expect(html).toContain('<image');
  });

  it('renders the tagline and scene background', () => {
    const html = render({ tagline: 'ชาแท้จากยอดดอย', scene: 'cafe' });
    expect(html).toContain('ชาแท้จากยอดดอย');
    expect(html).toContain('#F3E5D3'); // cafe bgFrom
  });

  it('uses idPrefix so two scenes can coexist on one page', () => {
    const a = renderToStaticMarkup(<BottleScene design={DEFAULT_DESIGN} idPrefix="one" />);
    expect(a).toContain('one-bg');
    expect(a).toContain('one-clip');
  });

  it('labelFontSize shrinks for long names and clamps', () => {
    expect(labelFontSize('ชา', 164)).toBe(34);
    expect(labelFontSize('ชื่อแบรนด์ที่ยาวมากเป็นพิเศษ', 164)).toBeGreaterThanOrEqual(14);
    expect(labelFontSize('ชื่อแบรนด์ที่ยาวมากเป็นพิเศษ', 164)).toBeLessThan(20);
  });
});
