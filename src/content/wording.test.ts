// The course is read by children aged 9 and up, so everything it asks them to read must stay easy:
// no sentence longer than 20 words, and no instruction above a 6th-grade reading level (most are at
// 4th grade or below). Covers world and unit blurbs, step titles, goals and tips, and every song's
// practice-room challenges. Rewrite a text that fails: shorter sentences, plainer words.
//
// Chord shapes are shown as pictures, not sentences: a text that says where fingers go ("1st finger, B
// string, fret 1") must sit on a step that draws the shape (a chord change, the barre gym, a strum with
// its chord, a melody with its tab, or a tip with `chords` or `barre`).
import { describe, expect, it } from 'vitest';
import { UNITS, WORLDS } from './curriculum';
import { library } from './songs';
import { songChallenges } from '../learning/mastery';
import { reading } from '../learning/readability';
import type { Step } from './curriculum/types';

const MAX_GRADE = 6;
const MAX_SENTENCE = 20;

/** Every step the course shows, with where it is. */
function allSteps(): { where: string; step: Step }[] {
  const out: { where: string; step: Step }[] = [];
  for (const u of UNITS) {
    for (const l of u.lessons) for (const step of l.steps) out.push({ where: `${l.id} · ${step.title}`, step });
    for (const step of u.test) out.push({ where: `${u.id} checkpoint · ${step.title}`, step });
  }
  for (const song of library)
    for (const c of songChallenges(song))
      for (const step of c.steps) out.push({ where: `${song.title} · ${c.id} · ${step.title}`, step });
  return out;
}

/** Does a sentence say where fingers go: a finger, and a named string or a fret number? */
export function placesFingers(text: string): boolean {
  return text
    .split(/(?<=[.!?])\s+/)
    .some(
      (sentence) =>
        /\bfingers?\b/i.test(sentence) &&
        /\b(low E|high E|[ABDGE]|top (two|three|four)|thinnest)\s+strings?\b|\bfrets?\s*\d/.test(sentence)
    );
}

/** Does the step draw the shape it talks about? */
function showsShape(step: Step): boolean {
  if (step.type === 'change' || step.type === 'gym') return true;
  if (step.type === 'tip') return !!step.chords?.length || !!step.barre;
  if (step.type === 'rhythm') return !!step.chord;
  if (step.type === 'song' || step.type === 'ladder') return step.mode === 'melody';
  return false;
}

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

  it('every text that says where fingers go has a chord picture beside it', () => {
    const words = (step: Step) => [
      typeof step.goal === 'string' ? step.goal : '',
      step.type === 'tip' ? step.text : ''
    ];
    const missing = allSteps()
      .filter(({ step }) => words(step).some(placesFingers) && !showsShape(step))
      .map(({ where, step }) => `${where}: ${words(step).join(' ')}`);
    expect(missing).toEqual([]);
  });

  it('spots finger placements in words', () => {
    expect(placesFingers('1st finger: B string, fret 1.')).toBe(true);
    expect(placesFingers('2nd and 3rd fingers on the A and D strings.')).toBe(true);
    expect(placesFingers('Lift all your fingers together and land them as one shape.')).toBe(false);
    expect(placesFingers('A is the G string at fret 2.')).toBe(false);
  });
});
