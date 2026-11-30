// End-to-end: Screen fitting: every main screen fits the window at tablet and phone size.
import { expect, test } from '@playwright/test';
import { startAs, tap, watchErrors } from './helpers';

// Every main screen fits the window: nothing runs off the side (checked at tablet and phone size).
test('main screens fit the screen without sideways scrolling', async ({ page }) => {
  const errors = watchErrors(page);
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await startAs(page);
  expect(await overflow()).toBeLessThanOrEqual(0);
  for (const tab of [/Tuner/, /Rhythm/, /Echo/, /Trophies/, /Songs/]) {
    await tap(page, tab);
    expect(await overflow(), String(tab)).toBeLessThanOrEqual(0);
  }
  await page.locator('.song', { hasText: 'Greensleeves' }).click();
  for (const mode of [/Chords/, /Play the melody/, /Duet/]) {
    await tap(page, mode);
    expect(await overflow(), String(mode)).toBeLessThanOrEqual(0);
  }
  await tap(page, /Practice room/);
  expect(await overflow()).toBeLessThanOrEqual(0);
  await tap(page, /← Song/);
  await tap(page, /Edit/);
  expect(await overflow()).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
