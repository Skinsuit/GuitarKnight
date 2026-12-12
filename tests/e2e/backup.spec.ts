// End-to-end: backups on the grown-ups' page. A grown-up saves a backup file; the device's data is lost;
// restoring the file (after a confirmation that names what is in it) brings the players back.
import { expect, test } from '@playwright/test';
import { tap, watchErrors } from './helpers';

const SAVE = {
  version: 4,
  profiles: [
    {
      id: 1,
      name: 'Sam',
      color: '#e4572e',
      minutes: 35,
      progress: { lessons: { mv1: 'done' }, tests: {}, build: null, bank: 2, gallery: [] }
    }
  ]
};

test('a backup saves to a file, and restoring it brings lost progress back', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.evaluate((save) => localStorage.setItem('guitarknight.save', JSON.stringify(save)), SAVE);
  await page.reload();
  await tap(page, /For grown-ups/);

  const card = page.locator('.backup');
  await expect(card).toContainText('Last backup: never');
  const [download] = await Promise.all([page.waitForEvent('download'), tap(page, /Save a backup/)]);
  expect(download.suggestedFilename()).toMatch(/^guitarknight-backup-\d{4}-\d\d-\d\d\.json$/);
  const file = await download.path();
  await expect(card).toContainText('Last backup: today');

  // the device's data goes away
  await page.evaluate(() => localStorage.removeItem('guitarknight.save'));
  await page.reload();
  await expect(page.getByText('Sam')).toHaveCount(0);

  await tap(page, /For grown-ups/);
  await card.locator('input[type=file]').setInputFiles(file);
  await expect(card.locator('.confirm')).toContainText('with Sam');
  await Promise.all([page.waitForEvent('load'), tap(page, /Replace with this backup/)]);
  await expect(page.getByText('Sam').first()).toBeVisible();
  const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('guitarknight.save')!));
  expect(restored.profiles[0].minutes).toBe(35);
  expect(restored.profiles[0].progress.lessons).toEqual({ mv1: 'done' });

  // a file that isn't a backup is refused, and nothing changes
  await tap(page, /For grown-ups/);
  await card
    .locator('input[type=file]')
    .setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await expect(card).toContainText('isn’t a GuitarKnight backup');
  await expect(card.locator('.confirm')).toHaveCount(0);
  expect(errors).toEqual([]);
});
