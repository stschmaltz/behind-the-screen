import { Browser, Page } from '@playwright/test';
import { setActiveCampaignMutation } from '../data/graphql/snippets/user-preferences';
import { Api } from './support/api';
import { BASE_URL } from './support/env';
import { EncounterPage, expect, test } from './support/fixtures';
import {
  createSessionCookie,
  NEWCOMER_USER,
  SESSION_COOKIE_NAME,
} from './support/session';

const openAsNewcomer = async (browser: Browser) => {
  const context = await browser.newContext({
    storageState: {
      cookies: [
        {
          name: SESSION_COOKIE_NAME,
          value: await createSessionCookie(NEWCOMER_USER),
          domain: new URL(BASE_URL).hostname,
          path: '/',
          expires: -1,
          httpOnly: true,
          secure: false,
          sameSite: 'Lax',
        },
      ],
      origins: [],
    },
  });

  return { context, page: await context.newPage() };
};

const fillEncounter = async (page: Page, name: string) => {
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Add Enemy' }).click();
  await page.locator('#enemy-name-0').fill('Goblin');
};

const saveButton = (page: Page) =>
  page.getByRole('button', { name: 'Save', exact: true });

test.describe('first encounter', () => {
  let newcomer: Api;

  test.beforeEach(async () => {
    newcomer = await Api.as(NEWCOMER_USER);
    await newcomer.signIn();
    await newcomer.purge();
  });

  test.afterEach(async () => {
    await newcomer.purge();
    await newcomer.dispose();
  });

  test('data requests wait until a first sign-in has finished', async ({
    browser,
  }) => {
    const { context, page } = await openAsNewcomer(browser);
    const events: string[] = [];
    await page.route('**/api/graphql', async (route) => {
      const body = route.request().postData() ?? '';
      if (!body.includes('userSignIn')) {
        events.push('data request');

        return route.continue();
      }
      const response = await route.fetch();
      await page.waitForTimeout(1000);
      events.push('sign-in finished');

      return route.fulfill({ response });
    });

    await page.goto('/encounters/');
    await expect.poll(() => events).toContain('data request');

    expect(events[0]).toBe('sign-in finished');
    await context.close();
  });

  test('a DM with no campaigns can save an encounter straight away', async ({
    browser,
  }) => {
    const { context, page } = await openAsNewcomer(browser);

    await page.goto('/encounters/new/');
    await expect(
      page.getByText(/will be saved to .My Campaign./),
    ).toBeVisible();

    await fillEncounter(page, 'Goblin Ambush');
    await saveButton(page).click();

    await expect(
      page.getByRole('heading', { name: /Ready Encounters/ }),
    ).toBeVisible();
    await expect(page.getByText('Goblin Ambush')).toBeVisible();

    const owned = await newcomer.owned();
    expect(owned.getCampaigns.map((c) => c.name)).toEqual(['My Campaign']);
    expect(owned.getAdventures).toEqual([
      expect.objectContaining({
        name: 'My Adventure',
        campaignId: owned.getCampaigns[0]._id,
      }),
    ]);
    expect(owned.allEncounters).toEqual([
      {
        name: 'Goblin Ambush',
        campaignId: owned.getCampaigns[0]._id,
        adventureId: owned.getAdventures[0]._id,
      },
    ]);

    await page.getByText('Goblin Ambush', { exact: true }).click();
    await expect(page.getByLabel('Maximum HP for Goblin')).toHaveValue('7');
    await page
      .getByRole('button', { name: 'Roll missing & start combat' })
      .click();
    const view = new EncounterPage(page);
    await expect(view.currentTurnRow()).toContainText('Goblin');
    await view.andSave(() => view.nextButton().click());
    await expect(page.getByText('Round 2', { exact: true })).toBeVisible();
    await context.close();
  });

  test('saving still works when the campaign list cannot be reloaded', async ({
    browser,
  }) => {
    const { context, page } = await openAsNewcomer(browser);

    await page.goto('/encounters/new/');
    await expect(
      page.getByText(/will be saved to .My Campaign./),
    ).toBeVisible();
    await page.route('**/api/graphql', (route) =>
      route.request().postData()?.includes('AllCampaigns')
        ? route.fulfill({ status: 500, body: 'unavailable' })
        : route.continue(),
    );

    await fillEncounter(page, 'Flaky Network');
    await saveButton(page).click();

    await expect
      .poll(async () => (await newcomer.owned()).allEncounters.length)
      .toBe(1);
    await context.close();
  });

  test('an adventure made on the page counts, so no default one is added', async ({
    browser,
  }) => {
    const previousId = await newcomer.createCampaign('Previous Campaign');
    await newcomer.gql(setActiveCampaignMutation, {
      input: { campaignId: previousId },
    });
    const campaignId = await newcomer.createCampaign('Solo Campaign');
    const { context, page } = await openAsNewcomer(browser);
    const requestedCampaigns = new Set<string>();
    page.on('request', (request) => {
      if (request.postData()?.includes('query AdventuresByCampaign')) {
        requestedCampaigns.add(request.postDataJSON().variables.campaignId);
      }
    });

    await page.goto(`/encounters/new/?campaignId=${campaignId}`);
    await page.getByPlaceholder('Enter adventure name').fill('Chapter One');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    const adventureSelect = page
      .locator('select')
      .filter({ has: page.locator('option[value="all"]') });
    await expect(adventureSelect).toHaveValue(/^[0-9a-f]{24}$/);
    expect([...requestedCampaigns]).toEqual([campaignId]);
    await adventureSelect.selectOption('all');

    await fillEncounter(page, 'Unfiled');
    await saveButton(page).click();

    await expect(page.getByText('Please select an adventure')).toBeVisible();
    const owned = await newcomer.owned();
    expect(owned.getAdventures.map((a) => a.name)).toEqual(['Chapter One']);
    expect(owned.allEncounters).toEqual([]);
    await context.close();
  });
});
