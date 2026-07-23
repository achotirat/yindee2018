# Bottle Visualizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/design` page where a brand owner picks a bottle, tints the liquid, adds a logo (upload or typed brand name), chooses an ad scene, and sends the rendered 1080×1080 PNG attached to an inquiry.

**Architecture:** One layered SVG scene (`BottleScene`) is both the live preview and the export source; a single `DesignState` object drives everything. The SVG is rasterized client-side to PNG, handed to the existing contact form via `sessionStorage`, and attached to the inquiry email through the existing `POST /api/inquiry` route (extended with two optional fields). No new dependencies, no storage, site stays fully static.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind 4, zod 4, Resend 6, Vitest 3, Playwright.

**Spec:** `docs/superpowers/specs/2026-07-23-bottle-visualizer-design.md`

## Global Constraints

- All UI copy is Thai; code, comments, and commit messages are English.
- **No prices anywhere** — never render "บาท" or numbers that read as prices.
- No new npm dependencies.
- Site stays statically generated; the editor is a client island on a static page.
- An inquiry must never dead-end: every failure path (export, upload, oversized image) degrades to a summary-only or plain inquiry, never a blocked submit.
- Product photos use `next/image`; the **user-generated design preview data-URI is not a product photo** and uses a raw `<img>` with an eslint-disable comment (documented in Task 7).
- Bottle display names must match catalog product names exactly: `ขวดกลมใส 250 มล.` and `ขวดกลมใส 1,000 มล.`
- Commit after every task with a conventional-commit message ending in:
  `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`
- Run commands from the repo root `/Users/temtem/projects/yindee2018` on branch `feature/bottle-visualizer`.

---

### Task 1: Design state + preset data modules

**Files:**
- Create: `src/components/visualizer/design-state.ts`
- Create: `src/components/visualizer/beverage-presets.ts`
- Create: `src/components/visualizer/text-styles.ts`
- Create: `src/components/visualizer/scenes.ts`
- Test: `tests/unit/visualizer-data.test.ts`

**Interfaces:**
- Consumes: nothing (leaf modules).
- Produces (later tasks import these exact names):
  - `type BottleSlug = 'round-clear-250' | 'round-clear-1000'`
  - `type TextStyleId = 'classic' | 'modern' | 'fun'`
  - `type SceneId = 'studio' | 'cafe' | 'fruity' | 'minimal'`
  - `type DesignState = { bottle: BottleSlug; liquidColor: string; brandName: string; logoImage: string | null; textStyle: TextStyleId; scene: SceneId; tagline: string }`
  - `DEFAULT_DESIGN: DesignState`
  - `BOTTLE_LABELS: Record<BottleSlug, string>`
  - `formatDesignSummary(d: DesignState): string`
  - `liquidColorLabel(hex: string): string`
  - `BEVERAGE_PRESETS: { id: string; name: string; color: string }[]`
  - `TEXT_STYLES: { id: TextStyleId; name: string }[]`
  - `SCENES: { id: SceneId; name: string; bgFrom: string; bgTo: string; accentColor: string; textColor: string; shadowOpacity: number }[]`

- [ ] **Step 1: Write the failing test**

Create `tests/unit/visualizer-data.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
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
    expect(BOTTLE_LABELS['round-clear-250']).toBe('ขวดกลมใส 250 มล.');
    expect(BOTTLE_LABELS['round-clear-1000']).toBe('ขวดกลมใส 1,000 มล.');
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/visualizer-data.test.ts`
Expected: FAIL — cannot resolve `@/components/visualizer/design-state`.

- [ ] **Step 3: Write the data modules**

Create `src/components/visualizer/beverage-presets.ts`:

```ts
export type BeveragePreset = { id: string; name: string; color: string };

export const BEVERAGE_PRESETS: BeveragePreset[] = [
  { id: 'thai-tea', name: 'ชาไทย', color: '#C75B12' },
  { id: 'green-tea', name: 'ชาเขียว', color: '#7BA05B' },
  { id: 'honey', name: 'น้ำผึ้ง', color: '#E8A317' },
  { id: 'coffee', name: 'กาแฟ', color: '#4A2C17' },
  { id: 'butterfly-pea', name: 'น้ำอัญชัน', color: '#3B4CC0' },
  { id: 'strawberry', name: 'สตรอว์เบอร์รี่', color: '#D3305D' },
  { id: 'clear', name: 'น้ำใส', color: '#DCEEF5' },
];
```

Create `src/components/visualizer/text-styles.ts`:

```ts
export type TextStyleId = 'classic' | 'modern' | 'fun';
export type TextStyle = { id: TextStyleId; name: string };

export const TEXT_STYLES: TextStyle[] = [
  { id: 'classic', name: 'คลาสสิก' },
  { id: 'modern', name: 'โมเดิร์น' },
  { id: 'fun', name: 'สนุก' },
];
```

Create `src/components/visualizer/scenes.ts`:

```ts
export type SceneId = 'studio' | 'cafe' | 'fruity' | 'minimal';

export type Scene = {
  id: SceneId;
  name: string;
  bgFrom: string;
  bgTo: string;
  accentColor: string;
  textColor: string;
  shadowOpacity: number;
};

export const SCENES: Scene[] = [
  { id: 'studio', name: 'สตูดิโอ', bgFrom: '#F5F1EC', bgTo: '#E2D9CE', accentColor: '#D8CCBC', textColor: '#3D3226', shadowOpacity: 0.18 },
  { id: 'cafe', name: 'คาเฟ่อบอุ่น', bgFrom: '#F3E5D3', bgTo: '#D9B98F', accentColor: '#C89F6B', textColor: '#4A2C17', shadowOpacity: 0.22 },
  { id: 'fruity', name: 'สดชื่นผลไม้', bgFrom: '#FFF3D6', bgTo: '#FFD98E', accentColor: '#FFB84D', textColor: '#8A4B08', shadowOpacity: 0.15 },
  { id: 'minimal', name: 'มินิมอล', bgFrom: '#FFFFFF', bgTo: '#EFEFEA', accentColor: '#E3E3DC', textColor: '#26261F', shadowOpacity: 0.1 },
];
```

Create `src/components/visualizer/design-state.ts`:

