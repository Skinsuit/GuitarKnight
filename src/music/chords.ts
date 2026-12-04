// Chords: reading chord names ("F#m7/C#", "Dsus4", "F:full") and choosing a guitar shape for each.
// A shape lists the fret on each string from low E to high E; null = muted, 0 = open.

/** One fret per string, low E → high E. null = don't play that string. */
export type Frets = (number | null)[];

/** How big a barre chord is drawn and played (see BARRE_STAGES). */
export type BarreVoicing = 'easy' | 'mini' | 'full';

/** A chord ready to draw and play. */
export interface Chord {
  /** The name as written, without any ":full"-style size ending. */
  name: string;
  frets: Frets;
  /** Which barre size was used, for barre chords; null for open chords. */
  voicing: BarreVoicing | null;
  /** Where one finger lies across several strings (string indexes, low E = 0), if anywhere. */
  barre: { fret: number; from: number; to: number } | null;
  /** Which finger presses each string, low E → high E: 1 = index … 4 = little; null = open or muted. */
  fingers: (number | null)[];
  /** The sounding notes, low to high (MIDI numbers). */
  midi: number[];
  /** The sounding note on each string, low E → high E (null = not played). */
  strings: (number | null)[];
  /** A low bass note for the band's bass line (MIDI, C2–B2). */
  bass: number;
}

/** A chord name taken apart. */
export interface ParsedChord {
  root: string;
  /** Pitch class of the root: C = 0 ... B = 11. */
  pc: number;
  quality: Quality | 'pow';
  /** Canonical short name used to look up shapes, e.g. "F#m7". */
  short: string;
  /** Slash-chord bass note ("D/F#" → "F#"), or null. */
  bass: string | null;
  bassPc: number;
  /** A size forced by the name ("F:full"), or null to follow the player's barre stage. */
  voicing: BarreVoicing | null;
  display: string;
}

type Quality = 'maj' | 'min' | '7' | 'm7' | 'maj7' | 'sus2' | 'sus4' | '7sus4' | 'add9' | '6' | 'dim' | 'aug';

const OPEN = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const X = null;

// Friendly open shapes (preferred when available). Keys are canonical names, see parseChordName.
const SHAPES: Record<string, Frets> = {
  C: [X, 3, 2, 0, 1, 0],
  C7: [X, 3, 2, 3, 1, 0],
  Cmaj7: [X, 3, 2, 0, 0, 0],
  Cadd9: [X, 3, 2, 0, 3, 3],
  Csus2: [X, 3, 0, 0, 1, X],
  Csus4: [X, 3, 3, 0, 1, X],
  C6: [X, 3, 2, 2, 1, 0],
  D: [X, X, 0, 2, 3, 2],
  Dm: [X, X, 0, 2, 3, 1],
  D7: [X, X, 0, 2, 1, 2],
  Dm7: [X, X, 0, 2, 1, 1],
  Dmaj7: [X, X, 0, 2, 2, 2],
  Dsus2: [X, X, 0, 2, 3, 0],
  Dsus4: [X, X, 0, 2, 3, 3],
  D7sus4: [X, X, 0, 2, 1, 3],
  D6: [X, X, 0, 2, 0, 2],
  E: [0, 2, 2, 1, 0, 0],
  Em: [0, 2, 2, 0, 0, 0],
  E7: [0, 2, 0, 1, 0, 0],
  Em7: [0, 2, 2, 0, 3, 3],
  Emaj7: [0, 2, 1, 1, 0, 0],
  Esus4: [0, 2, 2, 2, 0, 0],
  E7sus4: [0, 2, 0, 2, 0, 0],
  E6: [0, 2, 2, 1, 2, 0],
  Fmaj7: [X, X, 3, 2, 1, 0],
  Fsus2: [X, X, 3, 0, 1, 1],
  Fadd9: [X, X, 3, 2, 1, 3],
  F6: [X, X, 3, 2, 3, 1],
  G: [3, 2, 0, 0, 0, 3],
  G7: [3, 2, 0, 0, 0, 1],
  Gmaj7: [3, 2, 0, 0, 0, 2],
  G6: [3, 2, 0, 0, 0, 0],
  Gsus4: [3, X, 0, 0, 1, 3],
  G7sus4: [3, X, 0, 0, 1, 1],
  Gsus2: [3, X, 0, 2, 3, 3],
  Gadd9: [3, X, 0, 2, 0, 3],
  A: [X, 0, 2, 2, 2, 0],
  Am: [X, 0, 2, 2, 1, 0],
  A7: [X, 0, 2, 0, 2, 0],
  Am7: [X, 0, 2, 0, 1, 0],
  Amaj7: [X, 0, 2, 1, 2, 0],
  Asus2: [X, 0, 2, 2, 0, 0],
  Asus4: [X, 0, 2, 2, 3, 0],
  A7sus4: [X, 0, 2, 0, 3, 0],
  A6: [X, 0, 2, 2, 2, 2],
  Aadd9: [X, 0, 2, 4, 2, 0],
  B7: [X, 2, 1, 2, 0, 2],
  Bm7: [X, 2, 0, 2, 0, 2],
  // Slash chords: the note after the "/" goes in the bass.
  'C/G': [3, 3, 2, 0, 1, 0],
  'C/E': [0, 3, 2, 0, 1, 0],
  'C/B': [X, 2, 2, 0, 1, 0],
  'D/F#': [2, X, 0, 2, 3, 2],
  'D/A': [X, 0, 0, 2, 3, 2],
  'Dm/C': [X, 3, 0, 2, 3, 1],
  'G/B': [X, 2, 0, 0, 0, 3],
  'G/D': [X, X, 0, 0, 0, 3],
  'G/F#': [2, X, 0, 0, 0, 3],
  'Am/G': [3, X, 2, 2, 1, 0],
  'Am/E': [0, 0, 2, 2, 1, 0],
  'Am7/G': [3, X, 2, 0, 1, 0],
  'A/C#': [X, 4, 2, 2, 2, X],
  'F/C': [X, 3, 3, 2, 1, 1],
  'Em/D': [X, X, 0, 4, 5, 3],
  'E/G#': [4, X, 2, 4, 5, X]
};

