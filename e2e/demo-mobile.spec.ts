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

    const next = page.getByRole('button', { name: 'Next', exact: true });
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

  test('keeps the add buttons inside the screen width', async ({ page }) => {
    await page.goto('/demo');

    const addEnemy = page.getByRole('button', { name: 'Add Enemy/NPC' });
    await expect(addEnemy).toBeVisible();

    const box = await addEnemy.boundingBox();
    const controls = await addEnemy
      .locator('xpath=ancestor::div[contains(@class, "border-base-300")][1]')
      .boundingBox();
    if (!box || !controls) throw new Error('Add buttons did not render');

    expect(box.x + box.width).toBeLessThanOrEqual(controls.x + controls.width);
  });
});
