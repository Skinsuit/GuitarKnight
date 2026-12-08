// End-to-end: Lance II, song companions. Mastering a song sends its character into the hero's party; the
// party walks with him on the map, sits down when its song is due and gets back in step when it is
// played; companions are swapped at his home; another hero recruits a mastered song's companion with one
// clean play; the party cheers at a checkpoint; and a song with a companion of its own (Companions II)
// builds it, whatever was picked before.
import { expect, test, type Page } from '@playwright/test';
import { challenge, howWasIt, tap, watchErrors } from './helpers';

const DAY = 86_400_000;
const NOW = Date.now();
const TWINKLE = 'twinkle-twinkle-little-star-traditional-french-melody-1761';
const MARY = 'mary-had-a-little-lamb-sarah-josepha-hale-1830-traditional-melody';
const CROSS_BUNS = 'hot-cross-buns-traditional-english-18th-century';
const FRERE = 'are-you-sleeping-fr-re-jacques-traditional-french-18th-century';
const ANGELS = 'angels-we-have-heard-on-high-traditional-french-carol-18th-century-james-chadwick-1862';

/** Every practice-room challenge but the quiz, done. */
const ALL_BUT_QUIZ = ['chords0', 'tune', 'ladder', 'echo', 'jump', 'memory', 'duet', 'perform']
  .concat(Array.from({ length: 6 }, (_, k) => `chords${k + 1}`))
  .reduce<Record<string, number>>((done, id) => ({ ...done, [id]: NOW - DAY }), {});
const mastered = (character: string) => ({
  title: 'x',
  character,
  done: { ...ALL_BUT_QUIZ, quiz: NOW - DAY },
  mastered: NOW - DAY
});
const record = (due: number) => ({ runs: [{ t: NOW - 2 * DAY, r: 3 }], metOn: [], streak: 0, interval: 2, due });

/** Saves one player with a hero and some progress (in this version's save format) before the app starts. */
async function seed(page: Page, progress: Record<string, unknown>, hero: Record<string, unknown> = {}) {
  await page.addInitScript(
    ([progress, hero]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      sessionStorage.setItem('guitarknight.questMode', 'map');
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
      localStorage.setItem('guitarknight.save', JSON.stringify({ version: 4, profiles: [profile] }));
    },
    [progress, hero]
  );
  await page.goto('/');
  await page.getByRole('button', { name: /Leo/ }).first().click();
  await expect(page.locator('.nextbox')).toBeVisible();
}

/** Plays every step of a lesson cleanly, until it ends (one that doesn't ask "How was that?"). */
async function playAll(page: Page) {
  while (await page.locator('.rate, .foot .nail').count()) {
    if (await page.locator('.rate').count()) await page.locator('.rate .r3').click();
    else await page.locator('.foot .nail').click();
  }
}

const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('guitarknight.save')!).profiles[0].progress);

test('mastering a song sends its character into the party, walking with the hero on the map', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, { mastery: { [ANGELS]: { title: 'x', character: 'angel', done: ALL_BUT_QUIZ } } });
  await tap(page, /Songs/);
  await page.locator('.song', { hasText: 'Angels We Have Heard' }).click();
  await tap(page, /Practice room/);
  await expect(page.locator('.lead')).toContainText('joins your party');
  await challenge(page, 'Song quiz').click();
  for (let q = 0; q < 6 && (await page.locator('.options button').count()); q++) {
    await page.locator('.options button').first().click();
    await page.locator('.quiz .go').click();
  }
  await tap(page, /Done ✓/);
  await howWasIt(page);
  await expect(page.locator('.reward')).toContainText('You mastered Angels We Have Heard on High!');
  await expect(page.locator('.reward')).toContainText("Your Angel joins Sir Leo's party");
  expect((await saved(page)).party).toEqual([ANGELS]);

  await tap(page, /Back to the practice room/);
  await expect(page.locator('.with')).toContainText("In Sir Leo's party");
  await tap(page, /Quest/);
  await expect(page.locator('.party .buddy')).toHaveCount(1);
  await expect(page.locator('.party .buddy')).toHaveAttribute('aria-label', /^Angel \(Angels We Have Heard/);
  expect(errors).toEqual([]);
});

