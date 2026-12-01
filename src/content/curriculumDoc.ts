// Writes CURRICULUM.md, a readable outline of the whole course, from the curriculum and song files.
// The file is generated: edit the content, then run `npm run docs`. A unit test fails if it is out of date.
import { parseChordName, BARRE_LABEL } from '../music/chords';
import { arrangement, levelCount, stars } from '../music/songFormat';
import { BUILDS, PARTS_PER_BUILD } from '../rewards/builds';
import { CHARACTERS } from '../rewards/characters';
import { ALL_LESSONS, STAGES, UNITS, type StageId, type Step } from './curriculum';
import { library } from './songs';
import { SKILL_MAP } from './skillMap';

const chordLabel = (name: string): string => {
  const p = parseChordName(name);
  if (!p) return name;
  return p.voicing ? `${p.display} (${BARRE_LABEL[p.voicing]})` : p.display;
};

/** One step as one line of the outline. */
function stepLine(s: Step): string {
  const goal = s.type !== 'echo' && s.goal != null ? ` — 🎯 ${s.goal}` : '';
  const lvl = (level?: number) => (level ? ` ${stars(level)}` : '');
  switch (s.type) {
    case 'tune':
      return 'Tune up';
    case 'tip':
      return `Tip — ${s.title}: ${s.text}`;
    case 'rhythm':
      return `Strum: ${s.pattern} on ${s.chord ?? 'Em'} @ ${s.bpm} BPM${s.timeSig === 3 ? ' (3/4)' : ''}${goal}`;
    case 'change':
      return `Chord changes: ${s.chords.map(chordLabel).join(' ↔ ')} every ${s.beats} beats @ ${s.bpm}${goal}`;
    case 'echo':
      return s.song
        ? `Echo: phrases from ${s.song}${lvl(s.songLevel)} — ${s.goal} perfect rounds`
        : `Echo level ${s.level + 1} — ${s.goal} perfect rounds`;
    case 'quiz':
      return `Quiz: ${s.song}${lvl(s.level)} — ${s.pass} of 6 right`;
    case 'ladder':
      return `Tempo ladder: ${s.song}${lvl(s.level)} (${s.mode ?? 'chords'}${s.loop != null ? `, section ${s.loop + 1}` : ''}) @ ${s.rungs.join(' → ')}${goal}`;
    case 'gym':
      return `Finger gym: one finger across ${s.strings} string${s.strings === 1 ? '' : 's'} at fret ${s.fret} — ring check, then squeeze & rest${goal}`;
    case 'song': {
      const extras = [s.memory && 'from memory', s.jump && 'jump in', s.stage && 'performance']
        .filter(Boolean)
        .join(', ');
      return `Song: ${s.song}${lvl(s.level)} (${s.mode}${extras ? `, ${extras}` : ''}) @ ${s.bpm}${s.loop != null ? ` (loop section ${s.loop + 1})` : ''}${goal}`;
    }
  }
}

export function buildCurriculumDoc(): string {
  const out = ['# GuitarKnight Curriculum', ''];
  out.push(
    `_${UNITS.length} units, ${ALL_LESSONS.length} lessons (10–15 min each), each unit ending in a test. Nothing is locked: any lesson can be skipped, and passing a unit test completes the whole unit. Each finished lesson adds one part to the player's chosen build (${Object.values(
      BUILDS
    )
      .map((b) => b.name.toLowerCase())
      .join(
        ', '
      )}; ${PARTS_PER_BUILD} parts each). Skipped lessons earn no part; passing a test awards parts for every lesson it completes._`,
    '',
    'Three threads run through it:',
    '',
    '- **Song quests** — lessons built around one song: the chord changes that song really uses are drilled first (easiest to hardest), then its strum, each part on a loop, and the whole song.',
    '- **Song levels** — many songs have ★★ / ★★★ arrangements with richer chords (sevenths, sus, add9, slash chords) or picking. The Knight stage returns to songs from the Squire stage at a higher level.',
    "- **Finger gym & the barre ladder** — barre strength is built a minute at a time from unit 4: two strings high up the neck, then more strings, then lower frets. Every barre chord comes in three sizes (easy shape → small shape → full barre) chosen with the player's Barre switch, so the full barre in the last unit is one more small step.",
    '',
    '**Skills.** Every lesson step practises named skills (a chord change, a strum, notes on a string, an ear-game level, a barre gym, a song or tune), listed under each lesson below as the skills it teaches for the first time. After each step the player rates it — clean, a few slips, or had to stop — and a skill counts as learned when its target (for example 30 clean changes a minute) is met on more than one day. Each skill has a review date that moves further out as it sticks, and the tempo adapts: up a step after 3 clean runs in a row, down a step after a stop.',
    '',
    'The **warm-up review** on the Quest screen is built from skills that are due or shaky, mixed by kind, at each skill’s working tempo, plus a minute of barre gym once the player has reached it. A **placement check** lets a player who already plays skip what they know (📍).',
    '',
    `Every song also has a **🏅 Practice room** (Songs tab): challenges made from the song — learn the chords, learn the tune, song quiz, tempo ladder, echo the tune, jump in, from memory, duet, each harder level, and a performance with applause. Each challenge builds that song's character (${Object.values(
      CHARACTERS
    )
      .map((c) => c.name.toLowerCase())
      .join(', ')}); finishing them all masters the song and puts the character in the player's 🏆 trophy room.`,
    '',
    'Source of truth: `src/content/curriculum/` and `src/content/songs/`. This file is generated — run `npm run docs` after editing.',
    ''
  );

  let stage: StageId | null = null;
  UNITS.forEach((unit, ui) => {
    if (unit.stage !== stage) {
      stage = unit.stage;
      out.push(`# ${STAGES[stage].emoji} ${STAGES[stage].title} stage`, '', `_${STAGES[stage].about}_`, '');
    }
    out.push(`## Unit ${ui + 1}: ${unit.title} ${unit.emoji}`, '', unit.about, '');
    unit.lessons.forEach((lesson, li) => {
      const teaches = (SKILL_MAP.lessons.get(lesson.id)?.teaches ?? []).map((id) => SKILL_MAP.skills.get(id)!.name);
      out.push(`### ${ui + 1}.${li + 1} ${lesson.title}`);
      if (teaches.length) out.push(`_New skills: ${teaches.join(', ')}_`, '');
      out.push(...lesson.steps.map((s) => `- ${stepLine(s)}`), '');
    });
    out.push('**Unit test**', ...unit.test.map((s) => `- ${stepLine(s)}`), '');
  });

  out.push('# Song levels', '', '| Song | ★ | ★★ | ★★★ |', '|---|---|---|---|');
  for (const song of library.filter((s) => s.levels.length)) {
    const cell = (level: number) => {
      if (level >= levelCount(song)) return '';
      const a = arrangement(song, level);
      return `${a.levelName} — ${a.strumName}; ${[...new Set(a.sections.flatMap((x) => x.bars.flat()).map(chordLabel))].join(' ')}`;
    };
    out.push(`| ${song.title} | ${cell(0)} | ${cell(1)} | ${cell(2)} |`);
  }
  return out.join('\n') + '\n';
}
