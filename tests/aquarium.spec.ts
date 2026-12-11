import { expect, test } from '@playwright/test';

test('shows water estimate after allowing for the waterline, substrate, and decor', async ({ page }) => {
  await page.goto('/aquarium-volume-calculator/');
  await page.getByLabel('Inside length (in)').fill('20');
  await page.getByLabel('Inside width (in)').fill('10');
  await page.getByLabel('Inside height (in)').fill('12');
  await page.getByLabel('Water depth').fill('11');
  await page.getByLabel('Average substrate depth').fill('1');
  await page.getByRole('button', { name: 'Calculate aquarium volume' }).click();
  const status = page.getByRole('status');
  await expect(status).toContainText('8.66 US gal');
  await expect(status).toContainText('10.39 US gal');
  await page.getByLabel('Solid share of substrate').fill('50');
  await page.getByLabel('Submerged decor displacement').fill('0.5');
  await page.getByRole('button', { name: 'Calculate aquarium volume' }).click();
  await expect(status.locator('dl > div').first()).toContainText('8.59 US gal');
});

test('metric cylindrical aquarium validates the waterline', async ({ page }) => {
  await page.goto('/aquarium-volume-calculator/');
  await page.getByLabel('Tank shape').selectOption('vertical');
  await page.getByLabel('Measurement unit').selectOption('cm');
  await expect(page.getByRole('img', { name: 'Cylindrical fish tank side view' })).toBeVisible();
  await page.getByLabel('Inside diameter (cm)').fill('40');
  await page.getByLabel('Inside height (cm)').fill('40');
  await page.getByLabel('Water depth').fill('50');
  await page.getByRole('button', { name: 'Calculate aquarium volume' }).click();
  await expect(page.getByRole('alert')).toContainText('cannot exceed');
  await page.getByLabel('Water depth').fill('30');
  await page.getByRole('button', { name: 'Calculate aquarium volume' }).click();
  await expect(page.getByRole('status')).toContainText('37.7 L');
  await expect(page.getByRole('img', { name: 'Cylindrical fish tank side view' })).toHaveAccessibleDescription(/75 percent|75%/);
});
