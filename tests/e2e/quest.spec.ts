// End-to-end: The quest: lessons award build parts, and the recital unit and its tempo ladders work.
import { expect, test } from '@playwright/test';
import { howWasIt, listView, startAs, tap, watchErrors } from './helpers';

test('the recital unit has its lessons, and a clean run climbs the tempo ladder', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await listView(page);
  await page.getByText('Christmas Recital: Heralds & Angels').click();
  await expect(page.locator('.unit.open .lesson')).toHaveCount(9);
  await page.locator('.lesson', { hasText: 'The real Gloria' }).getByRole('button', { name: 'Start' }).click();
  await page.locator('.stepper button').nth(2).click();
  await expect(page.locator('.ladder b.on')).toHaveText('50');
  await page.locator('.rate .r3').click(); // a clean run climbs a rung
  await expect(page.locator('.ladder b.on')).toHaveText('60');
  expect(errors).toEqual([]);
});

test('finishing a lesson adds a build part', async ({ page }) => {
  const errors = watchErrors(page);
  await startAs(page);
  await page.locator('.picks button').first().click(); // choose the robot
  await listView(page);
  await page.locator('.lesson', { hasText: 'Hello, guitar' }).getByRole('button', { name: 'Start' }).click();
  while (await page.locator('.nail').count()) await page.locator('.nail').click();
  await howWasIt(page, 'Too easy');
  await expect(page.locator('.reward .big').first()).toContainText('+1 part');
  expect(errors).toEqual([]);
});