```ts
import { BEVERAGE_PRESETS } from './beverage-presets';
import { SCENES, type SceneId } from './scenes';
import { type TextStyleId } from './text-styles';

export type BottleSlug = 'round-clear-250' | 'round-clear-1000';
export type { SceneId, TextStyleId };

export type DesignState = {
  bottle: BottleSlug;
  liquidColor: string; // hex, e.g. '#C75B12'
  brandName: string; // label text (when no logo image) and ad headline
  logoImage: string | null; // data URI of uploaded logo
  textStyle: TextStyleId;
  scene: SceneId;
  tagline: string;
};

export const BOTTLE_LABELS: Record<BottleSlug, string> = {
  'round-clear-250': 'ขวดกลมใส 250 มล.',
  'round-clear-1000': 'ขวดกลมใส 1,000 มล.',
};

export const DEFAULT_DESIGN: DesignState = {
  bottle: 'round-clear-250',
  liquidColor: '#C75B12',
  brandName: '',
  logoImage: null,
  textStyle: 'classic',
  scene: 'studio',
  tagline: '',
};

export function liquidColorLabel(hex: string): string {
  const preset = BEVERAGE_PRESETS.find((p) => p.color.toLowerCase() === hex.toLowerCase());
  return preset ? `${preset.name} (${hex})` : hex;
}

export function formatDesignSummary(d: DesignState): string {
  const scene = SCENES.find((s) => s.id === d.scene);
  return [
    `ขวด: ${BOTTLE_LABELS[d.bottle]}`,
    `สีเครื่องดื่ม: ${liquidColorLabel(d.liquidColor)}`,
    d.brandName && `แบรนด์: ${d.brandName}`,
    d.logoImage ? 'โลโก้: อัปโหลดโลโก้ (ดูไฟล์แนบ)' : d.brandName ? 'โลโก้: ข้อความชื่อแบรนด์' : '',
    scene && `ฉากโฆษณา: ${scene.name}`,
    d.tagline && `สโลแกน: ${d.tagline}`,
  ]
    .filter(Boolean)
    .join('\n');
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/visualizer-data.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 5: Commit**

```bash
git add src/components/visualizer tests/unit/visualizer-data.test.ts
git commit -m "feat: visualizer design state and preset data modules

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: Bottle SVG templates

**Files:**
- Create: `src/components/visualizer/bottle-templates.ts`
- Test: `tests/unit/bottle-templates.test.ts`

**Interfaces:**
- Consumes: `type BottleSlug` from `./design-state` (Task 1).
- Produces:
  - `type BottleTemplate = { slug: BottleSlug; viewBox: { w: number; h: number }; glassPath: string; capPath: string; liquidTopY: number; meniscus: { cx: number; cy: number; rx: number; ry: number }; labelRect: { x: number; y: number; w: number; h: number; rx: number }; highlight: { x: number; y: number; w: number; h: number; rx: number } }`
  - `BOTTLE_TEMPLATES: Record<BottleSlug, BottleTemplate>`
  - `getBottleTemplate(slug: BottleSlug): BottleTemplate`
  - `hasBottleTemplate(slug: string): slug is BottleSlug`

- [ ] **Step 1: Write the failing test**

Create `tests/unit/bottle-templates.test.ts`:

```ts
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
    expect(slugs.sort()).toEqual(['round-clear-1000', 'round-clear-250']);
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
    expect(getBottleTemplate('round-clear-1000').viewBox.h).toBeGreaterThan(
      getBottleTemplate('round-clear-250').viewBox.h
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/bottle-templates.test.ts`
Expected: FAIL — cannot resolve `@/components/visualizer/bottle-templates`.

- [ ] **Step 3: Write the templates**

Create `src/components/visualizer/bottle-templates.ts`:

