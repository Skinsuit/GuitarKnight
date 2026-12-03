// End-to-end: Practice rooms: challenges build a song character, which then shows in the trophy room.
import { expect, test } from '@playwright/test';
import { challenge, howWasIt, startAs, tap, watchErrors } from './helpers';

test('finishing practice-room challenges builds the song character and fills the trophy room', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /Songs/);
  await page.locator('.song', { hasText: 'Angels We Have Heard' }).click();
  await expect(page.locator('.levels button')).toHaveCount(5);
  await tap(page, /Practice room/);
  await expect(page.locator('.card')).toHaveCount(13);

  // the quiz: answer every question, then finish the challenge
  await challenge(page, 'Song quiz').click();
  for (let q = 0; q < 6 && (await page.locator('.options button').count()); q++) {
    await page.locator('.options button').first().click();
    await page.locator('.quiz .go').click();
  }
  await expect(page.locator('.quiz .big')).toContainText('/ 6');
  await tap(page, /Done ✓/);
  await howWasIt(page); // asked the first time a challenge is finished
  await expect(page.locator('.reward')).toContainText('+1 part for your Angel');
  await tap(page, /Back to the practice room/);

  // jump in, with the band playing for a moment
  await challenge(page, 'Jump in!').click();
  await tap(page, /▶ Play/);
  await page.waitForTimeout(1200);
  await tap(page, 'Stop');
  while (await page.locator('.nail').count()) await page.locator('.nail').click();
  await howWasIt(page, 'Too hard', true);
  await tap(page, /Back to the practice room/);
  await expect(page.locator('.char p').first()).toContainText('2/12 parts');

  await tap(page, /← Song/);
  await tap(page, /← Songs/);
  await tap(page, /Trophies/);
  // not a statue yet (that takes a third of the challenges): the Angel waits in the workshop
  await expect(page.locator('section')).toContainText('Angel · Angels We Have Heard');
  expect(errors).toEqual([]);
});

test('a performance ends with applause', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /Songs/);
  await page.locator('.song', { hasText: 'Hot Cross Buns' }).click();
  await tap(page, /Practice room/);
  await challenge(page, 'Performance').click();
  await page.locator('.stepper button').nth(1).click();
  await tap(page, /▶ Play/);
  await expect(page.locator('.bow')).toBeVisible({ timeout: 60_000 });
  expect(errors).toEqual([]);
});
