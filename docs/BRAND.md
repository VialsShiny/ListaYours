# Brand

The mark is a **gift box whose ribbon is tied into a heart**, drawn by hand as one SVG on a
120 × 104 canvas: two flat ink rectangles (lid and body, 2–3 unit corners), a vertical ribbon and a
heart on top, both in the red accent. No letters: the wordmark carries the name. It replaced the
L + Y monogram on 2026-12-21 (decision 105); the heart says what the tagline says, « partagée avec
ceux que j'aime ».

| File | Use |
|---|---|
| `frontend/public/logo.svg` | Full mark, served at `/logo.svg`. Colours follow `prefers-color-scheme` through CSS variables inside the file (ink `#0d0d0d` / `#f2f2f2`, accent `#cf3328` / `#ff6b5f`). |
| `frontend/app/icon.svg` | Favicon (Next file convention, square canvas, same light/dark switch). |
| `frontend/app/favicon.ico` | 32 px PNG-in-ICO fallback for browsers that ignore SVG icons. |
| `frontend/public/apple-touch-icon.png` | 180 px, ink background, iOS home screen. |
| `frontend/app/opengraph-image.tsx` | 1200 × 630 share banner rendered at build time with `ImageResponse` (`next/og`): the mark, the wordmark and the tagline from `voice.ts` on the ink background. It mirrors the geometry of `logo.svg`; change both together. |

Regenerate the two bitmaps after editing `icon.svg` (Chromium from Playwright, no extra
dependency):

```bash
cd frontend && node scripts/render-brand-icons.mjs
```

## Usage

- Keep the box monochrome: ink on the page background, or on-ink on an ink background. The red
  stays on the ribbon and the heart.
- Leave clear space of at least the ribbon width (8 units) around the mark; the minimum size is
  24 px, at which the heart still reads.
- The site header shows the `LISTAYOURS` wordmark (`--font-wordmark`), not the mark; the header
  is a shared component and gains the mark only once its owners add a slot for it.
- The site is never indexed: every page sends `<meta name="robots" content="noindex, nofollow">`
  and the `X-Robots-Tag` header; `robots.txt` allows everything so that crawlers can read the
  directive, and there is no sitemap.