// Movable barre shapes (offset by the barre fret)
const E_SHAPE: Partial<Record<Quality, Frets>> = {
  maj: [0, 2, 2, 1, 0, 0],
  min: [0, 2, 2, 0, 0, 0],
  7: [0, 2, 0, 1, 0, 0],
  m7: [0, 2, 0, 0, 0, 0],
  maj7: [0, 2, 1, 1, 0, 0],
  sus4: [0, 2, 2, 2, 0, 0],
  '7sus4': [0, 2, 0, 2, 0, 0],
  dim: [0, 1, 2, 0, X, X],
  aug: [0, 3, 2, 1, 1, 0]
};
const A_SHAPE: Partial<Record<Quality, Frets>> = {
  maj: [X, 0, 2, 2, 2, 0],
  min: [X, 0, 2, 2, 1, 0],
  7: [X, 0, 2, 0, 2, 0],
  m7: [X, 0, 2, 0, 1, 0],
  maj7: [X, 0, 2, 1, 2, 0],
  sus2: [X, 0, 2, 2, 0, 0],
  sus4: [X, 0, 2, 2, 3, 0],
  '7sus4': [X, 0, 2, 0, 3, 0],
  6: [X, 0, 2, 2, 2, 2],
  dim: [X, 0, 1, 2, 1, X],
  aug: [X, 0, 3, 2, 2, 1]
};
const POWER: Record<'E' | 'A', Frets> = { E: [0, 2, 2, X, X, X], A: [X, 0, 2, 2, X, X] };
const OPEN_POWER: Record<string, Frets> = { E5: [0, 2, 2, X, X, X], A5: [X, 0, 2, 2, X, X], D5: [X, X, 0, 2, 3, X] };

// Barre chords come in three sizes, so finger strength can grow gradually:
//   easy = a no-barre stand-in where one exists (F → Fmaj7 shape, Bm → Bm7 shape, B → B7 shape)
//   mini = just the top four strings of the barre shape
//   full = the whole barre
// The player's "barre stage" (0, 1, 2) picks the size; "F:full" in a chord name forces one.
export const BARRE_STAGES: BarreVoicing[] = ['easy', 'mini', 'full'];
export const BARRE_LABEL: Record<BarreVoicing, string> = {
  easy: 'easy shape',
  mini: 'small shape',
  full: 'full barre'
};
const EASY: Record<string, Frets> = { F: SHAPES.Fmaj7, Bm: SHAPES.Bm7, B: SHAPES.B7 };

const SUFFIX: Record<Quality, string> = {
  maj: '',
  min: 'm',
  7: '7',
  m7: 'm7',
  maj7: 'maj7',
  sus2: 'sus2',
  sus4: 'sus4',
  '7sus4': '7sus4',
  add9: 'add9',
  6: '6',
  dim: 'dim',
  aug: 'aug'
};

