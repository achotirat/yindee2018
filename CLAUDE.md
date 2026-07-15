# CLAUDE.md — Yindee2018

Product website for **Yindee2018**, a Thai glass bottle wholesale & retail company.
The site shows the product catalog; customers inquire via form, LINE, or phone.
There is no e-commerce: no cart, no checkout, no payments.

## Stack

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- All pages statically generated at build time
- The only server code is `POST /api/inquiry` (Vercel Function) → sends email via Resend
- Deployed on Vercel

## Hard constraints — decided in the design; ask before changing

- **Thai language only.** No i18n plumbing, no `/en` routes.
- **No prices anywhere on the site.** Pricing is inquiry-only (wholesale business decision).
- **No database, no CMS.** Products are JSON files in `data/products/`, validated by a
  zod schema at build time. A malformed product file must fail the build loudly.
- **An inquiry must never dead-end.** If the email send fails, the customer sees a Thai
  fallback message with the LINE button and phone number.

## Content model

- `data/products/*.json` — one file per product (slug, name, category, capacityMl, shape,
  color, neckSizeMm, capOptions, dimensions, piecesPerBox, description, images, featured,
  available). Schema lives in `src/lib/schema.ts`.
- `data/categories.json` — category list (slug, Thai name, description, cover image)
- `public/products/<slug>/01.jpg, 02.jpg, …` — product photos; galleries order by filename
- Adding a product = one JSON file + photos. Catalog, filters, detail page, and home
  (if `featured`) all derive from the data.

## Conventions

- **Visual source of truth: the owner's Claude Design deliverable.** Implement the UI
  to match it; don't invent a competing direction. Fall back to spec defaults only
  where the design leaves gaps.
- Mobile-first layouts; most visitors arrive on phones via LINE/Facebook
- Product photos only via `next/image` — never a raw `<img>`
- Font: Google Sans (self-hosted, OFL) via `next/font/local` — variable font in
  `src/fonts/`, weights 400–700, full Thai coverage. Subset to Thai+Latin woff2
  during implementation; never load fonts from a third-party CDN
- UI copy is Thai; code, comments, and commit messages are English
- Secrets (`RESEND_API_KEY`, `INQUIRY_TO_EMAIL`) live in Vercel env vars / `.env.local`,
  never committed

## Commands

Standard Next.js scripts (once scaffolded):

- `npm run dev` — dev server
- `npm run build` — production build (also runs product-data validation)
- `npm test` — Vitest unit tests (inquiry route, filter logic)
- `npx playwright test` — smoke test of the inquiry flow

## Design doc

`docs/superpowers/specs/2026-07-10-yindee2018-website-design.md`
