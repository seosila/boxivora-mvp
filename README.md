<p align="center">
  <a href="https://boxivora.com/"><img src="public/mark.svg" width="92" alt="Boxivora logo"></a>
</p>

<h1 align="center">Boxivora</h1>
<p align="center"><strong>Measure, calculate, visualise.</strong></p>
<p align="center">
  <a href="https://boxivora.com/">Visit website (EN)</a> ·
  <a href="https://boxivora.com/de/">Deutsch</a> ·
  <a href="https://boxivora.com/ro/">Română</a> ·
  <a href="https://boxivora.com/methodology/">Methodology</a>
</p>

[![Boxivora preview](public/og-en.png)](https://boxivora.com/)

## About

Boxivora is a free, trilingual collection of visual calculators for area, volume, dimensions, materials and shipping. It helps homeowners, DIY enthusiasts, students, e-commerce sellers and logistics professionals estimate quantities and compare units without creating an account.

All calculator inputs and results are processed locally in the browser. Results are estimates; check real measurements and applicable professional requirements before relying on them.

## Calculator catalogue

| Category | Tools |
| --- | --- |
| Area and materials | [Square footage](https://boxivora.com/square-footage-calculator/), [Concrete volume](https://boxivora.com/concrete-volume-calculator/), [Cubic yards](https://boxivora.com/cubic-yard-calculator/), [Tile](https://boxivora.com/tile-calculator/), [Flooring](https://boxivora.com/flooring-calculator/), [Paint](https://boxivora.com/paint-calculator/), [Gravel](https://boxivora.com/gravel-calculator/) |
| Volume and geometry | [Volume](https://boxivora.com/volume-calculator/), [Cubic feet](https://boxivora.com/cubic-feet-calculator/), [Cylinder](https://boxivora.com/cylinder-volume-calculator/), [Sphere](https://boxivora.com/sphere-volume-calculator/), [Cone](https://boxivora.com/cone-volume-calculator/), [Rectangular prism](https://boxivora.com/rectangular-prism-volume-calculator/) |
| Water capacity | [Pool](https://boxivora.com/pool-volume-calculator/), [Tank](https://boxivora.com/tank-volume-calculator/), [Aquarium](https://boxivora.com/aquarium-volume-calculator/) |
| Packaging and logistics | [CBM](https://boxivora.com/cbm-calculator/), [Dimensional weight](https://boxivora.com/dimensional-weight-calculator/), [Box volume](https://boxivora.com/box-volume-calculator/), [Pallet](https://boxivora.com/pallet-calculator/), [Box size](https://boxivora.com/box-size-calculator/), [Box packing](https://boxivora.com/box-packing-calculator/) |
| Wood and timber | [Board feet](https://boxivora.com/board-foot-calculator/), [Log volume](https://boxivora.com/log-volume-calculator/), [Firewood cords](https://boxivora.com/firewood-cord-calculator/), [Wood converter](https://boxivora.com/wood-volume-converter/), [Log board feet](https://boxivora.com/log-board-foot-calculator/) |

All 27 calculators are available in English, German and Romanian, with localized units, practical explanations and diagrams.

## Technology

- Astro 6 static site generation, TypeScript, React calculator islands, Tailwind CSS 4.
- Responsive layouts and hand-authored SVG diagrams.
- Cloudflare Pages direct-upload hosting; custom domain and canonical HTTPS URLs.
- Localized metadata, structured data, breadcrumbs, reciprocal hreflang, separate XML sitemaps and [llms.txt](https://boxivora.com/llms.txt).

## Local development

Requirements: Node.js 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:4321/ for development.

```sh
pnpm check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

Preview the static build with `pnpm preview --host 127.0.0.1 --port 4321`. Build output is in `dist/`.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/pages/` | English, German and Romanian routes and sitemap generation |
| `src/components/` | Interactive calculators, diagrams and reusable UI |
| `src/lib/` | Formulas, unit conversions and localized content |
| `src/layouts/` | Shared page layout and metadata |
| `public/` | Brand assets, hosting headers and AI discovery file |
| `tests/` | Calculation and browser regression tests |
| `cloudflare/` | Canonical www redirect configuration |

## Deployment and configuration

Preview builds are non-indexable by default. On an approved production build, set `BOXIVORA_INDEXABLE=true` and `BOXIVORA_DE_INDEXABLE=true`. Contact and legal pages retain their configured robots directives. Upload only `dist/` to Cloudflare Pages; preserve the existing canonical redirect and host-specific headers.

Production builds (`BOXIVORA_INDEXABLE=true`) use the existing public Boxivora Formspree endpoint across all languages. Local previews disable delivery unless explicitly configured via `BOXIVORA_FORMSPREE_ID`. Manage notification recipients privately. For isolated browser delivery tests, use `boxivoratest` as the dummy form ID for both build and test commands; remove it afterward.

The separate `cloudflare/www-redirect.json` rule preserves the path and query when redirecting www to the apex domain.

## Discover more

- [English sitemap](https://boxivora.com/sitemap.xml)
- [German sitemap](https://boxivora.com/sitemap-de.xml)
- [Contact & feedback](https://boxivora.com/contact/)

The public website is the production service. This repository documents its implementation; public visibility is not an open-source license.

## Three-language catalog and timber calculators

EN, DE and RO contain the same 27-tool catalog. The five timber tools share the same React UI logic and calculation functions in `src/lib/wood.ts`, with localized labels, examples, units and paths in `src/lib/wood-content.ts`. Romanian uses the existing global indexability flag; German retains its separate existing flag. Romanian sitemap: https://boxivora.com/sitemap-ro.xml. Solid wood and stacked/loose firewood are distinguished; packing factors are editable estimates. Log yield formulas are estimates and are not official commercial scaling tables.
