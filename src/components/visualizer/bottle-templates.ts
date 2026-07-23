import type { BottleSlug } from './design-state';

export type BottleTemplate = {
  slug: BottleSlug;
  viewBox: { w: number; h: number };
  glassPath: string; // bottle silhouette, used as outline and clip
  capPath: string; // aluminum screw cap
  liquidTopY: number; // y of the liquid surface in template coords
  meniscus: { cx: number; cy: number; rx: number; ry: number };
  labelRect: { x: number; y: number; w: number; h: number; rx: number };
  highlight: { x: number; y: number; w: number; h: number; rx: number };
};

// Proportions derived from catalog dimensions:
// 250 ml — 160 mm tall, 55 mm dia; 1,000 ml — 280 mm tall, 85 mm dia.
export const BOTTLE_TEMPLATES: Record<BottleSlug, BottleTemplate> = {
  'round-clear-250': {
    slug: 'round-clear-250',
    viewBox: { w: 260, h: 640 },
    glassPath:
      'M 97 92 L 97 148 C 97 186 20 198 20 252 L 20 574 Q 20 600 46 600 L 214 600 Q 240 600 240 574 L 240 252 C 240 198 163 186 163 148 L 163 92 Q 163 84 155 84 L 105 84 Q 97 84 97 92 Z',
    capPath: 'M 93 46 Q 93 40 99 40 L 161 40 Q 167 40 167 46 L 167 84 L 93 84 Z',
    liquidTopY: 210,
    meniscus: { cx: 130, cy: 210, rx: 104, ry: 10 },
    labelRect: { x: 48, y: 320, w: 164, h: 168, rx: 14 },
    highlight: { x: 34, y: 270, w: 18, h: 290, rx: 9 },
  },
  'round-clear-1000': {
    slug: 'round-clear-1000',
    viewBox: { w: 320, h: 780 },
    glassPath:
      'M 122 104 L 122 160 C 122 204 20 216 20 274 L 20 710 Q 20 740 50 740 L 270 740 Q 300 740 300 710 L 300 274 C 300 216 198 204 198 160 L 198 104 Q 198 96 190 96 L 130 96 Q 122 96 122 104 Z',
    capPath: 'M 116 50 Q 116 44 122 44 L 198 44 Q 204 44 204 50 L 204 96 L 116 96 Z',
    liquidTopY: 230,
    meniscus: { cx: 160, cy: 230, rx: 132, ry: 12 },
    labelRect: { x: 56, y: 380, w: 208, h: 210, rx: 16 },
    highlight: { x: 36, y: 290, w: 22, h: 400, rx: 11 },
  },
};

export function getBottleTemplate(slug: BottleSlug): BottleTemplate {
  return BOTTLE_TEMPLATES[slug];
}

export function hasBottleTemplate(slug: string): slug is BottleSlug {
  return Object.prototype.hasOwnProperty.call(BOTTLE_TEMPLATES, slug);
}
