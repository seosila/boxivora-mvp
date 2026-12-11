import { expect, test } from '@playwright/test';

const checks = [
  { slug: 'cbm', fields: { 'Outside carton length': '60', 'Outside carton width': '40', 'Outside carton height': '50', 'Number of cartons': '10' }, results: ['1.2 m³', '0.12 m³'] },
  { slug: 'dimensional-weight', fields: { 'Outside package length': '20', 'Outside package width': '15', 'Outside package height': '10', 'Actual package weight': '12' }, results: ['21.582734 lb', '22 lb'] },
  { slug: 'box-volume', fields: { 'Box length': '24', 'Box width': '12', 'Box height': '18' }, results: ['3 ft³', '5,184 in³'] },
  { slug: 'pallet', fields: { 'Empty pallet height': '5', 'Maximum loaded height': '55', 'Outside carton length': '12', 'Outside carton width': '10', 'Outside carton height': '10', 'Weight per carton': '10', 'Pallet payload limit': '730', 'Cartons in order': '150' }, results: ['73', '16', '730 lb', 'Pallets for this order'] },
  { slug: 'box-size', fields: { 'Product length': '10', 'Product width': '6', 'Product height': '4', 'Padding per side': '1', 'Wall thickness': '0.125' }, results: ['12 × 8 × 6 in', '12.25 × 8.25 × 6.25 in'] },
  { slug: 'box-packing', fields: { 'Inside box length': '12', 'Inside box width': '10', 'Inside box height': '8', 'Product length': '4', 'Product width': '3', 'Product height': '2', 'Weight per item': '0.5', 'Box payload limit': '15' }, results: ['30', '36', '3 × 3 × 4'] },
];

for (const check of checks) {
  test(check.slug + ' calculates its worked inputs', async ({ page }) => {
    await page.goto('/' + check.slug + '-calculator/');
    for (const [label, value] of Object.entries(check.fields)) await page.getByLabel(label).fill(value);
    await page.getByRole('button', { name: 'Calculate', exact: true }).click();
    for (const value of check.results) await expect(page.getByRole('status')).toContainText(value);
  });
}

test('dimensional weight changes units, resets the divisor and handles rounding', async ({ page }) => {
  await page.goto('/dimensional-weight-calculator/');
  await page.getByLabel('Measurement system').selectOption('cm');
  await expect(page.getByLabel('DIM divisor')).toHaveValue('5000');
  await page.getByLabel('Outside package length').fill('40.1');
  await page.getByLabel('Outside package width').fill('30');
  await page.getByLabel('Outside package height').fill('25');
  await page.getByLabel('Dimension rounding').selectOption('up');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('6.15 kg');
  await expect(page.getByRole('status')).toContainText('7 kg');
});

test('homepage links to the packaging and shipping calculators together', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Shipping & Packaging', exact: true }).click();
  await expect(page).toHaveURL(/#shipping$/);
  for (const title of ['CBM', 'Dimensional Weight', 'Box Volume', 'Pallet', 'Box Size', 'Box Packing']) {
    await expect(page.getByRole('link', { name: title + ' Calculator', exact: true })).toBeVisible();
  }
});
