import { expect, test } from '@playwright/test';

test('calculates liquid and remaining capacity for a horizontal cylinder', async ({ page }) => {
  await page.goto('/tank-volume-calculator/');
  await page.getByLabel('Inside diameter (ft)').fill('4');
  await page.getByLabel('Inside length (ft)').fill('8');
  await page.getByLabel('Liquid depth').fill('5');
  await page.getByRole('button', { name: 'Calculate tank volume' }).click();
  await expect(page.getByRole('alert')).toContainText('cannot exceed the inside diameter');
  await page.getByLabel('Liquid depth').fill('2');
  await page.getByRole('button', { name: 'Calculate tank volume' }).click();
  await expect(page.getByRole('status')).toContainText('376.01 US gal');
  await expect(page.getByRole('status')).toContainText('752.02 US gal');
  await expect(page.getByRole('status')).toContainText('50%');
  await expect(page.getByRole('img', { name: 'Horizontal cylinder fill diagram' })).toHaveAccessibleDescription(/50 percent/);
});

test('rectangular metric tank treats blank depth as full and zero as empty', async ({ page }) => {
  await page.goto('/tank-volume-calculator/');
  await page.getByLabel('Tank shape').selectOption('rectangle');
  await page.getByLabel('Measurement unit').selectOption('m');
  await page.getByLabel('Inside length (m)').fill('2');
  await page.getByLabel('Inside width (m)').fill('1');
  await page.getByLabel('Inside height (m)').fill('1');
  await page.getByRole('button', { name: 'Calculate tank volume' }).click();
  await expect(page.getByRole('status')).toContainText('2,000 L');
  await expect(page.getByRole('status')).toContainText('100%');
  await page.getByLabel('Liquid depth').fill('0');
  await page.getByRole('button', { name: 'Calculate tank volume' }).click();
  await expect(page.getByRole('img', { name: 'Rectangular tank fill diagram' })).toHaveAccessibleDescription(/0 percent/);
  await expect(page.getByRole('status').locator('dl > div').first()).toContainText('0 US gal');
});
