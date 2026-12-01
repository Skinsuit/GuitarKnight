// End-to-end: The notation editor: tapping the staff writes notes, chords and bars into the song text.
import { expect, test, type Page } from '@playwright/test';
import { startAs, tap, watchErrors } from './helpers';

/** Taps the first staff row at a point given in the staff's own drawing units. */
async function tapStaff(page: Page, x: number, y: number) {
  const svg = page.locator('.ed .sheet svg').first();
  const box = (await svg.boundingBox())!;
  const width = Number((await svg.getAttribute('viewBox'))!.split(' ')[2]);
  const scale = box.width / width;
  await page.mouse.click(box.x + x * scale, box.y + y * scale);
}

test('the notation editor writes notes, chords and bars into the song text, with undo', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /Songs/);
  await page.locator('.song', { hasText: 'Angels We Have Heard' }).click();
  await tap(page, /Edit/);

  await tapStaff(page, 46 + 16, 60); // the first note of the verse (B4, on the middle line)
  await expect(page.locator('.status')).toContainText('B4, quarter note');
  await page.keyboard.press('ArrowUp');
  await tap(page, /half/);
  await tap(page, '♯');
  await expect(page.locator('.status')).toContainText('C♯5, half note');

  await page.locator('.barrow input').fill('G D7');
  await page.locator('.barrow input').press('Enter');
  await tap(page, /＋ Bar/);

  await tap(page, /Text/);
  const text = await page.locator('textarea').inputValue();
  expect(text).toContain('Verse: [G D7] [D G] G [D G] | G [D G] G [D G] | G'); // bar 1 (the selected note's bar) now has G D7, plus a new bar
  expect(text).toContain('~ C#5:2 B4 D5 |');
  await expect(page.locator('.ok')).toContainText('Looks good');

  await tap(page, /Notation/);
  while (await page.getByRole('button', { name: /Undo/ }).isEnabled()) await tap(page, /Undo/);
  await tap(page, /Text/);
  expect(await page.locator('textarea').inputValue()).toContain('~ B4 B4 B4 D5 |');
  expect(errors).toEqual([]);
});

test('a new song gets a tune written from scratch, in the song key', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await tap(page, /Songs/);
  await tap(page, /New/);
  await tap(page, /Write a tune/);
  const svg = page.locator('.ed .sheet svg').first();
  const width = Number((await svg.getAttribute('viewBox'))!.split(' ')[2]);
  const barWidth = (width - 54) / Math.min(4, Math.floor((width - 54) / 165));
  for (let i = 0; i < 4; i++) await tapStaff(page, 46 + 16 + (barWidth - 26) * (i / 4) + 3, 76 - i * 4);
  await tap(page, /Text/);
  expect(await page.locator('textarea').inputValue()).toContain('~ E4 F#4 G4 A4 | r:4');
  await tap(page, /Save/);
  await expect(page.locator('h2').first()).toContainText('My new song');
  expect(errors).toEqual([]);
});
