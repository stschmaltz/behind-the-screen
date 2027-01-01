import { expect, test } from './support/fixtures';

test.use({
  storageState: { cookies: [], origins: [] },
  viewport: { width: 375, height: 667 },
});

test.describe('demo on a phone', () => {
  test('shows the turn controls on the first screen, clear of the bottom nav', async ({
    page,
  }) => {
    await page.goto('/demo');

    const next = page.getByRole('button', { name: 'Next Turn', exact: true });
    const bottomNav = page
      .getByRole('navigation', { name: 'Primary' })
      .filter({ has: page.getByRole('link', { name: 'Home' }) });
    await expect(next).toBeVisible();
    await expect(bottomNav).toBeVisible();

    const nextBox = await next.boundingBox();
    const navBox = await bottomNav.boundingBox();
    if (!nextBox || !navBox) throw new Error('Turn controls did not render');

    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(nextBox.y + nextBox.height).toBeLessThanOrEqual(navBox.y);
  });
});
