import { expect, test } from './support/fixtures';

test.describe('creating an adventure', () => {
  test('a new adventure is selected on the encounter list straight after creating it', async ({
    page,
    api,
  }) => {
    const stamp = Date.now().toString(16);
    const campaignId = await api.createCampaign(`E2E Adventures ${stamp}`);
    await api.createAdventure(campaignId, `Existing ${stamp}`);
    const adventureName = `Fresh ${stamp}`;

    await page.goto(`/campaigns/${campaignId}/`);
    await page.getByPlaceholder('Enter adventure name...').fill(adventureName);
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page).toHaveURL(/\/encounters\/?\?.*adventureId=/);
    await expect(
      page
        .locator('select')
        .filter({ hasText: 'All Adventures' })
        .locator('option:checked'),
    ).toHaveText(adventureName);
  });
});
