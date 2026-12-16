import { expect, test } from '@playwright/test';

test('contact preview hides the recipient and disables delivery when no endpoint is configured', async ({ page }) => {
  test.skip(Boolean(process.env.BOXIVORA_FORMSPREE_ID) || process.env.BOXIVORA_INDEXABLE === 'true', 'Unconfigured preview build only');
  await page.goto('/contact/');
  await expect(page.getByLabel('Your email')).toBeVisible();
  await expect(page.getByLabel('Message')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
  await expect(page.locator('form')).not.toHaveAttribute('action');
  expect(await page.content()).not.toMatch(/mailto:|gmail\.com/i);
});

for (const status of [200, 429]) {
  test('contact form handles delivery response ' + status, async ({ page }) => {
    test.skip(process.env.BOXIVORA_FORMSPREE_ID !== 'boxivoratest', 'Build with the dummy form ID first');
    let posts = 0;
    await page.route('https://formspree.io/f/boxivoratest', async route => {
      const request = route.request();
      expect(request.method()).toBe('POST');
      expect(request.headers().accept).toBe('application/json');
      expect(request.postData()).toContain('visitor@example.com');
      expect(request.postData()).toContain('Question about a calculation');
      expect(request.postData()).not.toMatch(/gmail\.com/i);
      posts++;
      await route.fulfill({
        status, json: { ok: status === 200 }, headers: { 'Access-Control-Allow-Origin': '*' },
      });
    });
    await page.goto('/contact/');
    expect(await page.content()).not.toMatch(/mailto:|gmail\.com/i);
    await page.getByLabel('Your email').fill('visitor@example.com');
    await page.getByLabel('Message').fill('Question about a calculation');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('status')).toContainText(status === 200 ? 'Your message was submitted' : 'submission limit');
    await expect(page.getByLabel('Message')).toHaveValue(status === 200 ? '' : 'Question about a calculation');
    expect(posts).toBe(1);
  });
}

test('production contact form is enabled in all three languages', async ({ page }) => {
  test.skip(process.env.BOXIVORA_INDEXABLE !== 'true' || Boolean(process.env.BOXIVORA_FORMSPREE_ID), 'Production default build only');
  for (const path of ['/contact/', '/de/kontakt/', '/ro/contact/']) {
    await page.goto(path);
    await expect(page.locator('form[data-contact-form]')).toHaveAttribute('action', 'https://formspree.io/f/mgayayny');
    await expect(page.locator('form[data-contact-form] button[type=submit]')).toBeEnabled();
    await expect(page.locator('#contact-preview')).toHaveCount(0);
    expect(await page.content()).not.toMatch(/mailto:|gmail\.com/i);
  }
});
