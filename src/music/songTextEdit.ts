// Editing song text in place: find where each section is written and rewrite just those lines,
// leaving everything else (comments, spacing, other sections) untouched. Used by the notation editor.
import { barsToText, META_KEYS, stripComment } from './songFormat';

/** Where one section is written: its header line, and the "~" melody lines under it. */
export interface SectionLines {
  header: number;
  melodyLines: number[];
}

/** Locates every section: blocks[0] = the basic song, blocks[n] = level n. Follows textToSong's rules. */
export function songBlocks(text: string): { lines: string[]; blocks: SectionLines[][] } {
  const lines = text.split(/\r?\n/);
  const blocks: SectionLines[][] = [[]];
  lines.forEach((rawLine, lineIndex) => {
    const line = stripComment(rawLine);
    if (!line) return;
    const current = blocks.at(-1)!;
    if (line.startsWith('~')) {
      current.at(-1)?.melodyLines.push(lineIndex);
      return;
    }
    const m = /^([^:]+):\s*(.*)$/.exec(line);
    if (!m) return;
    const key = m[1].trim().toLowerCase();
    if (key === 'level') blocks.push([]);
    else if (!META_KEYS.includes(key)) current.push({ header: lineIndex, melodyLines: [] });
  });
  return { lines, blocks };
}

/**
 * Rewrites one section's chords and/or melody.
 * bars: new chord bars (undefined = keep). melody: new melody text ('' = remove, undefined = keep).
 */
export function rewriteSection(
  text: string,
  block: number,
  index: number,
  { bars, melody }: { bars?: string[][]; melody?: string } = {}
): string {
  const { lines, blocks } = songBlocks(text);
  const section = blocks[block]?.[index];
  if (!section) return text;

  if (bars) {
    const m = /^(\s*)([^:]+):/.exec(lines[section.header])!;
    lines[section.header] = `${m[1]}${m[2].trim()}: ${barsToText(bars)}`;
  }
  if (melody === undefined) return lines.join('\n');

  const oldMelody = new Set(section.melodyLines);
  const out: string[] = [];
  lines.forEach((line, i) => {
    if (!oldMelody.has(i)) out.push(line);
    if (i === section.header && melody) out.push(`~ ${melody}`);
  });
  return out.join('\n');
}
