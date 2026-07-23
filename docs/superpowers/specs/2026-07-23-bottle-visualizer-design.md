# Bottle Visualizer ("ออกแบบขวดของคุณ") — Design

**Date:** 2026-07-23
**Status:** Approved (brainstorming session with owner)
**Branch:** `feature/bottle-visualizer`

## Problem

Brand owners can't picture the finished product — our glass bottle filled with *their*
beverage, wearing *their* logo. The catalog shows empty bottles; the imagination gap
costs inquiries. This feature lets a prospective customer design their bottle on the
site (beverage color + logo), see it presented like an ad, and send that design to us
as part of an inquiry.

## Decisions (from brainstorming)

| Question | Decision |
|---|---|
| End goal | Mockup is **attached to the inquiry** — no download or LINE-share buttons |
| Fidelity | **Instant illustrated** rendering, fully client-side; no AI generation, no per-use cost |
| Logo input | **Upload image + typed-brand-name fallback** (3 label text styles) |
| Product scope | **2 hero shapes to start**: round-clear-250, round-clear-1000; templates make later additions cheap |
| Placement | **Dedicated `/design` page** + home-page teaser CTA + links from the 2 product pages |
| Ad output | **Scene presets + headline**: 4 designed backgrounds, brand name as headline, optional tagline; 1:1 (1080×1080) format |
| Renderer | **Single layered SVG scene** is both live preview and export source; rasterized to PNG via offscreen canvas |

## User experience

Mobile-first single-screen editor at `/design`, statically generated with a client-side
editor island. Live 1:1 preview on top; controls stacked below.

Controls in order:

1. **ขวด** — thumbnails for ขวดกลมใส 250 มล. and 1 ลิตร.
2. **สีเครื่องดื่ม** — named Thai beverage preset swatches (ชาไทย, ชาเขียว, น้ำผึ้ง,
   กาแฟ, น้ำอัญชัน, น้ำสตรอว์เบอร์รี่, น้ำใส, …) plus a free color picker.
3. **โลโก้** — upload logo image (client-side downscale; transparent PNG recommended in
   helper text) **or** type brand name + pick one of 3 label text styles
   (คลาสสิก / โมเดิร์น / สนุก).
4. **ฉากโฆษณา** — 4 scene presets (สตูดิโอ, คาเฟ่อบอุ่น, สดชื่นผลไม้, มินิมอล);
   brand name renders as ad headline; optional one-line tagline input.

Single CTA: **"สอบถามพร้อมแบบดีไซน์นี้"** → existing inquiry form, prefilled with a
design summary; on submit the rendered PNG is attached to the inquiry email.

Home page gets a teaser section (mini preview + CTA → `/design`). The two covered
product pages link to `/design` with that bottle preselected.

All UI copy Thai; no prices anywhere (existing site rules unchanged).

## Architecture

One renderer, one state object. New code lives in `src/components/visualizer/`.

- **`DesignState`** — single object:
  `{ bottle, liquidColor, logo: { type: 'image', dataUri } | { type: 'text', name, style }, scene, tagline }`.
  Held in one React hook (`useDesignState`); controls write, `BottleScene` reads.
- **`BottleScene.tsx`** — the layered SVG: scene background → glass silhouette →
  liquid path (customer color, multiply-style blend, meniscus) → label zone (logo
  image or styled text) → glass highlight overlay → headline/tagline typography.
- **`bottle-templates.ts`** — typed SVG path data per bottle (glass outline, liquid
  region, label rect). Adding a future bottle = one more template entry.
- **`beverage-presets.ts`** / **`scenes.ts`** — pure data modules (names, colors,
  gradients, layout constants). No logic.
- **`LogoUploader.tsx`** — file input → validate image type → downscale (512 px
  longest side, EXIF-orientation-safe) → data URI into state.
- **`exportScene.ts`** — serialize the live SVG, inline the self-hosted Google Sans
  Thai+Latin subset and the logo as data URIs, rasterize via offscreen canvas to a
  1080×1080 PNG blob.

### Inquiry integration

Extend the existing `POST /api/inquiry` (no new routes, no storage):

- Schema (zod) gains optional `designSummary` (string: bottle, color preset name +
  hex, brand name, scene, tagline) and `designImage` (base64 PNG, capped at 1.5 MB
  encoded — comfortably inside the 4.5 MB Vercel Function body limit).
- Email via Resend: summary lines appended to the body; PNG attached.
- The image exists only in the email — nothing is stored server-side.

Static generation is preserved; the editor is a client island on a static page.

## Error handling

The site rule "an inquiry must never dead-end" extends to the visualizer:

- **Export failure** (old browser, canvas issues): inquiry still sends with the text
  `designSummary` only; user sees a Thai notice that details were sent without the
  image. LINE/phone fallback unchanged.
- **Logo upload**: non-image files rejected with a Thai message; large photos
  downscaled client-side; EXIF rotation handled.
- **Oversized attachment**: progressively downscale; if still over the cap, fall back
  to summary-only.
- **Server side**: invalid or oversized `designImage` is dropped by the route — it
  never fails the whole inquiry.

## Testing

- **Vitest**: design-state logic, preset data integrity, extended inquiry schema
  (accepts/drops `designImage` correctly), SVG serialization pipeline units.
- **Playwright**: smoke flow — open `/design`, pick bottle, set color, type brand
  name, pick scene, submit inquiry (mocked send), assert attachment present; existing
  suite stays green.

## Out of scope

- Download / LINE-share of the mockup image
- AI-generated photorealistic renders
- The other 4 catalog products (jars, amber 500, spray) — future template additions
- Movable text / stickers / free-form ad editor
- Any server-side storage of designs
