// How easy a piece of text is to read, for checking that what children read in the app suits a
// 9-year-old. Uses the Flesch–Kincaid grade (a US school grade: 4 ≈ age 9–10), with a simple
// syllable count, plus the longest sentence. Pure, so it is tested; content tests use it on every
// instruction in the course.

/** Roughly how many syllables a word has (good enough for whole texts, not for single words). */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '') // silent endings: "makes", "played", "make"
    .replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

/** Splits text into sentences, and sentences into words (numbers, chord names and symbols left out). */
export function sentences(text: string): string[][] {
  return text
    .replace(/\([^)]*\)/g, (m) => m.replace(/[.!?]/g, '')) // asides don't end sentences
    .split(/(?<=[.!?:;])\s+|\n+/)
    .map((s) => s.match(/[A-Za-z][A-Za-z'’-]*/g)?.filter((w) => !/^[A-G](?:m|7|maj|sus|dim)?\d*$/.test(w)) ?? [])
    .filter((words) => words.length > 0);
}

export interface Reading {
  /** Flesch–Kincaid grade level (US school grade). */
  grade: number;
  words: number;
  /** Words in the longest sentence. */
  longest: number;
}

export function reading(text: string): Reading {
  const ss = sentences(text);
  const words = ss.flat();
  if (!words.length) return { grade: 0, words: 0, longest: 0 };
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  const grade = 0.39 * (words.length / ss.length) + 11.8 * (syl / words.length) - 15.59;
  return { grade: Math.round(grade * 10) / 10, words: words.length, longest: Math.max(...ss.map((s) => s.length)) };
}
