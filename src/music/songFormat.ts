// The GuitarKnight song format: reading song text into a `Song`, and writing it back.
//
//   title: Amazing Grace
//   artist: Traditional
//   key: G
//   tempo: 80           # the real speed (beats per minute)
//   practice: 65        # a comfortable starting speed
//   time: 3/4
//   strum: Waltz        # a name from strums.ts
//   tags: hymn, melody
//   notes: shown above the song
//   Verse x2: G G C G | G G D D | G G C G | G D G G
//   ~ D4 G4:2 | ...     # optional melody for the section above (see melody.ts)
//
// Each chord is one bar; [G D] puts two chords in one bar; "|" is only for readability; "#" after
// a space starts a comment.
//
// Levels: a "level: Name" line starts a harder arrangement of the same song. It can set its own
// strum / notes / practice tempo and rewrite the sections. Levels build on each other: a level that
// writes no sections plays the previous level's, and a rewritten section with the same name and bar
// count as one in the previous level keeps that section's melody.
import { isChord } from './chords';
import { parseMelody } from './melody';
import { STRUMS, STRUM_INFO, strumNameOf } from './strums';
import type { Arrangement, BeatsPerBar, Section, Song, SongLevel, StrumSettings, StrumSlot } from './types';

/** Song-wide settings ("key: value" lines). */
export const META_KEYS = ['title', 'artist', 'key', 'tempo', 'practice', 'time', 'strum', 'tags', 'notes'];
/** Settings a level may override. */
const LEVEL_META_KEYS = ['strum', 'notes', 'practice'];

/** A song before validation: what the text (or JSON, or ChordPro) said, loosely typed. */
export interface RawSection {
  name?: string;
  repeat?: number;
  bars?: (string | string[])[];
  melody?: string;
}
export interface RawLevel {
  name?: string;
  strum?: string | StrumSlot[];
  notes?: string;
  practice?: string | number;
  practiceTempo?: number;
  sections?: RawSection[];
}
export interface RawSong {
  id?: string;
  title?: string;
  artist?: string;
  key?: string;
  tempo?: string | number;
  practice?: string | number;
  practiceTempo?: number;
  time?: string;
  timeSig?: number;
  strum?: string | StrumSlot[];
  tags?: string | string[];
  notes?: string;
  sections?: RawSection[];
  levels?: RawLevel[];
  [key: string]: unknown;
}

