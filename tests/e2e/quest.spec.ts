// End-to-end: The quest: meeting the knight, lessons that earn his gear, the recital countdown, and the
// recital unit and its tempo ladders.
import { expect, test, type Page } from '@playwright/test';
import { howWasIt, listView, startAs, tap, watchErrors } from './helpers';

/** Plays the open lesson to its end: watches, then rates each part clean (or `alone` for "On your own"). */
async function playThrough(page: Page, alone: 2 | 3 = 3) {
  while (!(await page.locator('.feel').count())) {
    if (await page.locator('.rate').count()) {
      const part = (await page.locator('.pattern .part.on').textContent()) ?? '';
      await page.locator(`.rate .r${part.includes('On your own') ? alone : 3}`).click();
    } else await page.locator('.foot .nail').click();
  }
}

test('the recital unit has its lessons, and a clean run climbs the tempo ladder', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await listView(page);
  await page.getByText('Christmas Recital: Heralds & Angels').click();
  await expect(page.locator('.unit.open .lesson')).toHaveCount(9);
  await page.locator('.lesson', { hasText: 'The real Gloria' }).getByRole('button', { name: 'Start' }).click();
  await page.locator('.stepper button').nth(2).click();
  await expect(page.locator('.ladder b.on')).toHaveText('50');
  await page.locator('.rate .r3').click(); // a clean run climbs a rung
  await expect(page.locator('.ladder b.on')).toHaveText('60');
  expect(errors).toEqual([]);
});

test('a new player meets their knight: names him and picks his colours', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByText('Player 1').first().click();
  await expect(page.locator('.setup h2')).toContainText('Meet your knight');
  await expect(page.locator('.nextbox')).toHaveCount(0); // the quest waits until he is ready
  await page.locator('.setup input').fill('Leo');
  await expect(page.locator('.setup .preview')).toContainText('Sir Leo');
  await page.getByRole('button', { name: 'His colours #c0392b' }).click();
  await tap(page, /Start the quest/);
  await expect(page.locator('.herocard h2')).toContainText('Sir Leo');
  await expect(page.locator('.herocard .rank')).toContainText('Peasant');
  await expect(page.locator('.herocard .count')).toContainText('0 of 25 gear');
  await expect(page.locator('.herocard .coming li')).toHaveCount(3);
  await expect(page.locator('.herocard .coming li').first()).toContainText('Wool cloak');
  // he can be changed later, and the armoury shows all 25 items
  await page.locator('.herocard .link', { hasText: 'change' }).click();
  await page.locator('.setup input').fill('Leonard');
  await tap(page, 'Done');
  await expect(page.locator('.herocard h2')).toContainText('Sir Leonard');
  await tap(page, /All his gear/);
  await expect(page.locator('.armoury .item')).toHaveCount(25);
  await expect(page.locator('.armoury .item.mine')).toHaveCount(0);
  const hero = await page.evaluate(() => JSON.parse(localStorage.getItem('guitarknight.save')!).profiles[0].hero);
  expect(hero).toMatchObject({ name: 'Leonard', livery: '#c0392b' });
  expect(errors).toEqual([]);
});

test('a lesson earns its gear when "On your own" is clean at its tempo', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /I'm new/);
  await listView(page);
  // a few slips on its own: the lesson is done, but the wool cloak waits
  await page.locator('.lesson', { hasText: 'C to G' }).getByRole('button', { name: 'Start' }).click();
  await playThrough(page, 2);
  await howWasIt(page);
  await expect(page.locator('.reward .almost')).toContainText('Wool cloak');
  await tap(page, /Back to the quest/);
  await expect(page.locator('.herocard .count')).toContainText('0 of 25 gear');
  // clean the second time: the cloak is his
  await page.locator('.lesson', { hasText: 'C to G' }).getByRole('button', { name: 'Again' }).click();
  await playThrough(page);
  await howWasIt(page);
  await expect(page.locator('.reward')).toContainText('New gear!');
  await expect(page.locator('.reward .got')).toContainText('Wool cloak');
  await tap(page, /Back to the quest/);
  await expect(page.locator('.herocard .count')).toContainText('1 of 25 gear');
  await expect(page.locator('.herocard .coming')).not.toContainText('Wool cloak');
  expect(errors).toEqual([]);
});

test("the countdown to the Christmas Recital shows on the Quest screen and on the recital's map", async ({ page }) => {
  const errors = watchErrors(page);
  await page.clock.setFixedTime(new Date(2026, 11, 5, 18));
  await startAs(page);
  await expect(page.locator('.nextbox .countdown')).toHaveText(
    '🎄 56 days to the Christmas Recital (Saturday 30 January)'
  );
  await page.locator('.views button', { hasText: 'Map' }).click();
  await expect(page.locator('.region[data-world="bonus"] .note')).toContainText('56 days to the Christmas Recital');
  await expect(page.locator('.region[data-world="meadowvale"] .note')).toHaveCount(0);
  expect(errors).toEqual([]);
});
