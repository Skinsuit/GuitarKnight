// The low-end check: how quickly the hero screens open on a slow tablet. Chromium's CPU is slowed 6×
// (CDP throttling) and graphics are set to Flat, the path slow devices take. For each hero, with some
// gear and with all of it, it times (median of 5): start-up, opening the Quest screen, opening the
// armory and coming back, how busy the page stays while idle (sparkle animations), and the armory's
// DOM size. Then, for a player with a dozen songs mastered and more under way (Lance II's companions on
// the map and at home): opening the Quest screen on the world map, how busy the map stays while idle,
// its DOM size, and opening the Trophies tab.
//
//   npm run build && npx vite preview --port 4173 &
//   node scripts/lowEndCheck.mjs                 # this build
//   node scripts/lowEndCheck.mjs 4173 4174       # and another build served on 4174, for comparison
//   MAP_ONLY=1 node scripts/lowEndCheck.mjs ...  # just the map and the Trophies tab
import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const RATE = Number(process.env.RATE ?? 6);
const ports = process.argv.slice(2).map(Number);
if (!ports.length) ports.push(4173);
const ALL = ['ec1', 'ec7', 'ep6', 'cc10', 'ff10', 'mv2', 'ww3', 'mm3', 'ff1', 'kc8', 'ww2', 'ec4', 'ep5', 'cc8', 'ff6'];
const SOME = ['mv2', 'ww3', 'ec1', 'mv6', 'mv7', 'ww2'];
const WORLDS = ['meadowvale', 'woods', 'caverns', 'marsh', 'peaks', 'citadel', 'frostfjord', 'castle'];

/** A version-2 save (every build reads it): one player whose hero has some or all of his gear. */
function save(kind, full) {
  const ids = full ? [...ALL, 'mv6', 'mm4', 'ep7', 'cc7', 'kc9', 'mv7', 'mm7', 'cc9', 'rl9', 'kc10'] : SOME;
  const tests = Object.fromEntries((full ? WORLDS : WORLDS.slice(0, 1)).map((w) => [w, true]));
  const hero = { name: 'Leo', livery: '#1f5fa8', cape: '#8e1b1b', hair: '#a0642d', skin: '#e8b48f' };
  if (kind !== 'knight') Object.assign(hero, { kind, callSign: 'STRUM' });
  const progress = {
    lessons: Object.fromEntries(ids.map((id) => [id, 'done'])),
    gear: Object.fromEntries(ids.map((id) => [id, 1])),
    tests,
    build: null,
    bank: 0,
    gallery: [],
    course: 99,
    placement: { when: 1, experienced: false, lesson: 'mv1' }
  };
  return { version: 2, profiles: [{ id: 1, name: 'Leo', color: '#e4572e', minutes: 0, hero, progress }] };
}

/** Clicks, then waits in the page until `wait` is there and painted: milliseconds. */
const timed = (page, click, wait) =>
  page.evaluate(
    async ([[sel, text], wait]) => {
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      const el = [...document.querySelectorAll(sel)].find((e) => e.textContent.includes(text));
      const t0 = performance.now();
      el.click();
      while (!document.querySelector(wait)) await frame();
      await frame();
      await new Promise((r) => setTimeout(r, 0));
      return performance.now() - t0;
    },
    [click, wait]
  );
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

