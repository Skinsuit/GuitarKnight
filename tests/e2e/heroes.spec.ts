// End-to-end: the five heroes (Lance I). Switching heroes (each keeps his own quest), dressing up in the
// armory, the naval aviator's call sign, quick replays of lessons whose skills are learned, the hero's
// home, and the version on the start screen.
import { expect, test, type Page } from '@playwright/test';
import { howWasIt, listView, playThrough, tap, watchErrors } from './helpers';
import { VERSION } from '../../src/app/version';

const DAY = 86_400_000;
const learned = (now: number) => ({
  runs: [{ t: now - DAY, r: 3 }],
  metOn: [],
  streak: 3,
  interval: 7,
  due: now + 7 * DAY,
  learned: now - DAY
});

/** Saves one player with a hero and some progress before the app starts. */
async function seed(page: Page, hero: Record<string, unknown>, progress: Record<string, unknown>) {
  await page.addInitScript(
    ([hero, progress]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      const base = {
        lessons: {},
        tests: {},
        build: null,
        bank: 0,
        gallery: [],
        course: 99,
        placement: { when: 1, experienced: false, lesson: 'mv1' }
      };
      const profile = {
        id: 1,
        name: 'Leo',
        color: '#e4572e',
        minutes: 0,
        hero: { name: 'Leo', livery: '#1f5fa8', cape: '#8e1b1b', hair: '#a0642d', skin: '#e8b48f', ...hero },
        progress: { ...base, ...progress }
      };
      localStorage.setItem('guitarknight.save', JSON.stringify({ version: 3, profiles: [profile] }));
    },
    [hero, progress]
  );
  await page.goto('/');
}

test('the start screen shows the version', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.version')).toHaveText(`GuitarKnight · ${VERSION}`);
});

test('a player switches to the rock star and back: each hero keeps his own quest', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, { kind: 'knight' }, { lessons: { mv2: 'done', mv6: 'done' }, gear: { mv2: 1, mv6: 1 } });
  await page.getByText('Leo').first().click();
  await expect(page.locator('.herocard h2')).toContainText('Sir Leo');
  await expect(page.locator('.herocard .count')).toContainText('2 of 25 gear');

  await page.locator('.herocard .link', { hasText: 'change' }).click();
  await page.locator('.setup .kind', { hasText: 'Rock star' }).click();
  await expect(page.locator('.setup .switch')).toContainText('keeps his gear and rank');
  await expect(page.locator('.setup .preview')).toContainText('Busker');
  await tap(page, /Switch to the rock star/);
  await expect(page.locator('.herocard h2')).toContainText('Leo');
  await expect(page.locator('.herocard h2')).not.toContainText('Sir');
  await expect(page.locator('.herocard .rank')).toContainText('Busker');
  await expect(page.locator('.herocard .count')).toContainText('0 of 25 gear');
  await expect(page.locator('.herocard .coming li').first()).toContainText('Denim jacket');
  await expect(page.locator('.herocard .knight svg.hero')).toBeVisible(); // drawn from heroArt

  // his home is the green room
  await page
    .getByRole('button', { name: /Trophies/ })
    .first()
    .click();
  await expect(page.locator('h2', { hasText: 'green room' })).toBeVisible();
  await page.getByRole('button', { name: /Quest/ }).first().click();

  // and back: the knight still has his gear
  await page.locator('.herocard .link', { hasText: 'change' }).click();
  await expect(page.locator('.setup .kind', { hasText: 'Knight' })).toContainText('Peasant');
  await page.locator('.setup .kind', { hasText: 'Knight' }).click();
  await tap(page, /Switch to the knight/);
  await expect(page.locator('.herocard h2')).toContainText('Sir Leo');
  await expect(page.locator('.herocard .count')).toContainText('2 of 25 gear');
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('guitarknight.save')!).profiles[0]);
  expect(save.hero.kind).toBe('knight');
  expect(save.progress.heroes.rock).toMatchObject({ lessons: {}, tests: {} });
  expect(errors).toEqual([]);
});

