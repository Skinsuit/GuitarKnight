// The course is read by children aged 9 and up, so everything it asks them to read must stay easy:
// no sentence longer than 20 words, and no instruction above a 6th-grade reading level (most are at
// 4th grade or below). Covers world and unit blurbs, step titles, goals and tips, and every song's
// practice-room challenges. Rewrite a text that fails: shorter sentences, plainer words.
import { describe, expect, it } from 'vitest';
import { UNITS, WORLDS } from './curriculum';
import { library } from './songs';
import { songChallenges } from '../learning/mastery';
import { reading } from '../learning/readability';
import type { Step } from './curriculum/types';

const MAX_GRADE = 6;
const MAX_SENTENCE = 20;

function texts(): { where: string; text: string }[] {
  const out: { where: string; text: string }[] = [];
  const steps = (where: string, list: Step[]) => {
    for (const s of list) {
      out.push({ where: `${where} · title`, text: s.title });
      if (typeof s.goal === 'string') out.push({ where: `${where} · goal`, text: s.goal });
      if (s.type === 'tip') out.push({ where: `${where} · tip`, text: s.text });
    }
  };
  for (const [id, w] of Object.entries(WORLDS)) out.push({ where: `world ${id}`, text: w.about });
  for (const u of UNITS) {
    out.push({ where: `${u.id} about`, text: u.about });
    for (const l of u.lessons) steps(l.id, l.steps);
    steps(`${u.id} checkpoint`, u.test);
  }
  for (const song of library)
    for (const c of songChallenges(song)) {
      out.push({ where: `${song.title} · ${c.id}`, text: c.about });
      steps(`${song.title} · ${c.id}`, c.steps);
    }
  return [...new Map(out.map((t) => [t.text, t])).values()];
}

describe('wording a 9-year-old can read', () => {
  const all = texts();

  it('covers the whole course and every practice room', () => {
    expect(all.length).toBeGreaterThan(700);
  });

  it(`no sentence is longer than ${MAX_SENTENCE} words`, () => {
    const long = all.filter((t) => reading(t.text).longest > MAX_SENTENCE).map((t) => `${t.where}: ${t.text}`);
    expect(long).toEqual([]);
  });

  it(`instructions read at grade ${MAX_GRADE} or below`, () => {
    // very short texts (titles, "Performance time!") give noisy grades, so only judge 8 words or more
    const hard = all
      .filter((t) => reading(t.text).words >= 8 && reading(t.text).grade > MAX_GRADE)
      .map((t) => `${t.where} (grade ${reading(t.text).grade}): ${t.text}`);
    expect(hard).toEqual([]);
  });
});