async function measure(browser, port, kind, full) {
  const t = { startup: [], quest: [], armory: [], back: [], busy: [] };
  let nodes = 0;
  for (let k = 0; k < 5; k++) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
    const page = await context.newPage();
    await page.addInitScript(
      (s) => {
        localStorage.setItem('guitarknight.save', JSON.stringify(s));
        localStorage.setItem('guitarknight.graphics', '2d');
      },
      save(kind, full)
    );
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
    await cdp.send('Performance.enable');
    const busy = async () =>
      (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value;
    await page.goto(`http://localhost:${port}/`);
    await page.waitForSelector('.card .name');
    t.startup.push(await page.evaluate(() => performance.now()));
    t.quest.push(await timed(page, ['.card .name', 'Leo'], '.herocard svg'));
    const b0 = await busy();
    await page.waitForTimeout(3000);
    t.busy.push(((await busy()) - b0) / 3);
    t.armory.push(await timed(page, ['button', 'All his gear'], '.armory'));
    nodes = await page.evaluate(() => document.querySelectorAll('*').length);
    t.back.push(await timed(page, ['button', 'Back to the quest'], '.herocard svg'));
    await context.close();
  }
  const ms = (a) => Math.round(median(a));
  return {
    port,
    hero: kind,
    gear: full ? 'all' : 'some',
    'start-up ms': ms(t.startup),
    'quest ms': ms(t.quest),
    'armory ms': ms(t.armory),
    'back ms': ms(t.back),
    'idle busy %': Math.round(median(t.busy) * 1000) / 10,
    'armory nodes': nodes
  };
}

/** The built-in songs' ids, in library order (as music/songFormat.ts makes them). */
function songIds() {
  const dir = new URL('../src/content/songs/', import.meta.url);
  const slug = (t) =>
    t
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.txt'))
    .sort()
    .map((f) => {
      const text = readFileSync(new URL(f, dir), 'utf8');
      const field = (k) => text.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1];
      return field('id') ?? slug(`${field('title')}-${field('artist') ?? ''}`);
    });
}

/** A version-2 save with all the gear, 12 songs mastered (their companions join), 12 more under way, 1 due. */
function companionSave() {
  const s = save('knight', true);
  const ids = songIds();
  const now = Date.now();
  const p = s.profiles[0].progress;
  p.mastery = Object.fromEntries(
    ids.slice(0, 24).map((id, k) => [
      id,
      {
        title: id,
        character: ['herald', 'angel', 'minstrel', 'snowman'][k % 4],
        done: { chords0: 1, tune: 1 },
        total: 10,
        ...(k < 12 ? { mastered: now - k * 1000 } : {})
      }
    ])
  );
  p.skills = {
    [`song:${ids[0]}@0`]: { runs: [{ t: now - 2 * 864e5, r: 3 }], metOn: [], streak: 0, interval: 1, due: now - 864e5 }
  };
  return s;
}

async function measureMap(browser, port) {
  const t = { map: [], busy: [], trophies: [] };
  let nodes = 0;
  for (let k = 0; k < 5; k++) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
    const page = await context.newPage();
    await page.addInitScript((s) => {
      localStorage.setItem('guitarknight.save', JSON.stringify(s));
      localStorage.setItem('guitarknight.graphics', '2d');
      sessionStorage.setItem('guitarknight.questMode', 'map');
    }, companionSave());
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
    await cdp.send('Performance.enable');
    const busy = async () =>
      (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value;
    await page.goto(`http://localhost:${port}/`);
    await page.waitForSelector('.card .name');
    t.map.push(await timed(page, ['.card .name', 'Leo'], '.map .avatar'));
    nodes = await page.evaluate(() => document.querySelectorAll('.map *').length);
    const b0 = await busy();
    await page.waitForTimeout(3000);
    t.busy.push(((await busy()) - b0) / 3);
    t.trophies.push(await timed(page, ['button', 'Trophies'], '.medals'));
    await context.close();
  }
  const ms = (a) => Math.round(median(a));
  return {
    port,
    'quest on the map ms': ms(t.map),
    'map idle busy %': Math.round(median(t.busy) * 1000) / 10,
    'map nodes': nodes,
    'trophies ms': ms(t.trophies)
  };
}

const browser = await chromium.launch();
const rows = [];
if (!process.env.MAP_ONLY)
  for (const full of [false, true])
    for (const port of ports)
      for (const kind of port === ports[0] ? ['knight', 'rock', 'civil', 'naval', 'roman'] : ['knight'])
        rows.push(await measure(browser, port, kind, full));
const maps = [];
for (const port of ports) maps.push(await measureMap(browser, port));
await browser.close();
console.log(`CPU slowed ${RATE}×, graphics Flat, median of 5`);
if (rows.length) console.table(rows);
console.log('A dozen songs mastered, a dozen under way (companions on the map and at home):');
console.table(maps);
