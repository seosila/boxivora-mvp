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
3. Approve a production hosting target, source repository destination, and domain change before connecting the domain. The source repository is private and has no deployment configuration.
4. After approval, set `BOXIVORA_INDEXABLE=true` in the production build environment. The default build has `noindex, nofollow`. Contact and privacy carry `noindex` even with the production flag.
5. Verify the approved deployment, HTTPS and redirects, then submit `https://boxivora.com/sitemap.xml` in Search Console if desired.

No hosting, tracking, paid services, or DNS changes are required for local review.

## Enable contact delivery

Create a dedicated Boxivora form in Formspree and set the confirmed mailbox as its notification recipient in the Formspree dashboard. Set the build environment variable `BOXIVORA_FORMSPREE_ID` to the ID following `/f/` in that form's URL. The public HTML contains the form ID only. Review the Formspree settings and verify an approved preview submission reaches the inbox before launch.

Browser delivery tests intercept requests locally. To exercise them, set `BOXIVORA_FORMSPREE_ID=boxivoratest` for both the build and browser test command. Afterwards, remove the dummy variable before rebuilding a shareable preview.
