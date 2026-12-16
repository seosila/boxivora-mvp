import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('estimates square footage, allowance, packs and cost across rooms', async ({ page }) => {
  await page.goto('/square-footage-calculator/');
  const room = page.getByRole('group', { name: 'Room 1' });
  await room.getByLabel('Length (ft)').fill('12');
  await room.getByLabel('Length (in)').fill('6');
  await room.getByLabel('Width (ft)').fill('10');
  await page.getByRole('button', { name: 'Add room' }).click();
  const secondRoom = page.getByRole('group', { name: 'Room 2' });
  await expect(secondRoom.getByLabel('Length (ft)')).toBeFocused();
  await page.getByRole('button', { name: 'Calculate area' }).click();
  await expect(page.getByRole('alert')).toContainText('room 2');
  await secondRoom.getByLabel('Length (ft)').fill('5');
  await secondRoom.getByLabel('Width (ft)').fill('4');
  await page.getByLabel('Coverage per pack').fill('23');
  await page.getByLabel('Price per pack').fill('20');
  await page.getByRole('button', { name: 'Calculate area' }).click();
  const result = page.getByRole('status');
  await expect(result).toContainText('145 sq ft');
  await expect(result).toContainText('159.5 sq ft');
  await expect(result).toContainText('Whole packs to buy7');
  await expect(result).toContainText('$140.00');
  await secondRoom.getByRole('button', { name: 'Remove room 2' }).click();
  await expect(result).toContainText('Enter measurements');
});

test('changes volume shape and converts its result', async ({ page }) => {
  await page.goto('/volume-calculator/');
  await page.locator('form').getByLabel('Shape').selectOption('cylinder');
  await expect(page.getByRole('img', { name: 'Cylinder' })).toBeVisible();
  await page.getByLabel('Radius').fill('2');
  await page.getByLabel('Height').fill('3');
  await page.getByLabel('Result unit').selectOption('yd');
  await page.getByRole('button', { name: 'Calculate volume' }).click();
  await expect(page.getByRole('status')).toContainText('1.3963 yd³');
  await expect(page.getByRole('status')).toContainText('37.6991 ft³');
});

test('totals multiple items with mixed units and quantity', async ({ page }) => {
  await page.goto('/cubic-feet-calculator/');
  const first = page.getByRole('group', { name: 'Item 1' });
  await first.getByLabel('Length', { exact: true }).fill('24');
  await first.getByLabel('Length unit').selectOption('in');
  await first.getByLabel('Width', { exact: true }).fill('1');
  await first.getByLabel('Height', { exact: true }).fill('30.48');
  await first.getByLabel('Height unit').selectOption('cm');
  await first.getByLabel('Quantity').fill('3');
  await page.getByRole('button', { name: 'Add item' }).click();
  const second = page.getByRole('group', { name: 'Item 2' });
  for (const label of ['Length', 'Width', 'Height']) await second.getByLabel(label, { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Calculate volume' }).click();
  await expect(page.getByRole('status')).toContainText('14 ft³');
  await expect(page.getByRole('status')).toContainText('6 ft³');
  await expect(page.getByRole('status')).toContainText('8 ft³');
});

for (const path of ['/', '/square-footage-calculator/', '/volume-calculator/', '/cubic-feet-calculator/', '/pool-volume-calculator/', '/tank-volume-calculator/', '/aquarium-volume-calculator/', '/concrete-volume-calculator/', '/cylinder-volume-calculator/', '/sphere-volume-calculator/', '/cone-volume-calculator/', '/rectangular-prism-volume-calculator/', '/cbm-calculator/', '/dimensional-weight-calculator/', '/box-volume-calculator/', '/pallet-calculator/', '/box-size-calculator/', '/box-packing-calculator/', '/methodology/', '/privacy/', '/contact/']) {
  test('mobile accessibility and preview metadata at ' + path, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://boxivora.com' + path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('serves robots and sitemap and omits launch placeholders from sitemap', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('Sitemap: https://boxivora.com/sitemap.xml');
  const xml = await request.get('/sitemap.xml');
  expect(xml.ok()).toBe(true);
  const sitemap = await xml.text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(25);
  expect(sitemap).toContain('/about/');
  expect(sitemap).toContain('/cubic-feet-calculator/');
  expect(sitemap).toContain('/pool-volume-calculator/');
  expect(sitemap).toContain('/tank-volume-calculator/');
  expect(sitemap).toContain('/aquarium-volume-calculator/');
  expect(sitemap).toContain('/concrete-volume-calculator/');
  for (const shape of ['cylinder', 'sphere', 'cone', 'rectangular-prism']) {
    expect(sitemap).toContain('/' + shape + '-volume-calculator/');
  }
  for (const slug of ['cbm', 'dimensional-weight', 'box-volume', 'pallet', 'box-size', 'box-packing']) {
    expect(sitemap).toContain('/' + slug + '-calculator/');
  }
  expect(sitemap).not.toMatch(/privacy|contact|terms/);
  const german = await request.get('/sitemap-de.xml');
  expect(german.ok()).toBe(true);
  const germanSitemap = await german.text();
  expect(germanSitemap.match(/<loc>/g)).toHaveLength(25);
  expect(germanSitemap).toContain('/de/ueber-uns/');
  expect(germanSitemap).not.toMatch(/datenschutz|kontakt|nutzungsbedingungen/);
});