/** Thrown when a song has problems; `list` has one readable message per problem. */
export class SongError extends Error {
  constructor(public list: string[]) {
    super(list.join('\n'));
  }
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function normStrum(strum: RawSong['strum'], beats: BeatsPerBar, errors: string[]): StrumSettings {
  const known = STRUMS[beats] ?? STRUMS[4];
  if (typeof strum === 'string' && !known[strum]) {
    errors.push(`Unknown strum "${strum}" for ${beats}/4. Try: ${Object.keys(known).join(', ')}.`);
  }
  let pattern = typeof strum === 'string' ? known[strum] : strum;
  let name = typeof strum === 'string' ? strum : 'Custom';
  if (!pattern) {
    name = beats === 3 ? 'Waltz' : 'Folk';
    pattern = known[name];
  }
  if (pattern.length !== beats * 2) errors.push(`Strum pattern needs ${beats * 2} slots for ${beats}/4.`);
  if (name === 'Custom') name = strumNameOf(pattern, beats) ?? 'Custom';
  return { strum: pattern, strumName: name, swing: !!STRUM_INFO[name]?.swing };
}

/**
 * Validates sections. `base` = the previous level's sections, so a rewritten section can keep its
 * melody; `block` = where these sections are written (0 = basic song, n = level n).
 */
function normSections(
  list: RawSection[] | undefined,
  beats: number,
  errors: string[],
  where = '',
  base: Section[] = [],
  block = 0
): Section[] {
  return (list ?? []).map((raw, i) => {
    const bars = (raw.bars ?? []).map((b) => (Array.isArray(b) ? b : [b]).map(String));
    const label = where + (raw.name ?? `section ${i + 1}`);
    bars.flat().forEach((c) => {
      if (!isChord(c)) errors.push(`Unknown chord "${c}" in ${label}.`);
    });
    if (!bars.length) errors.push(`Section "${label}" has no bars.`);

    const section: Section = {
      name: String(raw.name ?? `Part ${i + 1}`),
      bars,
      repeat: Math.max(1, Number(raw.repeat ?? 1) || 1),
      block,
      index: i
    };
    const own = String(raw.melody ?? '').trim();
    const inherited = own
      ? undefined
      : base.find((b) => b.melody && b.name === section.name && b.bars.length === bars.length);
    const melody = own || inherited?.melody;
    if (melody) {
      section.melody = melody;
      section.melodySrc = own ? { block, index: i } : inherited!.melodySrc;
      if (beats === 3 || beats === 4) errors.push(...parseMelody(melody, beats, label, bars.length).errors);
    }
    return section;
  });
}

/** Validates a raw song and fills in defaults. Throws SongError listing every problem. */
export function normalizeSong(raw: RawSong): Song {
  const errors: string[] = [];
  const title = String(raw.title ?? '').trim();
  if (!title) errors.push('Missing title.');
  const beats = Number(String(raw.time ?? raw.timeSig ?? 4).split('/')[0]) as BeatsPerBar;
  if (beats !== 3 && beats !== 4) errors.push(`Time signature must be 3/4 or 4/4 (got "${raw.time}").`);
  const tempo = Math.round(Number(raw.tempo ?? 90));
  if (!(tempo >= 40 && tempo <= 220)) errors.push(`Tempo should be 40–220 BPM (got "${raw.tempo}").`);

  const strum = normStrum(raw.strum, beats, errors);
  const sections = normSections(raw.sections, beats, errors);
  if (!sections.length) errors.push('No sections with chords found.');

  let previous = sections;
  const levels = (raw.levels ?? []).map((lv, i): SongLevel => {
    const name = String(lv.name ?? '').trim() || `Level ${i + 2}`;
    const level: SongLevel = { name };
    if (lv.strum != null && lv.strum !== '') Object.assign(level, normStrum(lv.strum, beats, errors));
    if (lv.notes) level.notes = String(lv.notes);
    const practice = Math.round(Number(lv.practice ?? lv.practiceTempo));
    if (practice > 0) level.practiceTempo = practice;
    if (lv.sections?.length) {
      level.sections = normSections(lv.sections, beats, errors, `${name} › `, previous, i + 1);
      previous = level.sections;
    }
    return level;
  });

  if (errors.length) throw new SongError(errors);
  return {
    id: raw.id ?? slug(`${title}-${raw.artist ?? ''}`),
    title,
    artist: String(raw.artist ?? '').trim(),
    key: String(raw.key ?? '').trim(),
    tempo,
    practiceTempo: Math.round(Number(raw.practice ?? raw.practiceTempo ?? Math.max(50, tempo - 20))),
    timeSig: beats,
    ...strum,
    tags: Array.isArray(raw.tags)
      ? raw.tags
      : String(raw.tags ?? '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
    notes: String(raw.notes ?? ''),
    sections,
    levels
  };
}

/**
 * The song as played at one level: 0 = the basic song, 1+ = song.levels[level - 1] laid over it.
 * A level without sections of its own plays the nearest lower level's sections.
 */
export function arrangement(song: Song, level = 0): Arrangement {
  const lv = level > 0 ? song.levels?.[level - 1] : undefined;
  if (!lv) return { ...song, level: 0, levelName: 'Basic' };
  let sections = song.sections;
  for (let i = 0; i < level; i++) if (song.levels[i].sections) sections = song.levels[i].sections!;
  return { ...song, ...lv, sections, level, levelName: lv.name } as Arrangement;
}

/** How many levels a song has, counting the basic one. */
export const levelCount = (song: Song): number => 1 + (song.levels?.length ?? 0);

/** A level's star label: level 0 = ★, level 1 = ★★, ... */
export const stars = (level: number): string => '★'.repeat(level + 1);

/** "G [C D] G" → [['G'], ['C', 'D'], ['G']] */
function parseBars(text: string): string[][] {
  const bars: string[][] = [];
  const re = /\[([^\]]+)\]|([^\s|[\]]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) bars.push(m[1] ? m[1].trim().split(/\s+/) : [m[2]]);
  return bars;
}

/** Strips a "# comment" (after a space or at the start) and surrounding spaces. */
export const stripComment = (line: string): string => line.replace(/(^|\s)#.*$/, '').trim();

/** Reads song text. Throws SongError listing every problem. */
export function textToSong(text: string): Song {
  const raw: RawSong & { sections: RawSection[]; levels: RawLevel[] } = { sections: [], levels: [] };
  let current: { sections: RawSection[]; [key: string]: unknown } = raw; // the basic song, or the level being read
  for (const rawLine of text.split(/\r?\n/)) {
    const line = stripComment(rawLine);
    if (!line) continue;
    if (line.startsWith('~')) {
      const last = current.sections.at(-1);
      if (last) last.melody = ((last.melody ?? '') + ' | ' + line.slice(1)).replace(/^\s*\|\s*/, '');
      continue;
    }
    const m = /^([^:]+):\s*(.*)$/.exec(line);
    if (!m) continue;
    const key = m[1].trim(),
      value = m[2].trim(),
      lower = key.toLowerCase();
    if (lower === 'level') {
      current = { name: value, sections: [] };
      raw.levels.push(current as RawLevel);
    } else if (META_KEYS.includes(lower)) {
      (current !== raw && LEVEL_META_KEYS.includes(lower) ? current : raw)[lower] = value;
    } else {
      const repeat = /^(.*?)\s*[x×](\d+)$/i.exec(key);
      current.sections.push({
        name: repeat ? repeat[1] : key,
        repeat: repeat ? Number(repeat[2]) : 1,
        bars: parseBars(value)
      });
    }
  }
  return normalizeSong(raw);
}

/** Chord bars back to text, four bars between each "|". */
export function barsToText(bars: string[][]): string {
  const cells = bars.map((b) => (b.length > 1 ? `[${b.join(' ')}]` : b[0]));
  const groups: string[] = [];
  for (let i = 0; i < cells.length; i += 4) groups.push(cells.slice(i, i + 4).join(' '));
  return groups.join(' | ');
}

function sectionLines(sections: Section[], block: number): string[] {
  const lines: string[] = [];
  for (const section of sections) {
    lines.push(`${section.name}${section.repeat > 1 ? ` x${section.repeat}` : ''}: ${barsToText(section.bars)}`);
    // write the melody only where it is written; an inherited melody comes from the level below
    if (section.melody && (!section.melodySrc || section.melodySrc.block === block)) lines.push(`~ ${section.melody}`);
  }
  return lines;
}

/** A song back to text. textToSong(songToText(song)) gives the same song. */
export function songToText(song: Song): string {
  const lines = [`title: ${song.title}`];
  if (song.artist) lines.push(`artist: ${song.artist}`);
  if (song.key) lines.push(`key: ${song.key}`);
  lines.push(
    `tempo: ${song.tempo}`,
    `practice: ${song.practiceTempo}`,
    `time: ${song.timeSig}/4`,
    `strum: ${strumNameOf(song.strum, song.timeSig, song.strumName) ?? 'Folk'}`
  );
  if (song.tags.length) lines.push(`tags: ${song.tags.join(', ')}`);
  if (song.notes) lines.push(`notes: ${song.notes}`);
  lines.push('', ...sectionLines(song.sections, 0));
  (song.levels ?? []).forEach((lv, i) => {
    lines.push('', `level: ${lv.name}`);
    if (lv.strum) lines.push(`strum: ${strumNameOf(lv.strum, song.timeSig, lv.strumName) ?? 'Folk'}`);
    if (lv.practiceTempo) lines.push(`practice: ${lv.practiceTempo}`);
    if (lv.notes) lines.push(`notes: ${lv.notes}`);
    if (lv.sections) lines.push(...sectionLines(lv.sections, i + 1));
  });
  return lines.join('\n');
}
