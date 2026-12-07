// Unit tests for the four heroes' drawings (heroArt.ts): every mix of gear, at every rank and in every
// view, draws clean markup, every item has a crop box, and the call sign cannot break out of its text.
import { describe, expect, it } from 'vitest';
import type { Look, Slot } from '../../rewards/knight';
import { esc, heroEmblem, heroSVG, type ArtHero } from './heroArt';
import { ITEM_BOXES, WHOLE_BOXES } from './heroBoxes';

const HEROES: ArtHero[] = ['rock', 'civil', 'naval', 'roman'];
const SLOTS: Slot[] = ['head', 'body', 'hands', 'ride', 'guitar'];
const C = { livery: '#c0392b', cape: '#173f73', hair: '#2b1a10', skin: '#a26a42' };

/**
 * Markup that is sure to render: no missing values, every group and text closed, and every pattern,
 * gradient and filter it uses defined (only the used ones are kept), and none it does not use.
 */
function clean(svg: string): boolean {
  if (/undefined|NaN|null|\[object/.test(svg)) return false;
  const refs = new Set([...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]));
  const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]).filter((id) => !id.endsWith('-sky')));
  if ([...refs].some((r) => !svg.includes(`id="${r}"`)) || [...ids].some((id) => !refs.has(id))) return false;
  const opened = (svg.match(/<g[\s>]/g) ?? []).length;
  const closed = (svg.match(/<\/g>/g) ?? []).length;
  const texts = (svg.match(/<text[\s>]/g) ?? []).length;
  return opened === closed && texts === (svg.match(/<\/text>/g) ?? []).length;
}

/** Every mix of the five slots' six levels (6⁵ = 7776 looks). */
function* everyLook(): Generator<Look> {
  for (let n = 0; n < 6 ** 5; n++) {
    const l = SLOTS.map((_, k) => Math.floor(n / 6 ** k) % 6);
    yield { head: l[0], body: l[1], hands: l[2], ride: l[3], guitar: l[4] };
  }
}

describe('hero drawings', () => {
  for (const kind of HEROES)
    it(`draws the ${kind} cleanly with every mix of gear`, () => {
      let n = 0;
      for (const look of everyLook()) {
        const rank = n++ % 9;
        const svg = heroSVG({ kind, look, colors: C, rank, callSign: 'STRUM', uid: 't' });
        if (!clean(svg)) throw new Error(`${kind} ${JSON.stringify(look)} rank ${rank}`);
      }
      for (const view of ['standing', 'portrait'] as const)
        for (let rank = 0; rank < 9; rank++)
          for (const lvl of [0, 3, 5]) {
            const look = { head: lvl, body: lvl, hands: lvl, ride: lvl, guitar: lvl };
            expect(clean(heroSVG({ kind, look, colors: C, rank, callSign: '', uid: 't', view })), view).toBe(true);
          }
    });

  it('draws every item alone, in color and as a silhouette, with a crop box for it', () => {
    for (const kind of HEROES)
      for (const slot of SLOTS)
        for (let level = 0; level <= 5; level++) {
          const look = { head: 0, body: 0, hands: 0, ride: 0, guitar: 0 };
          for (const silhouette of [false, true]) {
            const svg = heroSVG({
              kind,
              look,
              colors: C,
              rank: 4,
              callSign: 'X',
              uid: 'i',
              only: { slot, level },
              silhouette
            });
            expect(clean(svg), `${kind} ${slot} ${level}`).toBe(true);
            expect(svg.replace(/<defs>[\s\S]*?<\/defs>/, '').length, `${kind} ${slot} ${level}`).toBeGreaterThan(150);
          }
          expect(ITEM_BOXES[kind][slot][level].split(' ').map(Number)).toHaveLength(4);
        }
    for (const kind of HEROES) expect(Object.keys(WHOLE_BOXES[kind])).toEqual(['standing', 'full']);
  });

  it('keeps vehicles and stage effects to the full picture', () => {
    const look = { head: 5, body: 5, hands: 5, ride: 5, guitar: 5 };
    const full = heroSVG({ kind: 'rock', look, colors: C, rank: 8, callSign: '', uid: 'v' });
    const standing = heroSVG({ kind: 'rock', look, colors: C, rank: 8, callSign: '', uid: 'v', view: 'standing' });
    const sparks = (svg: string) => svg.split('<g class="spark">').length - 1;
    expect(sparks(full)).toBe(sparks(standing) + 1); // the fireworks (the gold mic still twinkles)
    expect(standing.length).toBeLessThan(full.length);
    const deck = heroSVG({ kind: 'naval', look: { ...look, ride: 4 }, colors: C, rank: 8, callSign: '', uid: 'v' });
    expect(deck).toContain('-skid)'); // the carrier deck
    expect(
      heroSVG({
        kind: 'naval',
        look: { ...look, ride: 4 },
        colors: C,
        rank: 8,
        callSign: '',
        uid: 'v',
        view: 'standing'
      })
    ).not.toContain('-skid)');
  });

  it('escapes the call sign', () => {
    expect(esc(`<b>"Ace" & 'Co'</b>`)).toBe('&#60;b&#62;&#34;Ace&#34; &#38; &#39;Co&#39;&#60;/b&#62;');
    const look = { head: 3, body: 0, hands: 0, ride: 0, guitar: 3 };
    const svg = heroSVG({ kind: 'naval', look, colors: C, rank: 3, callSign: '</text><script>x</script>', uid: 'c' });
    expect(svg).not.toContain('<script');
    expect(clean(svg)).toBe(true);
  });

  it('draws every rank badge on its own', () => {
    for (const kind of HEROES)
      for (let r = 0; r < 9; r++) expect(clean(heroEmblem(kind, r)), `${kind} ${r}`).toBe(true);
  });
});
