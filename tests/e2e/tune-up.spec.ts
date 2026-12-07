// End-to-end: the tune-up kit — the grown-ups' tune-up card reads the lesson log (hard spots, a pace
// worth trying), switching pace changes the lesson's targets, and the report copies as text.
import { expect, test } from '@playwright/test';
import { listView, tap, watchErrors, meetKnight } from './helpers';
import { VERSION } from '../../src/app/version';

const NOW = Date.now();
/** Sam has struggled through five Meadowvale lessons this week. */
function seed({ now }: { now: number }) {
  if (localStorage.getItem('guitarknight.save')) return;
  const log = ['mv1', 'mv2', 'mv3', 'mv4', 'mv5'].map((id, k) => ({
    id,
    title: `Lesson ${k + 1}`,
    t: now - (5 - k) * 3_600_000,
    min: 7,
    end: 'done',
    r: [1, 1, 2],
    again: 2,
    feel: 'hard',
    ...(k === 2 ? { lost: true } : {})
  }));
  const lessons = {};
  const progress = { lessons, tests: {}, build: null, bank: 0, gallery: [], skills: {}, course: 2, log };
  const placement = { when: 1, experienced: false, lesson: 'mv1' };
  localStorage.setItem(
    'guitarknight.save',
    JSON.stringify({
      version: 2,
      profiles: [
        { id: 1, name: 'Sam', color: '#e4572e', avatar: '🐉', minutes: 35, progress: { ...progress, placement } }
      ]
    })
  );
}

test('the tune-up card suggests a gentler pace, which lowers the targets; the report copies', async ({
  page,
  context
}) => {
  const errors = watchErrors(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(seed, { now: NOW });
  await page.goto('/');
  await tap(page, /For grown-ups/);

  const card = page.locator('.tune');
  await expect(card).toContainText('5 lessons');
  await expect(card).toContainText('😵 too hard 5');
  await expect(card.locator('.spots')).toContainText('Meadowvale:');
  await expect(card.locator('.spots')).toContainText('felt too hard · had to stop ×2 · tried again ×2');
  await expect(card.locator('.spots')).toContainText('not sure what to do');
  await expect(card.locator('.suggest')).toContainText('Gentle');
  await card.locator('.suggest button').click();
  await expect(page.locator('.pace button.sel')).toContainText('Gentle');
  await expect(card.locator('.suggest')).toHaveCount(0);

  await card.getByRole('button', { name: /Copy tune-up report/ }).click();
  await expect(card).toContainText('Copied!');
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain(`GuitarKnight ${VERSION} tune-up report`);
  expect(text).toContain('== Sam · pace Gentle · daily goal 15 min ==');
  expect(text).toContain('mv3 Meadowvale:');
  expect(text).toMatch(/3D speed not measured yet|3D \d+ fps/);

  // the lesson now aims lower: 26 clean changes a minute instead of 30
  await tap(page, /Players/);
  await page.getByText('Sam').first().click();
  await meetKnight(page);
  await listView(page);
  await page.locator('.lesson', { hasText: 'C to G' }).getByRole('button', { name: 'Start' }).click();
  await page.locator('.stepper button').nth(1).click();
  await expect(page.locator('.skill')).toContainText('aim: 26 clean changes a minute');
  expect(errors).toEqual([]);
});
