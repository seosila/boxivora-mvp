import { expect, test } from '@playwright/test';

test('cylinder supports diameter and mixed measurements', async ({ page }) => {
  await page.goto('/cylinder-volume-calculator/');
  await page.getByLabel('Circular measurement').selectOption('diameter');
  await expect(page.getByRole('img', { name: 'Cylinder', exact: true })).toHaveAccessibleDescription(/diameter line/);
  await page.getByLabel('Diameter unit').selectOption('in');
  await page.getByLabel('Diameter', { exact: true }).fill('12');
  await page.getByLabel('Height', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Calculate volume' }).click();
  await expect(page.getByRole('status')).toContainText('1.5708 ft³');
});

test('sphere switches between radius and diameter and rejects zero', async ({ page }) => {
  await page.goto('/sphere-volume-calculator/');
  await page.getByLabel('Radius', { exact: true }).fill('0');
  await page.getByRole('button', { name: 'Calculate volume' }).click();
  await expect(page.getByRole('alert')).toContainText('greater than zero');
  await page.getByLabel('Circular measurement').selectOption('diameter');
  await page.getByLabel('Diameter', { exact: true }).fill('6');
  await page.getByRole('button', { name: 'Calculate volume' }).click();
  await expect(page.getByRole('status')).toContainText('113.0973 in³');
});

test('cone applies the one-third factor to base area times height', async ({ page }) => {
  await page.goto('/cone-volume-calculator/');
  await page.getByLabel('Radius', { exact: true }).fill('5');
  await page.getByLabel('Height', { exact: true }).fill('12');
  await page.getByRole('button', { name: 'Calculate volume' }).click();
  await expect(page.getByRole('status')).toContainText('314.1593 cm³');
});

test('rectangular prism accepts mixed lengths and changes the cubic result unit', async ({ page }) => {
  await page.goto('/rectangular-prism-volume-calculator/');
  await page.getByLabel('Length unit').selectOption('in');
  await page.getByLabel('Height unit').selectOption('in');
  await page.getByLabel('Length', { exact: true }).fill('24');
  await page.getByLabel('Width', { exact: true }).fill('1');
  await page.getByLabel('Height', { exact: true }).fill('18');
  await page.getByLabel('Result unit').selectOption('in');
  await page.getByRole('button', { name: 'Calculate volume' }).click();
  await expect(page.getByRole('status')).toContainText('5,184 in³');
});

test('homepage links to the four geometry calculators together', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Volume & Capacity', exact: true }).click();
  await expect(page).toHaveURL(/#volume$/);
  for (const shape of ['Cylinder', 'Sphere', 'Cone', 'Rectangular Prism']) {
    await expect(page.getByRole('link', { name: shape + ' Volume Calculator', exact: true })).toBeVisible();
  }
});
