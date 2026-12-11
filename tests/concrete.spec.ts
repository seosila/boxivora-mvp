import { expect, test } from '@playwright/test';

test('shows mixed-unit slab volume, allowance, and a rounded whole-bag estimate', async ({ page }) => {
  await page.goto('/concrete-volume-calculator/');
  await page.getByLabel('Length', { exact: true }).fill('10');
  await page.getByLabel('Width', { exact: true }).fill('10');
  await page.getByLabel('Thickness', { exact: true }).fill('4');
  await expect(page.getByLabel('Thickness unit')).toHaveValue('in');
  await page.getByLabel('Extra allowance').fill('10');
  await page.getByLabel('Yield per bag').fill('0');
  await page.getByRole('button', { name: 'Calculate concrete volume' }).click();
  await expect(page.getByRole('alert')).toContainText('bag yield greater than zero');
  await page.getByLabel('Yield per bag').fill('0.60');
  await page.getByRole('button', { name: 'Calculate concrete volume' }).click();
  const status = page.getByRole('status');
  await expect(status).toContainText('1.358 yd³');
  await expect(status).toContainText('1.235 yd³');
  await expect(status.getByText('62', { exact: true })).toBeVisible();
});

test('round forms use the diameter and calculate the combined volume', async ({ page }) => {
  await page.goto('/concrete-volume-calculator/');
  await page.getByLabel('Pour shape').selectOption('column');
  await expect(page.getByRole('img', { name: 'Round concrete pour' })).toBeVisible();
  await page.getByLabel('Diameter', { exact: true }).fill('12');
  await page.getByLabel('Height or depth', { exact: true }).fill('2');
  await page.getByLabel('Quantity').fill('3');
  await page.getByRole('button', { name: 'Calculate concrete volume' }).click();
  await expect(page.getByRole('status')).toContainText('4.712 ft³');
  await expect(page.getByRole('status')).not.toContainText('Whole bags to buy');
});
