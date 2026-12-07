import { EncounterPage, expect, test } from './support/fixtures';

const DEMO_STORAGE_KEY = 'dme-demo-encounter-v1';

test.describe('demo encounter', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('a signed-out visitor can run combat and pick it up after a reload', async ({
    page,
  }) => {
    const view = new EncounterPage(page);
    await page.goto('/demo/');

    await expect(
      page.getByRole('button', { name: /Ambush on the Trade Road/ }),
    ).toBeVisible();
    await expect(view.currentTurnRow()).toContainText('Bandit Captain');

    await view.nextButton().click();
    await expect(view.currentTurnRow()).toContainText('Trained Wolf');

    await view.damage('Bandit 1', 11);
    await expect(view.deadPool()).toBeVisible();
    await expect(view.row('Bandit 1')).toHaveCount(0);

    await page.reload();

    await expect(view.turnBadge(2)).toBeVisible();
    await expect(view.currentTurnRow()).toContainText('Trained Wolf');
    await expect(view.deadPool()).toBeVisible();
  });

  test('a description edit survives a reload', async ({ page }) => {
    await page.goto('/demo/');

    await page.getByRole('button', { name: 'View description' }).click();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page
      .getByPlaceholder('Enter encounter description')
      .fill('The party is ambushed at dusk.');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(
      page.getByText('The party is ambushed at dusk.'),
    ).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: 'View description' }).click();

    await expect(
      page.getByText('The party is ambushed at dusk.'),
    ).toBeVisible();
  });

  test('a party member who is not in the fight can join it', async ({
    page,
  }) => {
    const view = new EncounterPage(page);
    await page.goto('/demo/');
    await expect(view.currentTurnRow()).toContainText('Bandit Captain');

    const dialog = page.locator('#add-players-modal');
    await page.getByRole('button', { name: 'Add Players' }).first().click();
    await dialog.getByLabel('Pip (Bard)', { exact: true }).check();
    await dialog.getByLabel('Initiative for Pip (Bard)').fill('14');
    await dialog.getByRole('button', { name: 'Add Players' }).click();

    await expect(view.row('Pip (Bard)')).toBeVisible();
    await expect(view.currentTurnRow()).toContainText('Bandit Captain');
  });

  test('finishing ends the demo and it can be run again from the start', async ({
    page,
  }) => {
    const view = new EncounterPage(page);
    await page.goto('/demo/');
    await view.nextButton().click();
    await expect(view.turnBadge(2)).toBeVisible();

    await page.getByRole('button', { name: 'Finish Encounter' }).click();
    await expect(page.getByText(/ends the demo combat/)).toBeVisible();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Finish Encounter' })
      .click();

    await expect(
      page.getByRole('heading', { name: 'Encounter finished' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Run it again' }).click();

    await expect(view.turnBadge(1)).toBeVisible();
    await expect(view.currentTurnRow()).toContainText('Bandit Captain');
  });

  test('damaged saved state starts a fresh demo instead of crashing', async ({
    page,
  }) => {
    await page.addInitScript((key) => {
      if (sessionStorage.getItem('demo-seeded')) return;
      sessionStorage.setItem('demo-seeded', 'yes');
      localStorage.setItem(
        key,
        JSON.stringify({
          _id: 'demo-encounter',
          name: 'Broken',
          status: 'active',
          campaignId: 'demo-campaign',
          enemies: [],
          players: [],
          initiativeOrder: [null],
        }),
      );
    }, DEMO_STORAGE_KEY);
    const view = new EncounterPage(page);

    await page.goto('/demo/');

    await expect(view.currentTurnRow()).toContainText('Bandit Captain');
    await expect(view.turnBadge(1)).toBeVisible();
  });
});
