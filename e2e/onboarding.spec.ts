import { EncounterPage, expect, test } from './support/fixtures';

for (const width of [375, 1280]) {
  test(
    'quick setup at ' + width,
    async ({ page, api, createEncounter }, testInfo) => {
      await page.setViewportSize({ width, height: 812 });
      const { id } = await createEncounter({ status: 'inactive' });
      const view = new EncounterPage(page);
      await view.open(id);
      const add = page
        .locator('section')
        .getByRole('button', {
          name: 'Add Players',
          exact: true,
        })
        .first();
      await expect(add).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath('setup.png') });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await add.click();
      const dialog = page.locator('#add-players-modal');
      await dialog.getByLabel('Player name').fill('Mira');
      await page.screenshot({ path: testInfo.outputPath('players.png') });
      await dialog.getByRole('button', { name: 'Add Players' }).click();
      await page.getByLabel('Initiative for Bravo Goblin').fill('0');
      await view.andSave(() =>
        page.getByRole('button', { name: 'Save', exact: true }).click(),
      );
      await page.reload();
      await expect(page.getByLabel('Initiative for Mira')).toHaveValue('');
      await view.andSave(() =>
        page
          .getByRole('button', { name: 'Roll missing & start combat' })
          .click(),
      );
      await expect(view.nextButton()).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath('active.png') });
      const saved = await api.getEncounter(id);
      expect(saved?.players).toHaveLength(1);
      expect(
        saved?.initiativeOrder.find((c) => c.name === 'Mira'),
      ).toMatchObject({ initiative: expect.any(Number), currentHP: 10 });
      expect(
        saved?.initiativeOrder.find((c) => c.name === 'Bravo Goblin')
          ?.initiative,
      ).toBe(0);
      expect(
        saved?.initiativeOrder.find((c) => c.name === 'Alpha Boss')?.initiative,
      ).toBe(20);
      await view.andSave(() => view.nextButton().click());
      await page.reload();
      await expect(view.turnBadge(2)).toBeVisible();
      await expect(page.getByText(/Use Next Turn/)).toHaveCount(0);
    },
  );
}