test('dressing up: he wears any gear he has earned, and "Wear my best" puts it all back', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, { kind: 'roman' }, { lessons: { mv2: 'done', ww3: 'done' }, gear: { mv2: 1, ww3: 1 } });
  await page.getByText('Leo').first().click();
  await tap(page, /All his gear/);
  const body = page.locator('.armory section', { hasText: 'Body' });
  await expect(body.locator('.item.on')).toContainText('Mail armor');
  await expect(page.locator('.armory .best')).toBeDisabled();
  await body.locator('.item', { hasText: 'Wool tunic' }).click();
  await expect(body.locator('.item.on')).toContainText('Wool tunic');
  await expect(page.locator('.armory .best')).toBeEnabled();
  await body.locator('.item', { hasText: 'Belt with apron' }).click();
  await expect(body.locator('.item.on')).toContainText('Belt with apron');
  await page.locator('.armory .best').click();
  await expect(body.locator('.item.on')).toContainText('Mail armor');
  expect(errors).toEqual([]);
});

test('the naval aviator gets a call sign with his wings', async ({ page }) => {
  const errors = watchErrors(page);
  const tests = { meadowvale: true, woods: true, caverns: true };
  await seed(page, { kind: 'naval' }, { tests });
  await page.getByText('Leo').first().click();
  await expect(page.locator('.herocard .rank')).toContainText('Lieutenant');
  await page.locator('.herocard .link', { hasText: 'change' }).click();
  await page.locator('.setup input.cs').fill('st<r>um 1');
  await expect(page.locator('.setup input.cs')).toHaveValue('STRUM');
  await expect(page.locator('.setup .preview')).toContainText('Leo “Strum”');
  await tap(page, 'Done');
  await expect(page.locator('.herocard h2')).toContainText('Leo “Strum”');
  expect(errors).toEqual([]);
});

test('a lesson whose skills are already learned is a quick replay, and still earns its gear', async ({ page }) => {
  const errors = watchErrors(page);
  const now = Date.now();
  await seed(
    page,
    { kind: 'civil' },
    {
      lessons: { mv1: 'done' },
      skills: {
        'change:C|G': learned(now),
        'song:mary-had-a-little-lamb-sarah-josepha-hale-1830-traditional-melody@0': learned(now)
      }
    }
  );
  await page.getByText('Leo').first().click();
  await listView(page);
  await page.locator('.lesson', { hasText: 'C to G' }).getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('.replay')).toContainText('Quick replay');
  await playThrough(page);
  await howWasIt(page);
  await expect(page.locator('.reward .got')).toContainText('Airfield polo shirt');
  const log = await page.evaluate(
    () => JSON.parse(localStorage.getItem('guitarknight.save')!).profiles[0].progress.log
  );
  expect(log.at(-1).id).toBe('replay:mv2');
  expect(errors).toEqual([]);
});

for (const kind of ['knight', 'naval'])
  test(`every picture in the ${kind}'s armory has the patterns and gradients it uses`, async ({ page }) => {
    const errors = watchErrors(page);
    const ids = [
      'ec1',
      'ec7',
      'ep6',
      'cc10',
      'ff10',
      'mv2',
      'ww3',
      'mm3',
      'ff1',
      'kc8',
      'ww2',
      'ec4',
      'ep5',
      'cc8',
      'ff6'
    ];
    const gear = Object.fromEntries(ids.map((id) => [id, 1]));
    await seed(page, { kind }, { lessons: Object.fromEntries(ids.map((id) => [id, 'done'])), gear });
    await page.getByText('Leo').first().click();
    await tap(page, /All his gear/);
    await expect(page.locator('.armory .item')).toHaveCount(30);
    await expect(page.locator('.armory .item.mine')).toHaveCount(20);
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll('.armory [fill^="url(#"], .armory [stroke^="url(#"], .armory [filter^="url(#"]')]
        .map(
          (el) =>
            /url\(#([^)]+)\)/.exec(
              el.getAttribute('fill') ?? el.getAttribute('stroke') ?? el.getAttribute('filter') ?? ''
            )?.[1]
        )
        .filter((id) => id && !document.getElementById(id))
    );
    expect(missing).toEqual([]);
    expect(errors).toEqual([]);
  });