function qualityOf(rest: string): Quality {
  if (/^(maj|M|Δ)(7|9|11|13)/.test(rest)) return 'maj7';
  if (/^(dim|°|o$)|^m7b5/.test(rest)) return 'dim';
  if (/^(aug|\+)/.test(rest)) return 'aug';
  if (/^(m|min|-)(?!aj)/.test(rest)) return /^(m|min|-)(7|9|11|13)/.test(rest) ? 'm7' : 'min';
  if (/^(7|9|11|13)sus/.test(rest)) return '7sus4';
  if (/^sus2/.test(rest)) return 'sus2';
  if (/^sus/.test(rest)) return 'sus4';
  if (/^(add9|add2|2$)/.test(rest)) return 'add9';
  if (/^6/.test(rest)) return '6';
  if (/^(7|9|11|13)/.test(rest)) return '7';
  return 'maj';
}

const notePc = (letter: string, acc: string) => (PC[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12) % 12;

/**
 * "F#m7/C#" → { root:'F#', pc:6, quality:'m7', short:'F#m7', bass:'C#', bassPc:1, ... }.
 * A ":easy" / ":mini" / ":full" ending picks a barre size (see BARRE_STAGES). Returns null if unreadable.
 */
export function parseChordName(name: string): ParsedChord | null {
  const m = /^([A-G])([#b]?)([^/\s:]*)(?:\/([A-G])([#b]?))?(?::(easy|mini|full))?$/.exec(String(name).trim());
  if (!m) return null;
  const [, letter, acc, rest, bLetter, bAcc = ''] = m;
  const voicing = (m[6] as BarreVoicing | undefined) ?? null;
  const pc = notePc(letter, acc);
  const root = letter + acc;
  const bass = bLetter ? bLetter + bAcc : null;
  const bassPc = bLetter ? notePc(bLetter, bAcc) : pc;
  const display = String(name)
    .trim()
    .replace(/:(easy|mini|full)$/, '');
  if (rest === '5') return { root, pc, quality: 'pow', short: root + '5', bass, bassPc, voicing, display };
  const quality = qualityOf(rest);
  return { root, pc, quality, short: root + SUFFIX[quality], bass, bassPc, voicing, display };
}

export function isChord(name: string): boolean {
  return parseChordName(name) !== null;
}

const shift = (shape: Frets, fret: number): Frets => shape.map((f) => (f === null ? null : f + fret));

// The lowest movable shape for this chord at or above minFret.
function movable(pc: number, quality: Quality, minFret: number): { shape: Frets; fret: number } | undefined {
  return (
    [
      [E_SHAPE, 4],
      [A_SHAPE, 9]
    ] as const
  )
    .map(([shapes, open]) => ({ shape: shapes[quality], fret: (pc - open + 12) % 12 }))
    .filter((o): o is { shape: Frets; fret: number } => !!o.shape && o.fret >= minFret)
    .sort((a, b) => a.fret - b.fret)[0];
}

// Where one finger lies across several strings: { fret, from, to } (string indexes, low E = 0).
function findBarre(frets: Frets): Chord['barre'] {
  const played = frets.filter((f): f is number => f !== null);
  if (!played.length || played.includes(0)) return null;
  const fret = Math.min(...played);
  const at = frets.map((f, i) => (f === fret ? i : -1)).filter((i) => i >= 0);
  return at.length >= 2 ? { fret, from: at[0], to: at.at(-1)! } : null;
}

// Shapes the course teaches with other fingers than the rule below would pick: C/B keeps C's fingers,
// with the 3rd finger stepping down a fret.
const TAUGHT: Record<string, (number | null)[]> = {
  x22010: [null, 3, 2, null, 1, null]
};

/**
 * Which finger goes where, low E → high E (1 = index … 4 = little; null = open or muted). A barre is
 * the 1st finger. The other notes take fingers in order: lower frets first, and on the same fret the
 * thicker string first; a note two frets above the last skips a finger (F♯m: 3rd finger at fret 4). With
 * more notes than fingers left, the last fingers lie across their fret together (B: 3rd finger across).
 */
export function fingering(frets: Frets, barre: Chord['barre'] = findBarre(frets)): (number | null)[] {
  const taught = TAUGHT[frets.map((f) => f ?? 'x').join('')];
  if (taught) return [...taught];
  const out: (number | null)[] = frets.map(() => null);
  const notes = frets
    .map((fret, string) => ({ fret, string }))
    .filter((n): n is { fret: number; string: number } => n.fret !== null && n.fret > 0);
  if (!notes.length) return out;
  let next = 1,
    base = Math.min(...notes.map((n) => n.fret));
  if (barre) {
    for (const n of notes)
      if (n.fret === barre.fret && n.string >= barre.from && n.string <= barre.to) out[n.string] = 1;
    next = 2;
    base = barre.fret;
  }
  const rest = notes.filter((n) => out[n.string] === null).sort((a, b) => a.fret - b.fret || a.string - b.string);
  for (const fret of [...new Set(rest.map((n) => n.fret))]) {
    const group = rest.filter((n) => n.fret === fret);
    const first = Math.max(next, 1 + fret - base);
    if (first + group.length - 1 <= 4) {
      group.forEach((n, k) => (out[n.string] = first + k));
      next = first + group.length;
    } else {
      const finger = Math.min(4, first); // more notes than fingers: one finger lies across them
      group.forEach((n) => (out[n.string] = finger));
      next = finger + 1;
    }
  }
  return out;
}

/**
 * The shape to play for a chord name. `stage` is the player's barre stage (0 easy, 1 mini, 2 full);
 * it only matters for barre chords. Throws on an unreadable name.
 */
export function chord(name: string, stage = 1): Chord {
  const p = parseChordName(name);
  if (!p) throw new Error(`Unknown chord "${name}"`);
  let frets: Frets | null = null;
  let voicing: BarreVoicing | null = null;

  if (p.quality === 'pow') {
    frets = OPEN_POWER[p.short];
    if (!frets) {
      const eFret = (p.pc - 4 + 12) % 12,
        aFret = (p.pc - 9 + 12) % 12;
      frets = eFret <= aFret ? shift(POWER.E, eFret) : shift(POWER.A, aFret);
    }
  } else {
    const forced = p.voicing === 'mini' || p.voicing === 'full';
    if (!forced) frets = (p.bass && SHAPES[`${p.short}/${p.bass}`]) || SHAPES[p.short];
    if (!frets) {
      let quality = p.quality as Quality,
        short = p.short;
      let m = movable(p.pc, quality, forced ? 1 : 0);
      if (!m) {
        // no movable shape for this colour: fall back to the plain major/minor chord
        quality = quality === 'm7' || quality === 'min' || quality === 'dim' ? 'min' : 'maj';
        short = p.root + SUFFIX[quality];
        if (!forced) frets = SHAPES[short];
        if (!frets) m = movable(p.pc, quality, forced ? 1 : 0);
      }
      if (!frets && m!.fret === 0) frets = m!.shape;
      if (!frets) {
        const full = shift(m!.shape, m!.fret);
        const mini = full.map((f, i) => (i < 2 ? null : f));
        voicing = p.voicing ?? BARRE_STAGES[stage] ?? 'mini';
        if (voicing === 'easy' && !EASY[short]) voicing = 'mini';
        if (voicing === 'mini' && mini.filter((f) => f !== null).length < 3) voicing = 'full';
        frets = voicing === 'easy' ? EASY[short] : voicing === 'mini' ? mini : full;
      }
    }
  }
  const shape = frets!;
  const strings = shape.map((f, i) => (f === null ? null : OPEN[i] + f)); // low E → high E
  return {
    name: p.display,
    frets: shape,
    voicing,
    barre: findBarre(shape),
    fingers: fingering(shape),
    midi: strings.filter((n): n is number => n !== null),
    strings,
    bass: 36 + p.bassPc // C2..B2
  };
}

/** One finger flat across the top `strings` strings at `fret` (the barre gym's shape), as a chord to draw. */
export function barreShape(fret: number, strings: number): Pick<Chord, 'name' | 'frets' | 'barre' | 'fingers'> {
  const first = 6 - strings; // the lowest string under the finger
  const frets: Frets = OPEN.map((_, i) => (i < first ? null : fret));
  return {
    name: `Fret ${fret}`,
    frets,
    barre: strings > 1 ? { fret, from: first, to: 5 } : null,
    fingers: frets.map((f) => (f === null ? null : 1))
  };
}

/** True when the chord changes shape with the player's barre stage. */
export function isBarreChord(name: string): boolean {
  const p = parseChordName(name);
  return !!p && !p.voicing && chord(name, 2).voicing === 'full';
}

/** MIDI note number → frequency in hertz (A4 = 69 = 440 Hz). */
export const midiToHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);
