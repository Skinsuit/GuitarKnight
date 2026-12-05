// End-to-end: Players: adding, editing and removing them, and loading saves from older versions of the app.
import { expect, test } from '@playwright/test';
import { meetKnight, tap, watchErrors } from './helpers';

test('players can be added, renamed and removed', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await tap(page, /Add a player/);
  await page.locator('input[aria-label=Name]').fill('Theo');
  await page.locator('.av', { hasText: '🐉' }).click();
  await tap(page, 'Done');
  await tap(page, /Add a player/);
  await tap(page, /Remove/);
  await tap(page, /Really remove/);
  await expect(page.locator('.card .name')).toHaveText(['Player 1', 'Player 2', 'Theo', 'Add a player']);
  await page.getByText('Theo').first().click();
  await expect(page.locator('.who')).toHaveText('🐉 Theo');
  expect(errors).toEqual([]);
});

test('an old save from before the restructure still loads, with all progress', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    const lessons: Record<string, string> = {};
    for (let u = 1; u <= 5; u++) for (let l = 1; l <= 4; l++) lessons[`u${u}l${l}`] = 'done';
    const progress = { lessons, tests: { u1: true }, build: { kind: 'robot', parts: 8 }, bank: 0, gallery: ['rocket'] };
    localStorage.setItem(
      'strumlab.profiles',
      JSON.stringify([{ id: 1, name: 'Ada', color: '#e4572e', minutes: 3, progress }])
    );
  });
  await page.goto('/');
  await page.getByText('Ada').first().click();
  await meetKnight(page);
  // the course has been rewritten since: lessons whose skills Ada has are carried over as 📍
  await expect(page.locator('.nextbox .count')).toContainText(/[1-9]\d* of \d+ lessons done/);
  await expect(page.locator('.nextbox .count')).toContainText('📍 already known');
  // and the knight starts with the gear of the lessons carried over
  await expect(page.locator('.herocard .count')).toContainText(/[1-9]\d* of 25 gear/);
  await page.reload();
  await page.getByText('Ada').first().click();
  await expect(page.locator('.nextbox .count')).toContainText('📍 already known');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('guitarknight.save')!).version)).toBe(2);
  expect(errors).toEqual([]);
});
