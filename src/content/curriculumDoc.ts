// Writes CURRICULUM.md, a readable outline of the whole course, from the curriculum and song files.
// The file is generated: edit the content, then run `npm run docs`. A unit test fails if it is out of date.
import { parseChordName, BARRE_LABEL } from '../music/chords';
import { arrangement, levelCount, stars } from '../music/songFormat';
import { CHARACTERS, SONG_COMPANIONS, SPARE_CHARACTERS } from '../rewards/characters';
import { KNIGHT_GEAR, KNIGHT_RANKS, SLOTS, itemFor } from '../rewards/knight';
import { HERO_KINDS, PROFESSIONS } from '../rewards/heroes';
import { ALL_LESSONS, UNITS, WORLDS, WORLD_ORDER, type Step } from './curriculum';
import { library } from './songs';
import { SKILL_MAP } from './skillMap';

const chordLabel = (name: string): string => {
  const p = parseChordName(name);
  if (!p) return name;
  return p.voicing ? `${p.display} (${BARRE_LABEL[p.voicing]})` : p.display;
};

const PART_EMOJI: Record<string, string> = { watch: '👀', help: '🤝', alone: '🎸', song: '🎵', mix: '🔀', ear: '👂' };

/** One step as one line of the outline, with its part of the lesson pattern. */
function stepLine(s: Step): string {
  return (s.part ? `${PART_EMOJI[s.part]} ` : '') + stepText(s);
}

function stepText(s: Step): string {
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
      return `Song: ${s.song}${lvl(s.level)} (${s.mode}${extras ? `, ${extras}` : ''}) @ ${s.bpm}${s.loop != null ? ` (loop section ${s.loop + 1}${s.bars ? `, bars ${s.bars[0] + 1}–${s.bars[1]}` : ''})` : ''}${goal}`;
    }
  }
}

export function buildCurriculumDoc(): string {
  const out = ['# GuitarKnight Curriculum', ''];
  out.push(
    `_${WORLD_ORDER.filter((w) => w !== 'bonus').length} worlds and the Christmas Recital: ${UNITS.length} units, ${ALL_LESSONS.length} lessons (10–15 min each), each unit ending in a checkpoint. Nothing is locked: any lesson can be skipped, and passing a checkpoint completes the whole unit._`,
    '',
    `**The knight.** Each player names a knight, who starts as a ${KNIGHT_RANKS[0].title.toLowerCase()} and earns his gear by skills: ${KNIGHT_GEAR.length} items in ${SLOTS.length} slots (${SLOTS.map((s) => `${s.name.toLowerCase()}: ${s.skill}`).join('; ')}). An item is earned the first time its lesson's 🎸 on-your-own part is played clean at its tempo (marked 🛡️ below), and a checkpoint earns all of its unit's items. Each world's checkpoint also brings a new rank: ${KNIGHT_RANKS.map((r) => r.title).join(' → ')}.`,
    '',
    `**Five heroes.** Instead of the knight a player can be ${PROFESSIONS.slice(1)
      .map((k) => `a ${HERO_KINDS[k].name.toLowerCase()} (${HERO_KINDS[k].ranks[0]} → ${HERO_KINDS[k].ranks[8]})`)
      .join(
        ', '
      )}: the same lessons earn their own gear in the same slots. Each hero keeps his own quest, gear and rank, so a player can switch and come back; skills belong to the player, so a lesson whose skills are already learned runs as a quick replay (only its 🎸 on-your-own part), which also counts as a review. The gear named below is the knight's.`,
    '',
    '**Companions.** Mastering a song in its practice room completes its character, who joins the hero’s party. Up to three walk with him on the map; the rest wait at his home, where the player swaps them. When a song is due for review, its companion sits down and asks to play it, and playing it brings it back in step. Another hero recruits a mastered song’s companion with one clean play-through.',
    '',
    '**One new thing per lesson, always in the same pattern:** 👀 watch and listen → 🤝 play with help (the app plays along) → 🎸 play on your own → 🎵 use it straight away in a real song. Some lessons add 🔀 mix it up (the new chord with an older one) or 👂 by ear (the Echo game). Song lessons loop the song’s two hardest bars before the whole song and a performance.',
    '',
    '**Checkpoints** test the skills for real: every part must be rated clean at the tempo shown.',
    '',
    "**The barre ladder** — barre strength is built a minute at a time from world 4 (finger gym lessons): two strings high up the neck, then more strings, then lower frets. Every barre chord comes in three sizes (easy shape → small shape → full barre) chosen with the player's Barre switch, so the full barre in the castle is one more small step.",
    '',
    '**Skills.** Every lesson step practices named skills (a chord change, a strum, notes on a string, an ear-game level, a barre gym, a song or tune), listed under each lesson below as the skills it teaches for the first time. After each step the player rates it — clean, a few slips, or had to stop — and a skill counts as learned when its target (for example 30 clean changes a minute) is met on more than one day. Each skill has a review date that moves further out as it sticks, and the tempo adapts: up a step after 3 clean runs in a row, down a step after a stop.',
    '',
    'The **daily plan** on the Quest screen fits a warm-up (skills that are due or shaky, mixed by kind, at each skill’s working tempo, plus a minute of barre gym), extra practice on new skills that are not yet at their target, the next lesson and a song into the player’s daily minutes. A **placement check** lets a player who already plays skip what they know (📍).',
    '',
    `Every song also has a **🏅 Practice room** (Songs tab): challenges made from the song — learn the chords, learn the tune, song quiz, tempo ladder, echo the tune, jump in, from memory, duet, each harder level, and a performance with applause. Each challenge builds that song's character; finishing them all masters the song, puts the character in the player's 🏆 trophy room, and sends it to the hero as a companion. Songs with a companion of their own: ${library
      .filter((song) => SONG_COMPANIONS[song.id])
      .map((song) => `${song.title} (${CHARACTERS[SONG_COMPANIONS[song.id]].name})`)
      .join(
        ', '
      )}. Until theirs are drawn, the other songs build the Minstrel (the Snowman for a carol), as do a player's own songs; for these the player can pick the ${SPARE_CHARACTERS.map(
      (k) => CHARACTERS[k].name
    )
      .join(', ')
      .replace(/, (?!.*, )/, ' or ')} instead.`,
    '',
    'Source of truth: `src/content/curriculum/` and `src/content/songs/`. This file is generated — run `npm run docs` after editing.',
    ''
  );

  let worldNumber = 0;
  UNITS.forEach((unit) => {
    const festival = unit.world === 'bonus';
    const n = festival ? 'F' : String(++worldNumber);
    out.push(
      `# ${unit.emoji} ${festival ? WORLDS.bonus.name : `World ${n}`}: ${unit.title}`,
      '',
      `_${unit.about}_`,
      ''
    );
    unit.lessons.forEach((lesson, li) => {
      const teaches = (SKILL_MAP.lessons.get(lesson.id)?.teaches ?? []).map((id) => SKILL_MAP.skills.get(id)!.name);
      out.push(`### ${n}.${li + 1} ${lesson.title}`);
      if (teaches.length) out.push(`_New skills: ${teaches.join(', ')}_`, '');
      const gear = itemFor(lesson.id);
      if (gear)
        out.push(
          `🛡️ Earns the knight's ${gear.name.toLowerCase().replace(/^(a|the) /, '')} (${gear.slot}, level ${gear.level})`,
          ''
        );
      out.push(...lesson.steps.map((s) => `- ${stepLine(s)}`), '');
    });
    out.push('**Checkpoint**', ...unit.test.map((s) => `- ${stepLine(s)}`), '');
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
