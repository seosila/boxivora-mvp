# Boxivora MVP

A static Astro site with TypeScript, React calculator islands, Tailwind CSS, and hand-authored SVG diagrams. The pages use US English. Measurements are calculated locally in the browser.

## Local review

Requirements are Node.js 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview --host 127.0.0.1 --port 4321
```

Open [the local preview](http://127.0.0.1:4321/). Use `pnpm dev` for editing. The `dist/` directory is the static build output. The site has no runtime APIs or external services.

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
2. Supply the public contact address and approve the final privacy notice, including the production host and any services you choose to add.
3. Approve a production hosting target, source repository destination, and domain change before connecting the domain. The local repository has no remote or deployment configuration.
4. After approval, set `BOXIVORA_INDEXABLE=true` in the production build environment. The default build has `noindex, nofollow`. Contact and privacy currently carry `noindex` even with the production flag because they are placeholders. Review their indexing when replacing the drafts.
5. Verify the approved deployment, HTTPS and redirects, then submit `https://boxivora.com/sitemap.xml` in Search Console if desired.

No hosting, tracking, paid services, or DNS changes are required for local review.