```ts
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
  return slug in BOTTLE_TEMPLATES;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/bottle-templates.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add src/components/visualizer/bottle-templates.ts tests/unit/bottle-templates.test.ts
git commit -m "feat: SVG bottle templates for the two hero bottles

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 3: BottleScene SVG component

**Files:**
- Create: `src/components/visualizer/BottleScene.tsx`
- Modify: `vitest.config.ts` (include `.test.tsx` files)
- Test: `tests/unit/bottle-scene.test.tsx`

**Interfaces:**
- Consumes: `DesignState`, `TEXT_STYLES` types (Task 1), `getBottleTemplate` (Task 2), `SCENES` (Task 1).
- Produces:
  - `BottleScene({ design, idPrefix = 'bs' }: { design: DesignState; idPrefix?: string }): React.ReactElement` — a pure, server-renderable `<svg viewBox="0 0 1080 1080">`; no hooks, no browser APIs.
  - `labelFontSize(name: string, rectW: number): number` (exported for tests)

- [ ] **Step 1: Allow .tsx unit tests**

In `vitest.config.ts` change the include line to:

```ts
test: { environment: 'node', include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'] },
```

- [ ] **Step 2: Write the failing test**

Create `tests/unit/bottle-scene.test.tsx`:

```tsx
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
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run tests/unit/bottle-scene.test.tsx`
Expected: FAIL — cannot resolve `@/components/visualizer/BottleScene`.

- [ ] **Step 4: Write the component**

Create `src/components/visualizer/BottleScene.tsx` (no `'use client'` — it must stay server-renderable):

```tsx
import type { DesignState } from './design-state';
import { getBottleTemplate } from './bottle-templates';
import { SCENES } from './scenes';

const SCENE_SIZE = 1080;
const BOTTLE_AREA_H = 660;
const BOTTLE_BOTTOM_Y = 980;

export function labelFontSize(name: string, rectW: number): number {
  const fit = Math.floor((rectW - 24) / (Math.max(1, name.length) * 0.72));
  return Math.max(14, Math.min(34, fit));
}

export function BottleScene({ design, idPrefix = 'bs' }: { design: DesignState; idPrefix?: string }) {
  const scene = SCENES.find((s) => s.id === design.scene) ?? SCENES[0];
  const tpl = getBottleTemplate(design.bottle);
  const scale = BOTTLE_AREA_H / tpl.viewBox.h;
  const x0 = SCENE_SIZE / 2 - (tpl.viewBox.w * scale) / 2;
  const y0 = BOTTLE_BOTTOM_Y - tpl.viewBox.h * scale;
  const bgId = `${idPrefix}-bg`;
  const clipId = `${idPrefix}-clip`;
  const label = tpl.labelRect;
  const showTextLabel = !design.logoImage;
  const labelText = design.brandName || 'โลโก้ของคุณ';
  const labelTextFill = design.brandName ? '#3D3226' : '#9CA3AF';
  const fs = labelFontSize(labelText, label.w);
  const labelCx = label.x + label.w / 2;
  const labelCy = label.y + label.h / 2;

  return (
    <svg
      viewBox={`0 0 ${SCENE_SIZE} ${SCENE_SIZE}`}
      role="img"
      aria-label="ตัวอย่างขวดพร้อมแบรนด์ของคุณ"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={scene.bgFrom} />
          <stop offset="100%" stopColor={scene.bgTo} />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={tpl.glassPath} />
        </clipPath>
      </defs>

      {/* scene background + soft accents */}
      <rect width={SCENE_SIZE} height={SCENE_SIZE} fill={`url(#${bgId})`} />
      <circle cx="160" cy="820" r="150" fill={scene.accentColor} opacity="0.45" />
      <circle cx="940" cy="380" r="110" fill={scene.accentColor} opacity="0.35" />
      <circle cx="890" cy="900" r="60" fill={scene.accentColor} opacity="0.5" />

      {/* ad headline + tagline */}
      {design.brandName && (
        <text
          x={SCENE_SIZE / 2}
          y={150}
          textAnchor="middle"
          fontSize="76"
          fontWeight="700"
          fill={scene.textColor}
        >
          {design.brandName}
        </text>
      )}
      {design.tagline && (
        <text
          x={SCENE_SIZE / 2}
          y={218}
          textAnchor="middle"
          fontSize="32"
          fill={scene.textColor}
          opacity="0.75"
        >
          {design.tagline}
        </text>
      )}

      {/* floor shadow */}
      <ellipse cx={SCENE_SIZE / 2} cy={BOTTLE_BOTTOM_Y + 8} rx="250" ry="26" fill="#000000" opacity={scene.shadowOpacity} />

      {/* bottle */}
      <g transform={`translate(${x0} ${y0}) scale(${scale})`}>
        {/* liquid: a rect clipped to the bottle silhouette */}
        <g clipPath={`url(#${clipId})`}>
          <rect
            x="0"
            y={tpl.liquidTopY}
            width={tpl.viewBox.w}
            height={tpl.viewBox.h - tpl.liquidTopY}
            fill={design.liquidColor}
            opacity="0.9"
          />
          <ellipse {...tpl.meniscus} fill="#FFFFFF" opacity="0.18" />
        </g>
        {/* glass tint + outline */}
        <path d={tpl.glassPath} fill="#FFFFFF" opacity="0.08" />
        <path d={tpl.glassPath} fill="none" stroke="rgba(30,40,50,0.4)" strokeWidth="3" />
        {/* shine */}
        <rect {...tpl.highlight} fill="#FFFFFF" opacity="0.35" />
        {/* cap */}
        <path d={tpl.capPath} fill="#C8CCD0" stroke="rgba(30,40,50,0.4)" strokeWidth="2.5" />

        {/* label */}
        <rect
          x={label.x}
          y={label.y}
          width={label.w}
          height={label.h}
          rx={label.rx}
          fill="#FFFFFF"
          opacity="0.96"
          stroke="rgba(30,40,50,0.15)"
        />
        {design.logoImage ? (
          <image
            href={design.logoImage}
            x={label.x + 14}
            y={label.y + 14}
            width={label.w - 28}
            height={label.h - 28}
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <LabelText
            text={labelText}
            fill={labelTextFill}
            fontSize={fs}
            cx={labelCx}
            cy={labelCy}
            style={design.textStyle}
            label={label}
            accent={design.liquidColor}
          />
        )}
      </g>
    </svg>
  );
}

function LabelText({
  text,
  fill,
  fontSize,
  cx,
  cy,
  style,
  label,
  accent,
}: {
  text: string;
  fill: string;
  fontSize: number;
  cx: number;
  cy: number;
  style: DesignState['textStyle'];
  label: { x: number; y: number; w: number; h: number; rx: number };
  accent: string;
}) {
  const common = {
    x: cx,
    y: cy,
    textAnchor: 'middle' as const,
    dominantBaseline: 'central' as const,
    fontSize,
  };
  if (style === 'classic') {
    return (
      <>
        <rect x={label.x + 8} y={label.y + 8} width={label.w - 16} height={label.h - 16} rx={label.rx - 4} fill="none" stroke={fill} strokeWidth="1.5" opacity="0.5" />
        <rect x={label.x + 14} y={label.y + 14} width={label.w - 28} height={label.h - 28} rx={label.rx - 8} fill="none" stroke={fill} strokeWidth="0.75" opacity="0.4" />
        <text {...common} fontWeight="700" letterSpacing="1" fill={fill}>
          {text}
        </text>
      </>
    );
  }
  if (style === 'modern') {
    return (
      <>
        <text {...common} fontWeight="500" letterSpacing="3" fill={fill}>
          {text}
        </text>
        <line x1={cx - label.w * 0.2} y1={cy + fontSize} x2={cx + label.w * 0.2} y2={cy + fontSize} stroke={fill} strokeWidth="1.5" opacity="0.6" />
      </>
    );
  }
  // fun: dark pill behind white text, slight tilt; accent keeps the liquid color visible
  return (
    <g transform={`rotate(-3 ${cx} ${cy})`}>
      <rect x={label.x + 12} y={cy - fontSize} width={label.w - 24} height={fontSize * 2} rx={fontSize} fill="#26261F" />
      <circle cx={label.x + 12 + fontSize} cy={cy} r={fontSize * 0.35} fill={accent} />
      <text {...common} fontWeight="700" fill="#FFFFFF">
        {text}
      </text>
    </g>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/bottle-scene.test.tsx`
Expected: PASS (7 tests).

- [ ] **Step 6: Run the whole unit suite**

Run: `npm test`
Expected: all existing + new tests PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/visualizer/BottleScene.tsx tests/unit/bottle-scene.test.tsx vitest.config.ts
git commit -m "feat: BottleScene layered SVG renderer

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 4: Inquiry schema + route extension (summary + attachment)

**Files:**
- Modify: `src/lib/inquiry-schema.ts`
- Modify: `src/app/api/inquiry/route.ts`
- Test: `tests/unit/inquiry-schema.test.ts` (extend), `tests/unit/inquiry-route.test.ts` (extend)

**Interfaces:**
- Consumes: existing `InquirySchema`, route from Phase 1.
- Produces:
  - `InquirySchema` output gains `designSummary: string` (default `''`) and `designImage: string` (default `''`, sanitized — empty when invalid).
  - `PNG_DATA_URI_PREFIX = 'data:image/png;base64,'`
  - `DESIGN_IMAGE_MAX_CHARS = 1_600_000`
  - `sanitizeDesignImage(s: string): string`
  - Route: appends design summary to the email body, adds `attachments: [{ filename: 'bottle-design.png', content: <base64 without prefix> }]` when `designImage` is present, appends `(แนบแบบดีไซน์)` to the subject.

- [ ] **Step 1: Write the failing schema tests**

Append to the `describe` block in `tests/unit/inquiry-schema.test.ts` (keep existing tests untouched):

```ts
import { sanitizeDesignImage, PNG_DATA_URI_PREFIX, DESIGN_IMAGE_MAX_CHARS } from '@/lib/inquiry-schema';

// ... inside describe(...):
  it('accepts an inquiry with design fields and passes them through', () => {
    const r = InquirySchema.safeParse({
      name: 'สมชาย',
      phone: '0812345678',
      designSummary: 'ขวด: ขวดกลมใส 250 มล.',
      designImage: `${PNG_DATA_URI_PREFIX}iVBORw0KGgo=`,
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.designSummary).toBe('ขวด: ขวดกลมใส 250 มล.');
      expect(r.data.designImage).toBe(`${PNG_DATA_URI_PREFIX}iVBORw0KGgo=`);
    }
  });

  it('silently drops a non-PNG or malformed designImage instead of failing', () => {
    const r = InquirySchema.safeParse({
      name: 'สมชาย',
      phone: '0812345678',
      designImage: 'data:image/svg+xml;base64,PHN2Zz4=',
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.designImage).toBe('');
  });

  it('drops an oversized designImage', () => {
    const big = PNG_DATA_URI_PREFIX + 'A'.repeat(DESIGN_IMAGE_MAX_CHARS);
    expect(sanitizeDesignImage(big)).toBe('');
  });

  it('drops base64 payloads with illegal characters', () => {
    expect(sanitizeDesignImage(`${PNG_DATA_URI_PREFIX}<script>`)).toBe('');
  });
```

Note: the existing test file already imports `InquirySchema`; merge the new import into the existing import statement.

- [ ] **Step 2: Run to verify failure**

Run: `npx vitest run tests/unit/inquiry-schema.test.ts`
Expected: FAIL — `sanitizeDesignImage` not exported.

- [ ] **Step 3: Extend the schema**

In `src/lib/inquiry-schema.ts`, add above the schema:

```ts
export const PNG_DATA_URI_PREFIX = 'data:image/png;base64,';
export const DESIGN_IMAGE_MAX_CHARS = 1_600_000; // ~1.2 MB decoded, inside Vercel's 4.5 MB body limit

export function sanitizeDesignImage(s: string): string {
  if (!s.startsWith(PNG_DATA_URI_PREFIX)) return '';
  if (s.length > DESIGN_IMAGE_MAX_CHARS) return '';
  const b64 = s.slice(PNG_DATA_URI_PREFIX.length);
  return /^[A-Za-z0-9+/=]+$/.test(b64) ? s : '';
}
```

And add these two fields to the `z.object({ ... })` (before `.refine`):

```ts
    designSummary: z.string().trim().max(1500).optional().default(''),
    designImage: z.string().optional().default('').transform(sanitizeDesignImage),
```

- [ ] **Step 4: Write the failing route tests**

Append inside `describe('POST /api/inquiry', ...)` in `tests/unit/inquiry-route.test.ts`:

```ts
  it('attaches the design PNG and includes the summary in the body', async () => {
    const res = await POST(
      req({
        ...valid,
        designSummary: 'ขวด: ขวดกลมใส 250 มล.\nสีเครื่องดื่ม: ชาไทย (#C75B12)',
        designImage: 'data:image/png;base64,iVBORw0KGgo=',
      })
    );
    expect(res.status).toBe(200);
    const arg = sendMock.mock.calls[0][0];
    expect(arg.subject).toContain('(แนบแบบดีไซน์)');
    expect(arg.text).toContain('ชาไทย (#C75B12)');
    expect(arg.attachments).toEqual([{ filename: 'bottle-design.png', content: 'iVBORw0KGgo=' }]);
  });

  it('sends without attachment when designImage is invalid', async () => {
    const res = await POST(req({ ...valid, designImage: 'data:image/gif;base64,R0lGOD=' }));
    expect(res.status).toBe(200);
    const arg = sendMock.mock.calls[0][0];
    expect(arg.attachments).toBeUndefined();
    expect(arg.subject).not.toContain('(แนบแบบดีไซน์)');
  });
```

Run: `npx vitest run tests/unit/inquiry-route.test.ts` — expected: the two new tests FAIL.

- [ ] **Step 5: Extend the route**

In `src/app/api/inquiry/route.ts`:

1. Import the prefix: `import { InquirySchema, PNG_DATA_URI_PREFIX } from '@/lib/inquiry-schema';`
2. Change the subject line to:

```ts
      subject: `[สอบถามราคา] ${d.product || 'ไม่ระบุสินค้า'}${d.quantity ? ` — ${d.quantity}` : ''}${d.designImage ? ' (แนบแบบดีไซน์)' : ''}`,
```

3. In the `text:` array, after the `d.message && ...` line add:

```ts
        d.designSummary && `\n— แบบดีไซน์จากระบบออกแบบขวด —\n${d.designSummary}`,
```

4. After the `text:` property, add the attachment:

```ts
      ...(d.designImage
        ? { attachments: [{ filename: 'bottle-design.png', content: d.designImage.slice(PNG_DATA_URI_PREFIX.length) }] }
        : {}),
```

- [ ] **Step 6: Run both test files, then the full suite**

Run: `npx vitest run tests/unit/inquiry-schema.test.ts tests/unit/inquiry-route.test.ts && npm test`
Expected: all PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/inquiry-schema.ts src/app/api/inquiry/route.ts tests/unit/inquiry-schema.test.ts tests/unit/inquiry-route.test.ts
git commit -m "feat: inquiry accepts optional design summary and PNG attachment

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 5: Design handoff storage + PNG export pipeline

**Files:**
- Create: `src/components/visualizer/design-handoff.ts`
- Create: `src/components/visualizer/exportScene.ts`
- Create: `public/fonts/GoogleSans-Thai.woff2` (copy of `src/fonts/GoogleSans-Thai.woff2`)
- Test: `tests/unit/design-handoff.test.ts`

**Interfaces:**
- Consumes: nothing from other tasks (standalone).
- Produces:
  - `type DesignHandoff = { summary: string; image: string; product: string }` (`image` may be `''`)
  - `DESIGN_STORAGE_KEY = 'yindee2018:design'`
  - `saveDesignHandoff(storage: Storage, h: DesignHandoff): void`
  - `loadDesignHandoff(storage: Storage): DesignHandoff | null`
  - `clearDesignHandoff(storage: Storage): void`
  - `exportDesignImage(svg: SVGSVGElement): Promise<string | null>` — PNG data URI ≤ `MAX_IMAGE_CHARS`, or `null` when export is impossible (caller falls back to summary-only)
  - `fontFaceCss(base64Woff2: string): string`, `inlineSvg(markup: string, extraCss: string): string` (pure, exported for tests)

- [ ] **Step 1: Copy the font for export embedding**

```bash
mkdir -p public/fonts && cp src/fonts/GoogleSans-Thai.woff2 public/fonts/GoogleSans-Thai.woff2
```

(The exported SVG is rasterized as a standalone image document, so it cannot see the page's `next/font` styles — the font must be fetchable and inlined as a data URI.)

- [ ] **Step 2: Write the failing tests**

Create `tests/unit/design-handoff.test.ts`:

```ts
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
```

- [ ] **Step 3: Run to verify failure**

Run: `npx vitest run tests/unit/design-handoff.test.ts`
Expected: FAIL — modules missing.

- [ ] **Step 4: Implement the modules**

Create `src/components/visualizer/design-handoff.ts`:

```ts
export type DesignHandoff = { summary: string; image: string; product: string };

export const DESIGN_STORAGE_KEY = 'yindee2018:design';

export function saveDesignHandoff(storage: Storage, h: DesignHandoff): void {
  try {
    storage.setItem(DESIGN_STORAGE_KEY, JSON.stringify(h));
  } catch {
    // Quota or private-mode failure: the contact page will simply show no design card.
  }
}

export function loadDesignHandoff(storage: Storage): DesignHandoff | null {
  try {
    const raw = storage.getItem(DESIGN_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<DesignHandoff>;
    if (typeof p.summary !== 'string' || typeof p.image !== 'string' || typeof p.product !== 'string') return null;
    return { summary: p.summary, image: p.image, product: p.product };
  } catch {
    return null;
  }
}

export function clearDesignHandoff(storage: Storage): void {
  try {
    storage.removeItem(DESIGN_STORAGE_KEY);
  } catch {
    // ignore
  }
}
```

Create `src/components/visualizer/exportScene.ts`:

```ts
// Rasterizes the live BottleScene <svg> to a 1:1 PNG data URI for the inquiry attachment.
// The SVG is loaded as a standalone image document, so fonts and the logo must be data URIs.

export const MAX_IMAGE_CHARS = 1_500_000; // stays under the server cap of 1_600_000
const FONT_URL = '/fonts/GoogleSans-Thai.woff2';
const EXPORT_SIZES = [1080, 720];

export function fontFaceCss(base64Woff2: string): string {
  return `@font-face{font-family:'GoogleSansThai';src:url(data:font/woff2;base64,${base64Woff2}) format('woff2');font-weight:400 700;}text{font-family:'GoogleSansThai',sans-serif;}`;
}

export function inlineSvg(markup: string, extraCss: string): string {
  return markup.replace(/<svg([^>]*)>/, `<svg$1><style>${extraCss}</style>`);
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

let fontCssPromise: Promise<string> | null = null;
function loadFontCss(): Promise<string> {
  fontCssPromise ??= fetch(FONT_URL)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((buf) => fontFaceCss(toBase64(buf)))
    .catch(() => ''); // export still works, headline just falls back to a system font
  return fontCssPromise;
}

async function rasterize(svg: SVGSVGElement, size: number, fontCss: string): Promise<string> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(size));
  clone.setAttribute('height', String(size));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const markup = inlineSvg(new XMLSerializer().serializeToString(clone), fontCss);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('svg image failed to load'));
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  ctx.drawImage(img, 0, 0, size, size);
  return canvas.toDataURL('image/png');
}

export async function exportDesignImage(svg: SVGSVGElement): Promise<string | null> {
  try {
    const fontCss = await loadFontCss();
    for (const size of EXPORT_SIZES) {
      const dataUrl = await rasterize(svg, size, fontCss);
      if (dataUrl.length <= MAX_IMAGE_CHARS) return dataUrl;
    }
    return null; // even 720px is too heavy (giant logo) — summary-only fallback
  } catch {
    return null;
  }
}
```

- [ ] **Step 5: Run tests**

Run: `npx vitest run tests/unit/design-handoff.test.ts && npm test`
Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/visualizer/design-handoff.ts src/components/visualizer/exportScene.ts public/fonts/GoogleSans-Thai.woff2 tests/unit/design-handoff.test.ts
git commit -m "feat: design handoff storage and SVG-to-PNG export pipeline

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 6: Editor UI + /design page

**Files:**
- Create: `src/components/visualizer/useDesignState.ts`
- Create: `src/components/visualizer/LogoUploader.tsx`
- Create: `src/components/visualizer/DesignControls.tsx`
- Create: `src/components/visualizer/DesignEditor.tsx`
- Create: `src/app/design/page.tsx`
- Modify: `src/app/sitemap.ts`

**Interfaces:**
- Consumes: everything from Tasks 1, 2, 3, 5 — exact names listed in those tasks.
- Produces:
  - `useDesignState(initialBottle?: string | null): { design: DesignState; update: UpdateDesign }` with `type UpdateDesign = <K extends keyof DesignState>(key: K, value: DesignState[K]) => void`
  - `LogoUploader({ value, onChange }: { value: string | null; onChange: (dataUri: string | null) => void })`
  - `DesignControls({ design, update }: { design: DesignState; update: UpdateDesign })`
  - `DesignEditor()` — client component; Task 9's e2e drives it via these exact accessible names: buttons `ขวดกลมใส 250 มล.` / `ขวดกลมใส 1,000 มล.` / preset names (e.g. `ชาเขียว`) / scene names (e.g. `คาเฟ่อบอุ่น`) / `สอบถามพร้อมแบบดีไซน์นี้`; labeled inputs `ชื่อแบรนด์` and `สโลแกน`.

- [ ] **Step 1: Create the hook**

Create `src/components/visualizer/useDesignState.ts`:

```ts
'use client';

import { useCallback, useState } from 'react';
import { DEFAULT_DESIGN, type DesignState } from './design-state';
import { hasBottleTemplate } from './bottle-templates';

export type UpdateDesign = <K extends keyof DesignState>(key: K, value: DesignState[K]) => void;

export function useDesignState(initialBottle?: string | null) {
  const [design, setDesign] = useState<DesignState>(() =>
    initialBottle && hasBottleTemplate(initialBottle)
      ? { ...DEFAULT_DESIGN, bottle: initialBottle }
      : DEFAULT_DESIGN
  );
  const update: UpdateDesign = useCallback((key, value) => {
    setDesign((d) => ({ ...d, [key]: value }));
  }, []);
  return { design, update };
}
```

- [ ] **Step 2: Create the logo uploader**

Create `src/components/visualizer/LogoUploader.tsx`:

```tsx
'use client';

import { useRef, useState } from 'react';

const MAX_EDGE = 512;

async function fileToDataUri(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return canvas.toDataURL('image/png');
}

export function LogoUploader({ value, onChange }: { value: string | null; onChange: (dataUri: string | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('ไฟล์ต้องเป็นรูปภาพ (PNG หรือ JPG)');
      return;
    }
    try {
      onChange(await fileToDataUri(file));
      setError('');
    } catch {
      setError('อ่านไฟล์รูปไม่สำเร็จ กรุณาลองรูปอื่น');
    }
  }

  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} aria-label="อัปโหลดไฟล์โลโก้" />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium"
        >
          {value ? 'เปลี่ยนโลโก้' : 'อัปโหลดโลโก้'}
        </button>
        {value && (
          <button type="button" onClick={() => onChange(null)} className="text-sm text-neutral-500 underline">
            ลบโลโก้
          </button>
        )}
      </div>
      <p className="text-xs text-neutral-500">แนะนำไฟล์ PNG พื้นหลังโปร่งใสเพื่อผลลัพธ์ที่สวยที่สุด</p>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Create the controls**

Create `src/components/visualizer/DesignControls.tsx`:

```tsx
'use client';

import { BEVERAGE_PRESETS } from './beverage-presets';
import { SCENES } from './scenes';
import { TEXT_STYLES } from './text-styles';
import { BOTTLE_LABELS, type BottleSlug, type DesignState } from './design-state';
import { LogoUploader } from './LogoUploader';
import type { UpdateDesign } from './useDesignState';

const inputCls = 'w-full rounded-lg border border-neutral-300 px-3 py-2';

export function DesignControls({ design, update }: { design: DesignState; update: UpdateDesign }) {
  return (
    <div className="space-y-8">
      <fieldset className="space-y-3">
        <legend className="font-bold">1. เลือกขวด</legend>
        <div className="flex gap-3">
          {(Object.keys(BOTTLE_LABELS) as BottleSlug[]).map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => update('bottle', slug)}
              aria-pressed={design.bottle === slug}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                design.bottle === slug ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300'
              }`}
            >
              {BOTTLE_LABELS[slug]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-bold">2. สีเครื่องดื่ม</legend>
        <div className="flex flex-wrap items-center gap-2">
          {BEVERAGE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.name}
              aria-label={p.name}
              aria-pressed={design.liquidColor.toLowerCase() === p.color.toLowerCase()}
              onClick={() => update('liquidColor', p.color)}
              className={`h-10 w-10 rounded-full border-2 ${
                design.liquidColor.toLowerCase() === p.color.toLowerCase() ? 'border-neutral-900 ring-2 ring-neutral-900/30' : 'border-white shadow'
              }`}
              style={{ backgroundColor: p.color }}
            />
          ))}
          <label className="ml-2 flex items-center gap-2 text-sm text-neutral-600">
            สีอื่น ๆ
            <input
              type="color"
              value={design.liquidColor}
              onChange={(e) => update('liquidColor', e.target.value)}
              className="h-10 w-10 cursor-pointer rounded border border-neutral-300"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-bold">3. โลโก้และชื่อแบรนด์</legend>
        <div>
          <label htmlFor="brandName" className="mb-1 block text-sm font-medium">
            ชื่อแบรนด์
          </label>
          <input
            id="brandName"
            value={design.brandName}
            maxLength={40}
            onChange={(e) => update('brandName', e.target.value)}
            placeholder="เช่น สวนชาใจดี"
            className={inputCls}
          />
        </div>
        <LogoUploader value={design.logoImage} onChange={(v) => update('logoImage', v)} />
        {!design.logoImage && (
          <div className="flex gap-2">
            {TEXT_STYLES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => update('textStyle', t.id)}
                aria-pressed={design.textStyle === t.id}
                className={`rounded-lg border px-3 py-1.5 text-sm ${
                  design.textStyle === t.id ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-bold">4. ฉากโฆษณา</legend>
        <div className="flex flex-wrap gap-2">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => update('scene', s.id)}
              aria-pressed={design.scene === s.id}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                design.scene === s.id ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-5 w-5 rounded-full border border-black/10"
                style={{ background: `linear-gradient(${s.bgFrom}, ${s.bgTo})` }}
              />
              {s.name}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="tagline" className="mb-1 block text-sm font-medium">
            สโลแกน (ไม่บังคับ)
          </label>
          <input
            id="tagline"
            value={design.tagline}
            maxLength={60}
            onChange={(e) => update('tagline', e.target.value)}
            placeholder="เช่น ชาแท้จากยอดดอย"
            className={inputCls}
          />
        </div>
      </fieldset>
    </div>
  );
}
```

- [ ] **Step 4: Create the editor**

Create `src/components/visualizer/DesignEditor.tsx`:

```tsx
'use client';

import { useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BottleScene } from './BottleScene';
import { DesignControls } from './DesignControls';
import { useDesignState } from './useDesignState';
import { BOTTLE_LABELS, formatDesignSummary } from './design-state';
import { exportDesignImage } from './exportScene';
import { saveDesignHandoff } from './design-handoff';

export function DesignEditor() {
  const sp = useSearchParams();
  const router = useRouter();
  const { design, update } = useDesignState(sp.get('bottle'));
  const previewRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  async function onInquire() {
    setBusy(true);
    const product = BOTTLE_LABELS[design.bottle];
    let image: string | null = null;
    try {
      const svg = previewRef.current?.querySelector('svg');
      if (svg) image = await exportDesignImage(svg);
    } catch {
      image = null; // summary-only fallback — the inquiry must never dead-end
    }
    saveDesignHandoff(window.sessionStorage, {
      summary: formatDesignSummary(design),
      image: image ?? '',
      product,
    });
    router.push(`/contact?design=1&product=${encodeURIComponent(product)}`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div ref={previewRef} className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200">
        <BottleScene design={design} idPrefix="editor" />
      </div>
      <div className="space-y-8">
        <DesignControls design={design} update={update} />
        <button
          type="button"
          onClick={onInquire}
          disabled={busy}
          className="w-full rounded-lg bg-neutral-900 px-6 py-4 font-medium text-white disabled:opacity-50 sm:w-auto"
        >
          {busy ? 'กำลังสร้างภาพ…' : 'สอบถามพร้อมแบบดีไซน์นี้'}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create the page and add it to the sitemap**

Create `src/app/design/page.tsx`:

```tsx
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { DesignEditor } from '@/components/visualizer/DesignEditor';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ออกแบบขวดของคุณ',
  description: `เลือกสีเครื่องดื่ม ใส่โลโก้ แล้วดูขวดแก้วของคุณเป็นภาพโฆษณา — ส่งแบบให้ ${site.name} ประเมินราคาได้ทันที`,
};

export default function DesignPage() {
  return (
    <div className="space-y-8 py-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">ออกแบบขวดของคุณ</h1>
        <p className="max-w-2xl text-neutral-600">
          เลือกขวด เติมสีเครื่องดื่มของคุณ ใส่โลโก้หรือชื่อแบรนด์ แล้วดูสินค้าของคุณเป็นภาพโฆษณา
          พอใจแล้วส่งแบบมาสอบถามราคาได้เลย
        </p>
      </div>
      <Suspense>
        <DesignEditor />
      </Suspense>
    </div>
  );
}
```

In `src/app/sitemap.ts`, add after the `/products` entry:

```ts
    { url: `${site.url}/design`, priority: 0.9 },
```

- [ ] **Step 6: Verify lint, types, and build**

Run: `npm run lint && npm test && npm run build`
Expected: lint clean, tests PASS, build succeeds and lists `/design` as a static route.

- [ ] **Step 7: Commit**

```bash
git add src/components/visualizer src/app/design src/app/sitemap.ts
git commit -m "feat: /design editor page with live bottle preview

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 7: Contact form shows and sends the design

**Files:**
- Modify: `src/components/InquiryForm.tsx`

**Interfaces:**
- Consumes: `loadDesignHandoff`, `clearDesignHandoff`, `type DesignHandoff` (Task 5); API fields `designSummary` / `designImage` (Task 4).
- Produces: when the URL has `?design=1`, the form shows a design card (thumbnail + summary + `ลบแบบดีไซน์ออก` button, heading text `แนบแบบดีไซน์ขวดของคุณมาด้วย`) and submits the design fields with the inquiry. Task 9's e2e depends on those exact strings.

- [ ] **Step 1: Extend InquiryForm**

Apply these changes to `src/components/InquiryForm.tsx`:

1. Extend imports:

```tsx
import { useEffect, useState } from 'react';
import {
  loadDesignHandoff,
  clearDesignHandoff,
  type DesignHandoff,
} from '@/components/visualizer/design-handoff';
```

2. Inside the component, add design state below the existing `status` state:

```tsx
  const [design, setDesign] = useState<DesignHandoff | null>(null);

  useEffect(() => {
    if (sp.get('design') === '1') setDesign(loadDesignHandoff(window.sessionStorage));
  }, [sp]);

  function removeDesign() {
    clearDesignHandoff(window.sessionStorage);
    setDesign(null);
  }
```

3. In `onSubmit`, include the design fields in the POST body:

```tsx
        body: JSON.stringify({
          ...parsed.data,
          company: (raw.company as string) ?? '',
          designSummary: design?.summary ?? '',
          designImage: design?.image ?? '',
        }),
```

4. On success (inside the `if (res.ok && body.ok)` branch) clear the handoff first:

```tsx
        clearDesignHandoff(window.sessionStorage);
        setStatus({ state: 'success' });
```

5. Render the design card as the first child inside the `<form>` (before the name field):

```tsx
      {design && (
        <div className="flex items-start gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          {design.image && (
            // eslint-disable-next-line @next/next/no-img-element -- user-generated data-URI preview, not a catalog product photo
            <img src={design.image} alt="แบบดีไซน์ขวดของคุณ" className="h-24 w-24 rounded-lg border border-amber-200 object-cover" />
          )}
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium text-amber-900">แนบแบบดีไซน์ขวดของคุณมาด้วย</p>
            <p className="whitespace-pre-wrap text-xs text-amber-800">{design.summary}</p>
            <button type="button" onClick={removeDesign} className="text-xs text-amber-700 underline">
              ลบแบบดีไซน์ออก
            </button>
          </div>
        </div>
      )}
```

- [ ] **Step 2: Verify lint, types, tests, build**

Run: `npm run lint && npm test && npm run build`
Expected: all clean. (Behavior is exercised end-to-end in Task 9.)

- [ ] **Step 3: Commit**

```bash
git add src/components/InquiryForm.tsx
git commit -m "feat: inquiry form attaches the customer's bottle design

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 8: Entry points — home teaser + product page links

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/products/[slug]/page.tsx`

**Interfaces:**
- Consumes: `BottleScene` (Task 3), `DEFAULT_DESIGN` (Task 1), `hasBottleTemplate` (Task 2). `BottleScene` is server-renderable — both pages stay server components.
- Produces: home link `ลองออกแบบเลย` → `/design`; product-page link `ออกแบบขวดนี้พร้อมโลโก้ของคุณ` → `/design?bottle=<slug>` (only for slugs with a template). Task 9's e2e depends on these exact link names.

- [ ] **Step 1: Add the home teaser**

In `src/app/page.tsx`, add imports:

```tsx
import { BottleScene } from '@/components/visualizer/BottleScene';
import { DEFAULT_DESIGN, type DesignState } from '@/components/visualizer/design-state';
```

Add a module-level constant above `HomePage`:

```tsx
const TEASER_DESIGN: DesignState = {
  ...DEFAULT_DESIGN,
  brandName: 'แบรนด์ของคุณ',
  scene: 'cafe',
  tagline: 'ขวดของคุณ สีของคุณ โลโก้ของคุณ',
};
```

Insert this section between the hero section and the `หมวดหมู่สินค้า` section:

```tsx
      <section className="grid gap-6 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100 p-8 sm:grid-cols-2 sm:items-center">
        <div className="space-y-3">
          <h2 className="text-2xl font-bold">ออกแบบขวดของคุณเอง</h2>
          <p className="text-neutral-600">
            เลือกสีเครื่องดื่ม ใส่โลโก้ของแบรนด์ แล้วดูขวดของคุณเป็นภาพโฆษณา — ส่งแบบให้เราประเมินราคาได้ทันที
          </p>
          <Link href="/design" className="inline-block rounded-lg bg-neutral-900 px-6 py-3 font-medium text-white">
            ลองออกแบบเลย
          </Link>
        </div>
        <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-xl">
          <BottleScene design={TEASER_DESIGN} idPrefix="teaser" />
        </div>
      </section>
```

- [ ] **Step 2: Add the product-page link**

In `src/app/products/[slug]/page.tsx`, add the import:

```tsx
import { hasBottleTemplate } from '@/components/visualizer/bottle-templates';
```

Inside the `สนใจสินค้านี้?` box, after the `สอบถามราคา` link (inside the same `flex flex-wrap gap-3` div), add:

```tsx
              {hasBottleTemplate(p.slug) && (
                <Link
                  href={`/design?bottle=${p.slug}`}
                  className="rounded-lg border border-neutral-300 px-5 py-2.5 font-medium"
                >
                  ออกแบบขวดนี้พร้อมโลโก้ของคุณ
                </Link>
              )}
```

- [ ] **Step 3: Verify lint, tests, build**

Run: `npm run lint && npm test && npm run build`
Expected: all clean; home page still static.

- [ ] **Step 4: Commit**

```bash
git add src/app/page.tsx "src/app/products/[slug]/page.tsx"
git commit -m "feat: visualizer entry points on home and product pages

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 9: End-to-end test + full verification

**Files:**
- Create: `tests/e2e/design.spec.ts`

**Interfaces:**
- Consumes: the accessible names produced by Tasks 6–8 (listed there) and the existing inquiry form labels (`ชื่อ *`, `เบอร์โทร`, `ส่งคำถาม`, success text `ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด`). The Playwright web server already runs with `INQUIRY_DRY_RUN=1` (no real email is sent).
- Produces: the finished, fully verified feature branch.

- [ ] **Step 1: Write the e2e spec**

Create `tests/e2e/design.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('brand owner designs a bottle and sends it with an inquiry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'ลองออกแบบเลย' }).click();
  await expect(page).toHaveURL(/\/design$/);
  await expect(page.locator('body')).not.toContainText('บาท'); // no prices, ever

  await page.getByRole('button', { name: 'ขวดกลมใส 1,000 มล.' }).click();
  await page.getByRole('button', { name: 'ชาเขียว' }).click();
  await page.getByLabel('ชื่อแบรนด์').fill('สวนชาใจดี');
  await page.getByRole('button', { name: 'คาเฟ่อบอุ่น' }).click();
  await page.getByLabel('สโลแกน (ไม่บังคับ)').fill('ชาแท้จากยอดดอย');

  // preview reflects the choices before we send anything
  await expect(page.locator('svg[role="img"]').first()).toContainText('สวนชาใจดี');

  await page.getByRole('button', { name: 'สอบถามพร้อมแบบดีไซน์นี้' }).click();
  await expect(page).toHaveURL(/\/contact\?design=1/);

  await expect(page.getByText('แนบแบบดีไซน์ขวดของคุณมาด้วย')).toBeVisible();
  await expect(page.getByText('ชาเขียว', { exact: false }).first()).toBeVisible();
  await expect(page.getByLabel('สินค้าที่สนใจ')).toHaveValue('ขวดกลมใส 1,000 มล.');
  await expect(page.getByAltText('แบบดีไซน์ขวดของคุณ')).toBeVisible();

  await page.getByLabel('ชื่อ *').fill('ทดสอบ ดีไซน์');
  await page.getByLabel('เบอร์โทร').fill('0812345678');
  await page.getByRole('button', { name: 'ส่งคำถาม' }).click();
  await expect(page.getByText('ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด')).toBeVisible();
});

test('product page links into the designer with the bottle preselected', async ({ page }) => {
  await page.goto('/products/round-clear-250');
  await page.getByRole('link', { name: 'ออกแบบขวดนี้พร้อมโลโก้ของคุณ' }).click();
  await expect(page).toHaveURL(/\/design\?bottle=round-clear-250$/);
  await expect(page.getByRole('button', { name: 'ขวดกลมใส 250 มล.' })).toHaveAttribute('aria-pressed', 'true');
});
```

Note: if `toContainText` on the SVG proves flaky, assert with
`await expect(page.locator('svg[role="img"] text', { hasText: 'สวนชาใจดี' }).first()).toBeVisible();` instead.

- [ ] **Step 2: Run the e2e suite**

Run: `npx playwright test`
Expected: the two new tests and the existing `inquiry.spec.ts` PASS. (The web server builds the site first; allow the configured 240 s timeout.)

- [ ] **Step 3: Full verification sweep**

Run: `npm run lint && npm test && npm run build && npx playwright test`
Expected: everything green.

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/design.spec.ts
git commit -m "test: e2e coverage for the bottle design inquiry flow

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```
