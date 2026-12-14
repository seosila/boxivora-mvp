import { expect, test } from '@playwright/test';
import { calculators } from '../src/lib/content';

test('unknown paths return a real 404 with recovery links and no canonical', async ({ page }) => {
  const response = await page.goto('/seo-preview-missing-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found', level: 1 })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Volume and capacity calculators' })).toHaveAttribute('href', '/#volume');
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
});

test('homepage and all calculator pages expose matching structured data', async ({ page, request }) => {
  await page.goto('/');
  const website = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
  expect(website['@graph'][0]).toMatchObject({ '@type': 'WebSite', name: 'Boxivora', url: 'https://boxivora.com/' });
  expect(website['@graph'][1]).toMatchObject({ '@type': 'CollectionPage', mainEntity: { '@type': 'ItemList', numberOfItems: calculators.length } });
  await expect(page.locator('img[src="/measurement.svg"]')).toHaveAttribute('alt', /length, width and height/);
  if (await page.locator('link[hreflang="de"]').count()) {
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://boxivora.com/');
  }
  for (const tool of calculators) {
    const path = '/' + tool.slug + '/';
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    const json = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1];
    const schema = JSON.parse(json ?? '{}');
    expect(schema['@graph']).toEqual([
      expect.objectContaining({ '@type': 'WebApplication', name: tool.title, url: 'https://boxivora.com' + path, offers: expect.objectContaining({ price: 0 }) }),
      expect.objectContaining({ '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', name: 'Home', position: 1, item: 'https://boxivora.com/' },
        { '@type': 'ListItem', name: tool.title, position: 2, item: 'https://boxivora.com' + path },
      ] }),
    ]);
    expect(schema['@graph'][0]).not.toHaveProperty('aggregateRating');
  }
  await page.goto('/volume-calculator/');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(breadcrumb.locator('[aria-current=page]')).toHaveText('Volume Calculator');
});

test('updated examples and contextual links are available on the target pages', async ({ page }) => {
  await page.goto('/square-footage-calculator/');
  await expect(page).toHaveTitle('Square Footage Calculator with Feet & Inches | Boxivora');
  await expect(page.getByText('11 packs', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'concrete volume calculator for a slab' })).toHaveAttribute('href', '/concrete-volume-calculator/');
  await page.goto('/volume-calculator/');
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(7);
  await expect(page.getByRole('table').getByRole('link', { name: 'Cylinder volume' })).toHaveAttribute('href', '/cylinder-volume-calculator/');
  await page.goto('/cbm-calculator/');
  await expect(page.getByText('combined carton volume is 1.5 m³', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'pallet calculator to estimate loaded height' })).toHaveAttribute('href', '/pallet-calculator/');
});

test('privacy notice reflects the current site and providers', async ({ page }) => {
  await page.goto('/privacy/');
  await expect(page.getByRole('heading', { name: 'Hosting and security' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Formspree privacy policy' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cloudflare privacy policy' })).toBeVisible();
  await expect(page.getByText('Draft privacy notice', { exact: false })).toHaveCount(0);
});

test('information pages have localized breadcrumbs matching the structured data', async ({ page }) => {
  for (const [path, home, label] of [
    ['/about/', '/', 'Home'],
    ['/methodology/', '/', 'Home'],
    ['/de/ueber-uns/', '/de/', 'Startseite'],
    ['/de/berechnungsmethoden/', '/de/', 'Startseite'],
  ]) {
    await page.goto(path);
    const nav = page.locator('main nav.tool-breadcrumb');
    await expect(nav.getByRole('link', { name: label })).toHaveAttribute('href', home);
    const current = await nav.locator('[aria-current="page"]').textContent();
    if (!(await page.locator('meta[name=robots]').count())) {
      const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
      expect(schema['@graph'][1]).toMatchObject({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { position: 1, name: label, item: 'https://boxivora.com' + home },
          { position: 2, name: current, item: 'https://boxivora.com' + path },
        ],
      });
    }
  }
});
