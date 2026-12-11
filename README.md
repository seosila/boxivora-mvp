# Boxivora MVP

A static Astro site with TypeScript, React calculator islands, Tailwind CSS, and hand-authored SVG diagrams. The pages use US English. Measurements are calculated locally in the browser.

## Local review

Requirements are Node.js 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview --host 127.0.0.1 --port 4321
```

Open [the local preview](http://127.0.0.1:4321/). Use `pnpm dev` for editing. The `dist/` directory is the static build output. Calculators need no backend. Contact delivery is disabled until a Formspree form ID is configured.

## Verification

```sh
pnpm check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

Run browser tests on the default preview build. Tests cover calculations, responsive layout, automated accessibility, and preview metadata. Review with your preferred browser and assistive technology before launch.

## Launch review

1. Approve the page wording, branding, and calculator behavior. The floor allowance defaults to 10% and can be edited per project.
2. Connect a dedicated Boxivora form in Formspree and approve the privacy notice.
3. Approve a production hosting target, source repository destination, and domain change before connecting the domain. The source repository is private. Cloudflare Pages uses direct upload for the boxivora-preview project.
4. After approval, set `BOXIVORA_INDEXABLE=true` in the production build environment. The default build has `noindex, nofollow`. Contact and privacy carry `noindex` even with the production flag. Cloudflare Pages applies the host-specific rules in `public/_headers` to keep pages.dev and www out of search. The canonical host is https://boxivora.com.
5. Verify the approved deployment, HTTPS and redirects, then submit `https://boxivora.com/sitemap.xml` in Search Console if desired.

No hosting, tracking, paid services, or DNS changes are required for local review.

## Enable contact delivery

The dedicated Boxivora Contact form uses Formspree ID `mgayayny`. Set `BOXIVORA_FORMSPREE_ID=mgayayny` in the hosting build environment or in an ignored local `.env.local` file. Omit the variable to disable delivery on a preview. Manage the notification recipient in Formspree and verify an approved preview submission reaches the inbox before launch.

Browser delivery tests intercept requests locally. To exercise them, set `BOXIVORA_FORMSPREE_ID=boxivoratest` for both the build and browser test command. Afterwards, remove the dummy variable before rebuilding a shareable preview.

## Cloudflare canonical redirect

The Pages output includes the root 404.html. The `cloudflare/www-redirect.json` file describes a Cloudflare zone Single Redirect and is applied separately from a Pages upload, as an additional rule in the existing redirect ruleset. It matches only www.boxivora.com and issues a permanent redirect to https://boxivora.com with the same path and query string. Activate it with the approved release. Verify the header and destination for a www URL with a query and check that the corresponding apex URL still serves the page.
