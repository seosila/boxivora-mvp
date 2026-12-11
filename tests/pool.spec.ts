import { expect, test } from '@playwright/test';

test('estimates US gallons with shallow and deep water depths', async ({ page }) => {
  await page.goto('/pool-volume-calculator/');
  await page.getByLabel('Pool floor').selectOption('sloped');
  await page.getByLabel('Length (ft)').fill('24');
  await page.getByLabel('Width (ft)').fill('12');
  await page.getByLabel('Shallow-end depth (ft)').fill('5');
  await page.getByLabel('Deep-end depth (ft)').fill('3');
  await page.getByRole('button', { name: 'Calculate pool volume' }).click();
  await expect(page.getByRole('alert')).toContainText('at least as large');
  await page.getByLabel('Shallow-end depth (ft)').fill('3');
  await page.getByLabel('Deep-end depth (ft)').fill('5');
  await page.getByRole('button', { name: 'Calculate pool volume' }).click();
  await expect(page.getByRole('status')).toContainText('8,617.56 US gal');
  await expect(page.getByRole('status')).toContainText('1,152 ft³');
});

test('round and oval pool controls show the right measurements', async ({ page }) => {
  await page.goto('/pool-volume-calculator/');
  await page.getByLabel('Pool shape').selectOption('round');
  await page.getByLabel('Measurement unit').selectOption('m');
  await expect(page.getByLabel('Width (m)')).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'Round pool, top view' })).toBeVisible();
  await page.getByLabel('Diameter (m)').fill('4');
  await page.getByLabel('Water depth (m)').fill('1');
  await page.getByRole('button', { name: 'Calculate pool volume' }).click();
  await expect(page.getByRole('status')).toContainText('12,566.37 L');
  await page.getByLabel('Pool shape').selectOption('oval');
  await expect(page.getByLabel('Width (m)')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Enter your pool measurements');
});
