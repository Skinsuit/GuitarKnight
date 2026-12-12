// The app's version, shown on the start screen, the grown-ups' page and the tune-up report. Instead of
// major numbers (1.0, 2.0) each big update is named after a knight's weapon, and the updates within it
// are counted in Roman numerals: Lance I, Lance II, … Lance is the hero update: Lance I brought the five
// heroes, Lance II their companions, Lance III the first companions of their own (Meadowvale's), Lance IV
// the Whispering Woods' companions, Lance V the Echo Caverns', Lance VI everyone else's (so every song has
// its own) and a song quiz about what the lessons teach, Lance VII backup files.

/** The big update: a knight's weapon. */
export const WEAPON = 'Lance';
/** Which update within it (1 → "I"). */
export const RELEASE = 7;

/** 1 → "I", 4 → "IV", 9 → "IX", 14 → "XIV" (1–3999). */
export function roman(n: number): string {
  const steps: [number, string][] = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I']
  ];
  let out = '';
  let left = Math.floor(n);
  for (const [value, letters] of steps)
    while (left >= value) {
      out += letters;
      left -= value;
    }
  return out;
}

/** "Lance II". */
export const VERSION = `${WEAPON} ${roman(RELEASE)}`;
