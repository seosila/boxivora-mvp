import { expect, test } from '@playwright/test';

test('contact preview hides the recipient and disables delivery when no endpoint is configured', async ({ page }) => {
  test.skip(Boolean(process.env.BOXIVORA_FORMSPREE_ID), 'Unconfigured build only');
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