test('a companion whose song is due sits down and asks to play; playing it brings it back in step', async ({
  page
}) => {
  const errors = watchErrors(page);
  await seed(page, {
    mastery: { [TWINKLE]: mastered('herald'), [MARY]: mastered('angel'), [CROSS_BUNS]: { ...mastered('minstrel') } },
    companions: { [TWINKLE]: NOW - 3 * DAY, [MARY]: NOW - 2 * DAY },
    party: [TWINKLE, MARY],
    skills: { [`song:${TWINKLE}@0`]: record(NOW - DAY), [`song:${MARY}@0`]: record(NOW + DAY) }
  });
  // on the map: two in the party, Twinkle's Little Star sitting with a music note (its own companion,
  // though the old save picked the Herald); Hot Cross Buns' Baker waves (though the save picked the Minstrel)
  await expect(page.locator('.party .buddy')).toHaveCount(2);
  await expect(page.locator('.party .buddy.sitting')).toHaveCount(1);
  await expect(page.locator('.party .buddy.sitting .bubble')).toHaveText('♪');
  await expect(page.locator('g.waiting.ready')).toHaveCount(1);
  await expect(page.locator('g.waiting.ready')).toHaveAttribute('data-character', 'baker');
  await page.locator('[aria-label="Side quest: Hot Cross Buns"]').click();
  await expect(page.locator('.sheet')).toContainText('ready to join you');
  await expect(page.locator('.sheet .go')).toContainText('Recruit');
  await page.locator('.sheet .close').click();

  await page.locator('.party .buddy.sitting').dispatchEvent('click');
  await expect(page.locator('.sheet')).toContainText('Your Little Star sat down');
  await page.locator('.sheet .close').click();

  // the quest screen asks too
  await page.locator('.ask').click();
  await expect(page.locator('h2').first()).toContainText('Twinkle, Twinkle, Little Star');
  await playAll(page);
  await expect(page.locator('.reward')).toContainText('back on its feet');
  const p = await saved(page);
  expect(p.skills[`song:${TWINKLE}@0`].due).toBeGreaterThan(NOW);
  expect(p.log.at(-1).id).toBe(`companion:${TWINKLE}`);
  await tap(page, /Back to the quest/);
  await expect(page.locator('.party .buddy')).toHaveCount(2);
  await expect(page.locator('.party .buddy.sitting')).toHaveCount(0);
  await expect(page.locator('.ask')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("companions are swapped at the hero's home, three at a time", async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, {
    mastery: {
      [TWINKLE]: mastered('herald'),
      [MARY]: mastered('angel'),
      [CROSS_BUNS]: mastered('minstrel'),
      [FRERE]: mastered('snowman')
    },
    companions: { [TWINKLE]: NOW - 4 * DAY, [MARY]: NOW - 3 * DAY, [CROSS_BUNS]: NOW - 2 * DAY, [FRERE]: NOW - DAY },
    party: [TWINKLE, MARY, CROSS_BUNS]
  });
  await tap(page, /Trophies/);
  const party = page.locator('.party');
  await expect(party.locator('h3')).toHaveText("🤝 Sir Leo's party");
  await expect(party.locator('.buddy:not(.home):not(.empty)')).toHaveCount(3);
  await expect(party.locator('h4')).toHaveText('Waiting at the castle hall');
  await expect(party.locator('.buddy.home button')).toHaveText('Party full');
  await expect(party.locator('.buddy.home button')).toBeDisabled();

  await party.locator('.buddy', { hasText: 'Little Star' }).getByRole('button', { name: 'Send home' }).click();
  await expect(party.locator('.buddy.empty')).toHaveCount(1);
  await party.locator('.buddy.home', { hasText: 'Brother John' }).getByRole('button', { name: 'Bring along' }).click();
  await expect(party.locator('.buddy.home')).toHaveCount(1);
  await expect(party.locator('.buddy.home')).toContainText('Little Star');
  expect((await saved(page)).party).toEqual([MARY, CROSS_BUNS, FRERE]);
  expect(errors).toEqual([]);
});

test('another hero recruits a mastered song’s companion with one clean play-through', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(
    page,
    {
      mastery: { [MARY]: mastered('angel') },
      heroes: { knight: { lessons: {}, tests: {}, companions: { [MARY]: NOW - DAY }, party: [MARY] } }
    },
    { kind: 'rock' }
  );
  await tap(page, /Trophies/);
  await expect(page.locator('.party')).toContainText('One more is ready to join Leo: Mary Had a Little Lamb');
  await tap(page, /Songs/);
  await page.locator('.song', { hasText: 'Mary Had a Little Lamb' }).click();
  await tap(page, /Practice room/);
  // Mary's own companion, the Lamb, takes over from the Angel the old save picked, and can't be swapped
  await expect(page.locator('.recruit')).toContainText('Your Lamb is ready to join Leo!');
  await expect(page.getByRole('button', { name: 'change character' })).toHaveCount(0);
  await page.locator('.recruit .go').click();
  await expect(page.locator('h2').first()).toContainText('Recruit your Lamb');
  await playAll(page);
  await expect(page.locator('.reward h2')).toHaveText('🤝 Lamb recruited!');
  await expect(page.locator('.reward')).toContainText("Your Lamb joins Leo's party");
  const p = await saved(page);
  expect(p.party).toEqual([MARY]);
  expect(p.heroes.knight.party).toEqual([MARY]); // the knight keeps his own
  expect(p.log.at(-1).id).toBe(`room:${MARY}/recruit`);
  expect(p.mastery[MARY].character).toBe('lamb');
  expect(errors).toEqual([]);
});

test('the party cheers at a checkpoint', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, {
    mastery: { [TWINKLE]: mastered('herald'), [MARY]: mastered('angel') },
    companions: { [TWINKLE]: NOW - 2 * DAY, [MARY]: NOW - DAY },
    party: [TWINKLE, MARY]
  });
  await page.locator('[aria-label^="Checkpoint:"]').first().click();
  await page.locator('.sheet .go').click();
  await expect(page.locator('.cheer')).toContainText('Your party cheers you on!');
  await expect(page.locator('.cheer .fan')).toHaveCount(2);
  expect(errors).toEqual([]);
});
