// End-to-end: the learning engine — the lesson pattern and ratings, the slower retry, checkpoints,
// the placement check, today's plan, the song list's sorting and filters, and the grown-ups' page.
import { expect, test, type Page } from '@playwright/test';
import { howWasIt, listView, mapView, startAs, tap, watchErrors } from './helpers';

/** The first player's saved skill records. */
const skills = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('guitarknight.save')!).profiles[0].progress?.skills ?? {});

/** Opens a lesson from the open world in the lesson list. */
async function openLesson(page: Page, title: string) {
  await listView(page);
  await page.locator('.lesson', { hasText: title }).getByRole('button', { name: 'Start' }).click();
}

test('a lesson goes watch → with help → on your own → in a song; "had to stop" offers a slower retry', async ({
  page
}) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /I'm new/);
  await openLesson(page, 'C to G');
  await expect(page.locator('.pattern .part.on')).toContainText('Watch');
  await expect(page.locator('.rate')).toHaveCount(0); // watching isn't rated
  await page.locator('.foot .nail').click(); // "Watched it"
  await expect(page.locator('.pattern .part.on')).toContainText('With help');
  await expect(page.locator('.skill')).toContainText('C ↔ G change');
  await expect(page.locator('.skill')).toContainText('30 clean changes a minute');
  await page.locator('.rate .r1').click();
  await expect(page.locator('.retry')).toContainText('Try again a little slower, at 45 BPM');
  await tap(page, /Try again/);
  await expect(page.locator('.slow')).toContainText('45 BPM');
  await expect(page.locator('.tempo b')).toHaveText('45');
  await page.locator('.rate .r3').click(); // clean this time: on to the next part
  await expect(page.locator('.pattern .part.on')).toContainText('On your own');
  await expect(page.locator('.tip')).toContainText('Your turn'); // the app's help is off
  const saved = await skills(page);
  expect(saved['change:C|G'].runs.map((r: { r: number }) => r.r)).toEqual([1, 3]);
  expect(saved['change:C|G'].tempo).toBe(11.25);
  expect(errors).toEqual([]);
});

test('a checkpoint passes only when every part is clean; otherwise "not yet"', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /I'm new/);
  await listView(page);
  await tap(page, /Take the test/);
  await expect(page.locator('.checkpoint')).toBeVisible();
  await page.locator('.rate .r2').click(); // a few slips on the first part
  while (await page.locator('.rate .r3').count()) await page.locator('.rate .r3').click();
  await howWasIt(page, 'Too hard');
  await expect(page.locator('.reward h2')).toContainText('Not yet');
  await expect(page.locator('.missed li')).toHaveCount(1);
  await tap(page, /Try the checkpoint again/);
  while (await page.locator('.rate .r3').count()) await page.locator('.rate .r3').click();
  await howWasIt(page);
  await expect(page.locator('.reward h2')).toContainText('passed');
  // the checkpoint brings the knight his first rank, and the gear of every lesson in the world
  await expect(page.locator('.reward .promoted')).toContainText('Promoted: Stable boy');
  await expect(page.locator('.reward')).toContainText('3 new pieces of gear');
  await expect(page.locator('.reward .got')).toHaveText([/Wool cloak/, /Leather boots/, /Cigar-box guitar/]);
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
  await expect(page.locator('.result')).toContainText('You start at Count in three'); // the waltz is new
  await tap(page, /Start my quest/);
  await expect(page.locator('.welcome')).toHaveCount(0);
  await mapView(page);
  await expect(page.locator('.stone[data-lesson="mv2"]')).toContainText('📍'); // on the map
  await listView(page);
  await expect(page.locator('.lesson', { hasText: 'C to G' }).locator('.mark')).toHaveText('📍');
  await expect(page.locator('.plan .item.lesson')).toContainText('Count in three'); // up next
  await expect(page.locator('.plan .item.warmup')).toBeVisible(); // placed skills get checked
  expect(errors).toEqual([]);
});

test("today's plan starts with the first lesson, ticks it off, and offers the next as a bonus", async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /I'm new/);
  await expect(page.locator('.plan .item.lesson')).toContainText('Hello, guitar');
  await page.locator('.plan .item.lesson').click();
  while (await page.locator('.foot .nail').count()) await page.locator('.foot .nail').click();
  await howWasIt(page);
  await tap(page, /Back to the quest/);
  await expect(page.locator('.plan .item.lesson.done')).toContainText('Hello, guitar');
  await expect(page.locator('.plan .more')).toContainText('C to G'); // the next lesson, as a bonus
  expect(errors).toEqual([]);
});

test('the song list sorts by world and filters by theme', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /Songs/);
  await page.locator('.sorts button', { hasText: 'World' }).click();
  await expect(page.locator('h3.group').first()).toContainText('Meadowvale');
  await expect(page.locator('h3.group').last()).toContainText('Free play');
  await page.locator('.tags button', { hasText: 'Christmas' }).click();
  await expect(page.locator('.song', { hasText: 'Jingle Bells' })).toBeVisible();
  await expect(page.locator('.song', { hasText: 'Mary Had a Little Lamb' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the grown-ups page shows practice and skills for each player', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /I'm new/);
  await openLesson(page, 'C to G');
  await page.locator('.foot .nail').click(); // watched
  await page.locator('.rate .r1').click(); // with help: had to stop
  await page.locator('.retry .later').click(); // move on
  await page.locator('.top .ghost').first().click(); // back to the quest
  await tap(page, /Switch player/);
  await tap(page, /For grown-ups/);
  await expect(page.locator('.kpi').first()).toContainText('minutes this week');
  await expect(page.locator('.help').first()).toContainText('C ↔ G change');
  await expect(page.locator('.help').first()).toContainText('Had to stop last time');
  await page.locator('.goal button', { hasText: '20 min' }).click();
  await expect(page.locator('.goal button.sel')).toHaveText('20 min');
  // the tune-up card: the lesson left part-way, with two stops, shows as a hard spot
  await expect(page.locator('.tune')).toContainText('Meadowvale: C to G');
  await page.locator('.pace button', { hasText: 'Gentle' }).click();
  await expect(page.locator('.pace button.sel')).toContainText('Gentle');
  await expect(page.locator('.pace small')).toContainText('15% lower');
  await tap(page, /Player 2/);
  await expect(page.getByText('No skills practiced yet')).toBeVisible();
  await tap(page, /Players/);
  await expect(page.getByRole('heading', { name: "Who's playing?" })).toBeVisible();
  expect(errors).toEqual([]);
});
