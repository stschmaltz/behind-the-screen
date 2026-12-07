import type { Page } from '@playwright/test';
import { expect, test } from './support/fixtures';

const adventuresQuery = `
  query getAdventuresByCampaign($campaignId: ID!) {
    getAdventuresByCampaign(campaignId: $campaignId) {
      _id
      name
    }
  }
`;

const fillEncounter = async (page: Page, name: string) => {
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Add Enemy', exact: true }).click();
  await page.locator('#enemy-name-0').fill('Goblin');
  await page.locator('#enemy-hp-0').fill('7');
  await page.locator('#enemy-ac-0').fill('15');
};

const adventureSelect = (page: Page) =>
  page.locator('select').filter({ has: page.locator('option[value="all"]') });

const pushRoute = (page: Page, url: string) =>
  page.evaluate((target) => {
    const { next } = window as unknown as {
      next: { router: { push: (url: string) => Promise<boolean> } };
    };

    return next.router.push(target);
  }, url);

test.describe('creating an encounter', () => {
  test('saving creates the adventure typed into a campaign that has none', async ({
    page,
    api,
  }) => {
    const stamp = Date.now().toString(16);
    const campaignId = await api.createCampaign(`E2E Empty Campaign ${stamp}`);
    const adventureName = `Chapter ${stamp}`;
    const encounterName = `E2E typed adventure ${stamp}`;

    await page.goto(`/encounters/new/?campaignId=${campaignId}`);
    await page.getByPlaceholder('Enter adventure name').fill(adventureName);
    await fillEncounter(page, encounterName);
    await page.getByRole('button', { name: 'Save', exact: true }).click();

    await expect(page).toHaveURL(/\/encounters\/?\?.*newEncounterCreated/);
    const { getAdventuresByCampaign } = await api.gql<{
      getAdventuresByCampaign: { _id: string; name: string }[];
    }>(adventuresQuery, { campaignId });
    expect(getAdventuresByCampaign.map((a) => a.name)).toEqual([adventureName]);
  });

  test('the only active adventure is selected for you', async ({
    page,
    seed,
  }) => {
    const encounterName = `E2E preselected ${Date.now().toString(16)}`;

    await page.goto(`/encounters/new/?campaignId=${seed.campaignId}`);
    await expect(
      page.locator('select').filter({ hasText: 'Select an adventure' }),
    ).toHaveValue(seed.adventureId);
    await fillEncounter(page, encounterName);
    await page.getByRole('button', { name: 'Save', exact: true }).click();

    await expect(page).toHaveURL(/\/encounters\/?\?.*newEncounterCreated/);
    await expect(page.getByText(encounterName, { exact: true })).toBeVisible();
  });

  test('with several active adventures, saving works first time', async ({
    page,
    api,
  }) => {
    const stamp = Date.now().toString(16);
    const campaignId = await api.createCampaign(`E2E Busy Campaign ${stamp}`);
    const olderAdventureId = await api.createAdventure(
      campaignId,
      `Older ${stamp}`,
    );
    const newerAdventureId = await api.createAdventure(
      campaignId,
      `Newer ${stamp}`,
    );
    const firstName = `E2E newest adventure ${stamp}`;
    const secondName = `E2E last used adventure ${stamp}`;
    const savedTo = async (name: string) =>
      (await api.owned()).allEncounters.find(
        (encounter) => encounter.name === name,
      )?.adventureId;

    await page.goto(`/encounters/new/?campaignId=${campaignId}`);
    await expect(adventureSelect(page)).toHaveValue(newerAdventureId);
    await fillEncounter(page, firstName);
    await page.getByRole('button', { name: 'Save', exact: true }).click();

    await expect(page).toHaveURL(/\/encounters\/?\?.*newEncounterCreated/);
    expect(await savedTo(firstName)).toBe(newerAdventureId);

    await api.createEncounter({
      name: `E2E seeded in older ${stamp}`,
      status: 'inactive',
      campaignId,
      adventureId: olderAdventureId,
      characters: [
        { _id: stamp.padEnd(24, '0'), name: 'Goblin', maxHP: 7, type: 'enemy' },
      ],
    });

    await page.goto(`/encounters/new/?campaignId=${campaignId}`);
    await expect(adventureSelect(page)).toHaveValue(olderAdventureId);
    await fillEncounter(page, secondName);
    await page.getByRole('button', { name: 'Save', exact: true }).click();

    await expect(page).toHaveURL(/\/encounters\/?\?.*newEncounterCreated/);
    expect(await savedTo(secondName)).toBe(olderAdventureId);
  });

  test('New Encounter keeps the adventure picked on the encounter list', async ({
    page,
    api,
  }) => {
    const stamp = Date.now().toString(16);
    const campaignId = await api.createCampaign(`E2E List Campaign ${stamp}`);
    const olderAdventureId = await api.createAdventure(
      campaignId,
      `Older ${stamp}`,
    );
    await api.createAdventure(campaignId, `Newer ${stamp}`);

    await page.goto(`/encounters/?campaignId=${campaignId}`);
    await adventureSelect(page).selectOption(olderAdventureId);
    await page.getByRole('button', { name: 'New Encounter' }).click();

    await expect(page).toHaveURL(/\/encounters\/new\/?\?/);
    await expect(adventureSelect(page)).toHaveValue(olderAdventureId);
  });

  test('changing campaign in the address drops the previous campaign’s adventure', async ({
    page,
    api,
    seed,
  }) => {
    const stamp = Date.now().toString(16);
    const otherCampaignId = await api.createCampaign(`E2E Other ${stamp}`);
    const otherAdventureId = await api.createAdventure(
      otherCampaignId,
      `Other ${stamp}`,
    );
    const encounterName = `E2E switched campaign ${stamp}`;

    await page.goto(`/encounters/new/?campaignId=${otherCampaignId}`);
    await expect(adventureSelect(page)).toHaveValue(otherAdventureId);

    await pushRoute(page, `/encounters/new/?campaignId=${seed.campaignId}`);
    await expect(adventureSelect(page)).toHaveValue(seed.adventureId);

    await fillEncounter(page, encounterName);
    await page.getByRole('button', { name: 'Save', exact: true }).click();

    await expect(page).toHaveURL(/\/encounters\/?\?.*newEncounterCreated/);
    const saved = (await api.owned()).allEncounters.find(
      (encounter) => encounter.name === encounterName,
    );
    expect(saved?.adventureId).toBe(seed.adventureId);
  });

  test('New Encounter for another campaign ignores the active campaign’s cached adventure', async ({
    page,
    api,
    seed,
  }) => {
    const stamp = Date.now().toString(16);
    const activeCampaignId = await api.createCampaign(`E2E Active ${stamp}`);
    const activeAdventureId = await api.createAdventure(
      activeCampaignId,
      `Active ${stamp}`,
    );
    const encounterName = `E2E makes campaign active ${stamp}`;

    await page.goto(`/encounters/new/?campaignId=${activeCampaignId}`);
    await expect(adventureSelect(page)).toHaveValue(activeAdventureId);
    await fillEncounter(page, encounterName);
    await page.getByRole('button', { name: 'Save', exact: true }).click();

    await expect(page).toHaveURL(/\/encounters\/?\?.*newEncounterCreated/);
    await expect(page.getByText(encounterName, { exact: true })).toBeVisible();
    await expect(
      adventureSelect(page).locator(`option[value="${activeAdventureId}"]`),
    ).toBeAttached();
    await expect(page).not.toHaveURL(/newEncounterCreated/);

    await pushRoute(page, `/encounters/new/?campaignId=${seed.campaignId}`);
    await expect(page).toHaveURL(/\/encounters\/new\//);
    await expect(adventureSelect(page)).toHaveValue(seed.adventureId);
  });
});
