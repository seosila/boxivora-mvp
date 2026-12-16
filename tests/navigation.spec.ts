import { expect, test } from '@playwright/test';
import { calculators } from '../src/lib/content';

const names = ['Area & Dimensions', 'Volume & Capacity', 'Home & Garden', 'Pools & Tanks', 'Shipping & Packaging', 'Unit Converters', 'Wood & Timber'];

test('desktop navigation contains seven categories and the catalog lists each tool once', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Calculator categories' });
  await expect(nav.getByRole('link')).toHaveText(names);
  const rows = await nav.getByRole('link').evaluateAll(links => links.map(link => link.getBoundingClientRect().top));
  expect(new Set(rows).size).toBe(1);
  const cards = page.locator('#calculators article h3 a');
  await expect(cards).toHaveCount(calculators.length);
  for (const tool of calculators) {
    await expect(cards.and(page.locator('[href="/' + tool.slug + '/"]'))).toHaveCount(1);
  }
  await expect(page.getByRole('region', { name: 'Unit Converters' }).getByRole('link', { name: 'Convert carton dimensions to cubic meters' })).toHaveAttribute('href', '/cbm-calculator/');
});

test('mobile menu is collapsed, opens by keyboard, and closes on selection or Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const summary = page.locator('header summary');
  const details = page.locator('header details');
  const categories = page.getByRole('navigation', { name: 'Calculator categories' });
  await expect(summary).toBeVisible();
  expect(await page.locator('header').evaluate(el => el.getBoundingClientRect().height)).toBeLessThan(72);
  await expect(categories).toHaveCount(0);
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(details).toHaveAttribute('open', '');
  await expect(categories.getByRole('link')).toHaveText(names);
  await categories.getByRole('link', { name: 'Pools & Tanks' }).focus();
  await page.keyboard.press('Escape');
  await expect(details).not.toHaveAttribute('open');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Space');
  await categories.getByRole('link', { name: 'Pools & Tanks' }).click();
  await expect(page).toHaveURL(/#pools-tanks$/);
  await expect(details).not.toHaveAttribute('open');
  await expect(page.getByRole('region', { name: 'Pools & Tanks' })).toBeFocused();
});

test('category links work from a calculator page, and the old geometry anchor still exists', async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 780 });
  await page.goto('/tank-volume-calculator/');
  await page.locator('header summary').click();
  await page.getByRole('navigation', { name: 'Calculator categories' }).getByRole('link', { name: 'Shipping & Packaging' }).click();
  await expect(page).toHaveURL(/\/#shipping$/);
  await expect(page.getByRole('region', { name: 'Shipping & Packaging' })).toBeVisible();
  await expect(page.locator('#geometry')).toHaveCount(1);
});
