// End-to-end: the atlas of worlds (tap one to fly in), then the world map — worlds in order with the avatar on the stone up next, stones and
// sheets, the walk after a lesson, locked worlds and the grown-ups' override, side quests, and a
// review stone that glows when a world's skills are due.
import { expect, test, type Page } from '@playwright/test';
import { mapView, tap, watchErrors } from './helpers';

const SUMMER = new Date(2026, 6, 1, 10).getTime(); // outside winter, when Frostfjord is open to all

/** A player who has finished two Meadowvale lessons; C ↔ G was practised long ago, so it is due. */
function seed({ now }: { now: number }) {
  if (localStorage.getItem('guitarknight.save')) return;
  const run = { t: now - 10 * 86_400_000, r: 3, v: 20 };
  const skills = { 'change:C|G': { runs: [run], metOn: [], streak: 1, interval: 1, due: now - 86_400_000 } };
  const progress = {
    lessons: { mv1: 'done', mv2: 'done' },
    tests: {},
    build: null,
    bank: 0,
    gallery: [],
    skills,
    course: 2,
    placement: { when: 1, experienced: false, lesson: 'mv1' }
  };
  localStorage.setItem(
    'guitarknight.save',
    JSON.stringify({
      version: 2,
      profiles: [
        {
          id: 1,
          name: 'Sam',
          color: '#e4572e',
          avatar: '🐉',
          minutes: 10,
          hero: { name: 'Sam', livery: '#c0392b', cape: '#173f73', hair: '#e0b860', skin: '#a26a42' },
          progress
        }
      ]
    })
  );
}

async function openSam(page: Page, view: 'atlas' | 'map' = 'map') {
  await page.clock.setFixedTime(SUMMER);
  await page.addInitScript(seed, { now: SUMMER });
  await page.goto('/');
  await page.getByText('Sam').first().click();
  if (view === 'map') await mapView(page);
}

test('the quest opens on the atlas; tapping a world flies in to its part of the map', async ({ page }) => {
  const errors = watchErrors(page);
  await openSam(page, 'atlas');
  await expect(page.locator('.atlas .island')).toHaveCount(9);
  await expect(page.locator('.atlas .wlabel')).toHaveCount(9);
  await expect(page.locator('.atlas .wlabel.here')).toContainText('Meadowvale');
  await expect(page.locator('.atlas .wlabel', { hasText: 'Meadowvale' })).toContainText('2/');
  await expect(page.locator('.atlas .wlabel', { hasText: 'Christmas Recital' })).toContainText('Bonus');
  await page.getByRole('button', { name: /Frostfjord: 0 of \d+ lessons/ }).click();
  await expect(page.locator('.region[data-world="frostfjord"]')).toBeInViewport();
  await expect(page.locator('.views button.sel')).toContainText('Map');
  await tap(page, /All worlds/);
  await expect(page.locator('.atlas .island')).toHaveCount(9);
  expect(errors).toEqual([]);
});

test('a big zoom-out button on the map flies back up to the atlas from the world in view', async ({ page }) => {
  const errors = watchErrors(page);
  await openSam(page);
  const zoom = page.locator('.zoomout');
  await expect(zoom).toBeVisible();
  await expect(zoom).toHaveText('🏝️ All worlds');
  await page.locator('.region[data-world="frostfjord"]').scrollIntoViewIfNeeded();
  await expect(zoom).toBeInViewport();
  await zoom.click();
  await expect(page.locator('.views button.sel')).toContainText('Worlds');
  await expect(page.locator('.atlas .island')).toHaveCount(9);
  await expect(page.locator('.atlas .hint')).toContainText(/Tap a world|Swipe/); // landed, labels back
  await expect(page.locator('.atlas .wlabel', { hasText: 'Frostfjord' })).toBeInViewport();
  await expect(zoom).toHaveCount(0); // only on the map
  expect(errors).toEqual([]);
});

test('the map shows every world in order, with the avatar on the stone up next', async ({ page }) => {
  const errors = watchErrors(page);
  await openSam(page);
  await expect(page.locator('.region')).toHaveCount(9);
  await expect(page.locator('.region').first()).toHaveAttribute('data-world', 'meadowvale');
  await expect(page.locator('.region').last()).toHaveAttribute('data-world', 'castle');
  await expect(page.locator('.stone[data-lesson="mv1"]')).toContainText('✓');
  await expect(page.locator('.avatar')).toBeInViewport();
  await page.locator('.stone[data-lesson="mv3"]').click(); // up next
  await expect(page.locator('.sheet')).toContainText('Up next on your quest');
  await page.locator('.sheet .go').click();
  await expect(page.locator('h2').first()).toHaveText('Ode to Joy');
  expect(errors).toEqual([]);
});

test('later worlds are under fog until the one before is finished; a grown-up can open them all', async ({ page }) => {
  const errors = watchErrors(page);
  await openSam(page);
  await expect(page.locator('.region[data-world="woods"] .fog')).toContainText('Pass the Meadowvale checkpoint');
  await expect(page.locator('.region[data-world="bonus"] .fog')).toHaveCount(0); // the Christmas Recital is always open
  await page.locator('.region[data-world="woods"] .fog').click();
  await expect(page.locator('.sheet')).toContainText('still closed');
  await page.locator('.sheet .close').click();
  await tap(page, /Switch player/);
  await tap(page, /For grown-ups/);
  await page.getByLabel(/Open every world/).check();
  await tap(page, /Players/);
  await page.getByText('Sam').first().click();
  await expect(page.locator('.fog')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a side quest opens the song’s practice room', async ({ page }) => {
  const errors = watchErrors(page);
  await openSam(page);
  await page.locator('[aria-label="Side quest: Mary Had a Little Lamb"]').click();
  await expect(page.locator('.sheet h3')).toContainText('Mary Had a Little Lamb');
  await page.locator('.sheet .go').click();
  await expect(page.locator('h2').first()).toContainText('Practice room');
  expect(errors).toEqual([]);
});

test("a world's review stone glows when its skills are due, and reviews just those", async ({ page }) => {
  const errors = watchErrors(page);
  await openSam(page);
  const stone = page.locator('.region[data-world="meadowvale"] [aria-label="Review stone"]');
  await expect(stone).toHaveClass(/glow/);
  await stone.click();
  await expect(page.locator('.sheet')).toContainText('1 skill from this world is ready');
  await page.locator('.sheet .go').click();
  await expect(page.locator('h2').first()).toContainText('review stone');
  await expect(page.locator('.stepper button')).toContainText(['C ↔ G']);
  expect(errors).toEqual([]);
});
