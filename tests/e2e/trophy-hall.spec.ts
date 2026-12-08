// End-to-end: the trophy hall — the 3D hall (walk along the shelves, step up to a trophy), the flat
// shelves for devices set to 2D, and switching between them.
import { expect, test, type Page } from '@playwright/test';
import { watchErrors } from './helpers';

/** Sam: Meadowvale's checkpoint passed, Mary Had a Little Lamb mastered, a robot built and a rocket on the way. */
function seed({ graphics }: { graphics: string }) {
  localStorage.setItem('guitarknight.graphics', graphics);
  if (localStorage.getItem('guitarknight.save')) return;
  const lessons: Record<string, string> = {};
  for (const id of ['mv1', 'mv2', 'mv3', 'mv4', 'mv5', 'mv6', 'mv7']) lessons[id] = 'done';
  const mastery = {
    'mary-had-a-little-lamb-sarah-josepha-hale-1830-traditional-melody': {
      title: 'Mary Had a Little Lamb',
      character: 'herald',
      done: {},
      mastered: 1
    }
  };
  const progress = {
    lessons,
    tests: { meadowvale: true },
    build: { kind: 'rocket', parts: 7 },
    bank: 0,
    gallery: ['robot'],
    mastery,
    skills: {},
    course: 2,
    placement: { when: 1, experienced: false, lesson: 'mv1' }
  };
  localStorage.setItem(
    'guitarknight.save',
    JSON.stringify({
      version: 2,
      profiles: [{ id: 1, name: 'Sam', color: '#e4572e', avatar: '🐉', minutes: 10, progress }]
    })
  );
}

async function openHall(page: Page, graphics: '3d' | '2d') {
  await page.addInitScript(seed, { graphics });
  await page.goto('/');
  await page.getByText('Sam').first().click();
  await page.getByRole('button', { name: /Trophies/ }).click();
}

test('the 3D hall: walk along the shelves and step up to a trophy', async ({ page }) => {
  const errors = watchErrors(page);
  await openHall(page, '3d');
  await expect(page.locator('.medals')).toContainText('🥇 2');
  await expect(page.locator('.hall canvas')).toBeVisible();
  // it opens at the furthest shelf with something on it: the workshop
  await expect(page.locator('.caption')).toContainText('Workshop');
  await expect(page.locator('.chips button')).toHaveText([/Robot/, /Rocket/]);

  // walk back to Meadowvale, with its gold cup and the Lamb statue (Mary's own companion, over the old pick)
  await page.getByRole('button', { name: 'Meadowvale', exact: true }).click();
  await expect(page.locator('.caption')).toContainText('Meadowvale');
  await expect(page.locator('.chips button')).toHaveText([/Gold Meadowvale cup/, /Lamb statue/]);
  await page.locator('.chips button', { hasText: 'Lamb' }).click();
  await expect(page.locator('.picked')).toContainText('Gold · Song mastered');
  await page.getByRole('button', { name: 'Step back' }).click();
  await expect(page.locator('.picked')).toHaveCount(0);

  // the arrows walk too, and a world with nothing yet shows what there is to win
  await page.getByRole('button', { name: 'Next shelf' }).click();
  await expect(page.locator('.caption')).toContainText('Still to win');
  await expect(page.locator('.hint')).toContainText('gold cup');
  expect(errors).toEqual([]);
});

test('the flat hall, and switching views remembers the choice', async ({ page }) => {
  const errors = watchErrors(page);
  await openHall(page, '2d');
  await expect(page.locator('.hall')).toHaveCount(0);
  await expect(page.locator('section h3')).toHaveText([/Meadowvale/, /Workshop/]);
  await expect(page.locator('.item.gold')).toHaveCount(3); // the cup, the statue and the finished robot
  await expect(page.locator('section')).toContainText('7 of 12 parts');

  await page.getByRole('button', { name: /3D/ }).click();
  await expect(page.locator('.hall canvas')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('guitarknight.graphics'))).toBe('3d');
  await page.getByRole('button', { name: /Flat/ }).click();
  await expect(page.locator('.hall')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('guitarknight.graphics'))).toBe('2d');
  expect(errors).toEqual([]);
});
