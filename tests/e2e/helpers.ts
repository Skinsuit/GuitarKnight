// Shared steps for the end-to-end tests.
import { expect, type Page } from '@playwright/test';

/** Collects page errors so each test can assert there were none. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

/** Opens the app and picks a player by name (meeting the knight on a first visit). */
export async function startAs(page: Page, name = 'Player 1') {
  await page.goto('/');
  await page.getByText(name).first().click();
  await expect(page.getByRole('button', { name: /Quest/ }).first()).toBeVisible();
  await meetKnight(page);
}

/** A player's first visit to the Quest tab meets their knight: keeps the name and colors offered. */
export async function meetKnight(page: Page) {
  await expect(page.locator('.setup, .nextbox').first()).toBeVisible();
  if (await page.locator('.setup').count()) await tap(page, /Start the quest/);
  await expect(page.locator('.nextbox')).toBeVisible();
}

/** Switches the Quest tab from the atlas of worlds to the full illustrated map. */
export const mapView = (page: Page) => page.locator('.views button', { hasText: 'Map' }).click();

/** Switches the Quest tab to the plain lesson list. */
export const listView = (page: Page) => page.locator('.views button', { hasText: 'List' }).click();

/** Clicks the first button whose name matches. */
export const tap = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).first().click();

/** A practice-room challenge card, found by its exact title. */
export const challenge = (page: Page, title: string) =>
  page.locator('.card').filter({ has: page.locator('b', { hasText: new RegExp(`^${title.replace(/[!?]/g, '.')}$`) }) });

/** Answers "How was that?" at the end of a lesson (and, optionally, "I wasn't sure what to do"). */
export async function howWasIt(
  page: Page,
  answer: 'Too easy' | 'Just right' | 'Too hard' = 'Just right',
  lost = false
) {
  await expect(page.locator('.feel')).toBeVisible();
  if (lost) await page.locator('.feel .lost').click();
  await page.locator('.feel .rate button', { hasText: answer }).click();
}

/** Plays the open lesson to its end: watches, then rates each part clean (or `alone` for "On your own"). */
export async function playThrough(page: Page, alone: 2 | 3 = 3) {
  while (!(await page.locator('.feel').count())) {
    if (await page.locator('.rate').count()) {
      // the lesson pattern strip, or (a quick replay has one part, so no strip) the current step
      const part = (await page.locator('.pattern .part.on, .stepper button.cur').first().textContent()) ?? '';
      await page.locator(`.rate .r${part.includes('On your own') ? alone : 3}`).click();
    } else await page.locator('.foot .nail').click();
  }
}
