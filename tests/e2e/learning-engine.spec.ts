// End-to-end: the learning engine — rating a step, the slower retry, the placement check, the
// skill-based warm-up and the grown-ups' page.
import { expect, test, type Page } from '@playwright/test';
import { startAs, tap, watchErrors } from './helpers';

/** The first player's saved skill records. */
const skills = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('guitarknight.save')!).profiles[0].progress?.skills ?? {});

test('rating a step records the skill; "had to stop" offers a slower retry', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await page.locator('.lesson', { hasText: 'Chord check' }).getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('.skill')).toContainText('Em ↔ G change');
  await expect(page.locator('.skill')).toContainText('30 clean changes a minute');
  await page.locator('.rate .r1').click();
  await expect(page.locator('.retry')).toContainText('Try again a little slower, at 45 BPM');
  await tap(page, /Try again/);
  await expect(page.locator('.slow')).toContainText('45 BPM');
  await expect(page.locator('.tempo b')).toHaveText('45');
  await page.locator('.rate .r3').click(); // clean this time: on to the next step
  await expect(page.locator('.skill')).toContainText('C ↔ G change');
  const saved = await skills(page);
  expect(saved['change:Em|G'].runs.map((r: { r: number }) => r.r)).toEqual([1, 3]);
  expect(saved['change:Em|G'].tempo).toBe(11.25);
  expect(errors).toEqual([]);
});

test('a new player can take the placement check, and lessons they know are marked 📍', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await expect(page.locator('.welcome')).toContainText('Have you played guitar before?');
  await tap(page, /I can play a bit/);
  for (const c of ['Em', 'G', 'C', 'D'])
    await page.locator('.tile', { has: page.getByText(c, { exact: true }) }).click();
  await tap(page, 'Next →');
  for (const s of ['All downs', 'Folk', 'Down-up']) await page.locator('.chip', { hasText: s }).first().click();
  await tap(page, 'Next →');
  await page.locator('.chip', { hasText: 'Not yet' }).click();
  await expect(page.getByRole('heading', { name: /Quick check/ })).toBeVisible();
  await page.locator('.rate .r3').click();
  await expect(page.locator('.result')).toContainText('You start at Notes on the top strings');
  await tap(page, /Start my quest/);
  await expect(page.locator('.welcome')).toHaveCount(0);
  await expect(page.locator('.lesson', { hasText: 'Chord check' }).locator('.mark')).toHaveText('📍');
  await expect(page.locator('.go').first()).toContainText('Notes on the top strings'); // up next
  await expect(page.locator('.warm')).toContainText('Warm-up review'); // placed skills get checked
  expect(errors).toEqual([]);
});

test('"I\'m new" starts at the beginning and hides the welcome', async ({ page }) => {
  await startAs(page);
  await tap(page, /I'm new/);
  await expect(page.locator('.welcome')).toHaveCount(0);
  await expect(page.locator('.go').first()).toContainText('Tune & time');
});

test('the grown-ups page shows practice and skills for each player', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /I'm new/);
  await page.locator('.lesson', { hasText: 'Chord check' }).getByRole('button', { name: 'Start' }).click();
  await page.locator('.rate .r3').click();
  await page.locator('.rate .r1').click(); // C ↔ G had to stop
  await tap(page, /Quest/);
  await tap(page, /Switch player/);
  await tap(page, /For grown-ups/);
  await expect(page.locator('.kpi').first()).toContainText('minutes this week');
  await expect(page.locator('.help').first()).toContainText('C ↔ G change');
  await expect(page.locator('.help').first()).toContainText('Had to stop last time');
  await expect(page.locator('.chip', { hasText: 'Em ↔ G change' })).toBeVisible();
  await tap(page, /Player 2/);
  await expect(page.getByText('No skills practised yet')).toBeVisible();
  await tap(page, /Players/);
  await expect(page.getByRole('heading', { name: "Who's playing?" })).toBeVisible();
  expect(errors).toEqual([]);
});
