# Yindee2018 Product Website — Design

**Date:** 2026-07-10
**Status:** Approved by owner (brainstorming session)

## Purpose

A product website for Yindee2018, a Thai glass bottle wholesale & retail company.
Goals: show the product catalog credibly, and convert visitors into inquiries via
form, LINE, or phone. Explicit non-goals: e-commerce (no cart/checkout/payments),
user accounts, inventory tracking.

## Decisions made during brainstorming

| Question | Decision |
|---|---|
| Catalog management | Owner edits data files in the repo (with Claude Code); no CMS |
| Inquiry channels | Contact form → email, LINE deep link, click-to-call phone |
| Language | Thai only |
| Catalog size | ~30–150 products, categorized, basic filtering |
| Pricing | Not shown publicly — inquiry-only |
| Hosting | Vercel |
| Stack | Next.js (App Router) static, chosen over Astro and Eleventy |

## Architecture

Next.js (App Router) + TypeScript (strict) + Tailwind CSS on Vercel. Every page is
statically generated at build time. There is no database and no CMS; the only dynamic
code is one API route for the inquiry form.

### Pages

- **`/` Home** — hero with bottle photography, short company intro (wholesale & retail),
  featured categories linking into the catalog, contact strip (LINE / phone / form link).
  About-us content is a section here, not a separate route.
- **`/products` Catalog** — grid of all products with client-side filters: category,
  capacity range, shape. Filters are reflected in URL params so filtered views are
  shareable and category links can deep-link.
- **`/products/[slug]` Product detail** — statically generated per product: photo
  gallery, spec table, and three inquiry actions ("สอบถามราคา" opens the form with the
  product pre-filled; LINE button; `tel:` link).
- **`/contact`** — inquiry form, LINE QR/link, phone, address, business hours.
- **`POST /api/inquiry`** — validates and emails the inquiry via Resend.

## Content model

- `data/products/*.json` — one file per product:
  `slug`, `name` (Thai), `category`, `capacityMl`, `shape`, `color`, `neckSizeMm`,
  `capOptions[]`, `dimensions` (height/diameter mm), `piecesPerBox`, `description`,
  `images[]`, `featured` (bool), `available` (bool — hide without deleting).
  **No price field by design.**
- `data/categories.json` — `slug`, Thai name, description, cover image. The real
  category set is defined from the actual catalog during implementation.
- `public/products/<slug>/01.jpg…` — photos; galleries order by filename;
  rendered exclusively through `next/image`.
- **Build-time validation:** a zod schema validates every product file during the
  build. Missing fields, unknown categories, or broken image paths fail the build
  with a clear message. This is the safety net that makes repo-as-CMS reliable.

## Inquiry flow

Form fields: name, phone, LINE ID **or** email (≥1 contact channel required),
product of interest (auto-filled from product page, editable), approximate quantity,
message.

1. Client-side validation with Thai error messages.
2. `POST /api/inquiry` re-validates server-side with the same zod schema.
3. Email sent to the owner via Resend (free tier). Subject includes product name and
   quantity for inbox triage. Customer sees a Thai success confirmation.

**Spam protection:** honeypot field (bot submissions silently dropped) + per-IP rate
limiting on the route. No CAPTCHA.

**Error handling:** if the email send fails, the customer sees an honest Thai fallback
("ส่งไม่สำเร็จ กรุณาติดต่อทาง LINE หรือโทร …") with the LINE button and phone number
inline — an inquiry never dead-ends. Failures are logged (visible in Vercel logs).

**Config:** `RESEND_API_KEY`, `INQUIRY_TO_EMAIL` as Vercel env vars; LINE ID and phone
number as site config constants.

## Visual design

**The owner designs the UI in Claude Design and delivers it as the visual source of
truth; implementation follows that deliverable**, not an invented direction. Layout,
palette, spacing, and component styling decisions belong to the Claude Design
handoff. Where the deliverable leaves gaps, fall back to: product-photography-forward,
generous whitespace, neutral palette with one accent color, mobile-first (most
visitors arrive on phones from LINE/Facebook).

Typeface (fixed regardless of design handoff): **Google Sans**, self-hosted under
the OFL — the variable font (wght 400–700, verified full Thai coverage) lives in
`src/fonts/` with its license, loaded via `next/font/local`. During implementation,
subset it to Thai+Latin and convert to woff2 (the raw TTF is 4.7 MB — too heavy for
mobile-first pages) and drop the unused `GRAD`/`opsz` axes.

**Build sequencing:** structure, data layer, and inquiry flow are not blocked on the
visual design — they proceed first with minimal styling; the Claude Design handoff
is then applied as the UI layer.

## Performance & SEO

Static pages + `next/image` should score green Core Web Vitals. Each product page
gets a Thai `<title>`/meta description and Product structured data (without price),
targeting searches like "ขวดแก้ว ขายส่ง".

## Testing

- **Build-time validation** (zod on product data) + TypeScript strict mode are the
  primary defense.
- **Vitest** unit tests for the inquiry API route (validation, honeypot, rate limit,
  email-failure fallback) and catalog filter logic.
- **Playwright** smoke test: home → product page → submit inquiry (email mocked) →
  success message.
- No per-page render tests — static pages from validated data don't need them.

## Open items for implementation

These are content inputs, not design gaps — collected from the owner during
implementation:

- Real category set and initial product data/photos
- LINE ID, phone number, address, business hours
- Logo / brand accent color (if none, pick a tasteful default during design)
- **Visual design handoff from Claude Design (owner-provided)** — gates the final
  UI styling pass, not the structural build
