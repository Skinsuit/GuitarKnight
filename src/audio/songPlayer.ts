// Plays a song with a backing band: drums, bass, strummed guitar, melody and click, each switchable.
//
// Timing: the song is cut into eighth-note "steps" (2 per beat, 3 or 4 beats per bar). A timer looks
// a little ahead and schedules each step's sounds on the audio clock, which keeps time steady even if
// the screen is busy. After each step is scheduled, `onStep` is called at the moment it sounds, so the
// screen can highlight the current chord, beat and note. A bar can hold one chord or several (split evenly).
import { chord, type Chord } from '../music/chords';
import { parseMelody } from '../music/melody';
import type { MelodyBar, Song } from '../music/types';
import * as synth from './synth';

/** Which band parts are playing. */
export interface Mix {
  drums: boolean;
  bass: boolean;
  guitar: boolean;
  melody: boolean;
  click: boolean;
}

/** What is sounding right now, sent to the screen on every step. */
export interface StepInfo {
  /** True during the one-bar count-in before the song starts. */
  countIn: boolean;
  /** Eighth-note step within the bar (0 … 2 × beats − 1) and the beat (0-based). */
  step: number;
  beat: number;
  /** Which section and bar is playing (undefined during the count-in). */
  section?: number;
  bar?: number;
  chord: Chord | null;
  nextChord: Chord | null;
}

/**
 * Settings are read through functions on every step, so a change (tempo, mix, loop, barre size)
 * takes effect immediately while the song plays.
 */
export interface PlayerOptions {
  getTempo: () => number;
  getMix: () => Mix;
  /** Section index to loop, or null to play the whole song once. */
  getLoop: () => number | null;
  /** With a loop: just these bars of the section, [first, last + 1) (e.g. the hardest two), or null for all. */
  getBars?: () => [number, number] | null;
  /** The player's barre stage (0 easy, 1 small, 2 full). */
  getBarre?: () => number;
  onStep: (info: StepInfo) => void;
  /** Called when the song ends by itself (not when stop() is called). */
  onEnd: () => void;
}

interface PlayBar {
  section: number;
  bar: number;
  names: string[];
  melody: MelodyBar;
}

const LOOKAHEAD_SECONDS = 0.12;
const TIMER_MS = 25;

export class SongPlayer {
  /** The audio context it plays through (shared by the whole app). */
  ctx: AudioContext | null = null;
  private readonly stepsPerBar: number;
  private readonly chordCache: Record<string, Chord> = {};
  private master: GainNode | null = null;
  private list: PlayBar[] = [];
  private barIndex = -1; // -1 = the count-in bar
  private step = 0;
  private nextTime = 0;
  private stopped = false;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(
    private readonly song: Song,
    private readonly opts: PlayerOptions
  ) {
    this.stepsPerBar = song.timeSig * 2;
  }

  /** The chord shape at the player's current barre size (looked up live, so the switch works mid-song). */
  private chordFor(name: string): Chord {
    const stage = this.opts.getBarre?.() ?? 1;
    return (this.chordCache[`${name}@${stage}`] ??= chord(name, stage));
  }

  /** Every bar to play, in order, with repeats expanded (or just the looped section, or bars of it). */
  private bars(): PlayBar[] {
    const loop = this.opts.getLoop();
    const range = loop == null ? null : (this.opts.getBars?.() ?? null);
    const sectionIndexes = loop == null ? this.song.sections.map((_, i) => i) : [loop];
    const out: PlayBar[] = [];
    for (const si of sectionIndexes) {
      const section = this.song.sections[si];
      const melody = section.melody
        ? parseMelody(section.melody, this.song.timeSig, section.name, section.bars.length).bars
        : [];
      const [from, to] = range ?? [0, section.bars.length];
      for (let r = 0; r < (range ? 1 : section.repeat); r++) {
        for (let b = Math.max(0, from); b < Math.min(to, section.bars.length); b++)
          out.push({ section: si, bar: b, names: section.bars[b], melody: melody[b] ?? [] });
      }
    }
    return out;
  }

  private chordAt(bar: PlayBar, step: number): Chord {
    return this.chordFor(bar.names[Math.floor((step * bar.names.length) / this.stepsPerBar)]);
  }

  start(): void {
    this.ctx = synth.audioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.8;
    this.master.connect(this.ctx.destination);
    this.list = this.bars();
    this.barIndex = -1;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.15;
    this.stopped = false;
    this.timer = setInterval(() => this.tick(), TIMER_MS);
  }

  stop(): void {
    this.stopped = true;
    clearInterval(this.timer);
    try {
      this.master?.disconnect(); // silences anything already scheduled
    } catch {
      /* already disconnected */
    }
  }

  /** Schedules every step that falls inside the look-ahead window. */
  private tick(): void {
    const ctx = this.ctx!,
      out = this.master!,
      steps = this.stepsPerBar;
    const beat = 60 / this.opts.getTempo();
    const stepLength = (s: number) => (this.song.swing ? (s % 2 === 0 ? (beat * 2) / 3 : beat / 3) : beat / 2);
    const waltz = this.song.timeSig === 3;

    while (this.nextTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
      const t = this.nextTime,
        s = this.step,
        countIn = this.barIndex < 0;
      const thisStep = stepLength(s);
      const mix = this.opts.getMix();
      const bar = countIn ? null : this.list[this.barIndex];
      const onBeat = s % 2 === 0;
      const current = bar ? this.chordAt(bar, s) : null;

      if (!bar || !current) {
        if (onBeat) synth.click(ctx, out, t, s === 0);
      } else {
        if (mix.drums) {
          if (s === 0 || (!waltz && s === 4)) synth.kick(ctx, out, t);
          if (waltz ? s === 2 || s === 4 : s === 2 || s === 6) synth.snare(ctx, out, t);
          synth.hat(ctx, out, t, s === steps - 1);
        }
        if (mix.bass && onBeat) {
          const note = waltz && s !== 0 ? current.bass + 7 : current.bass; // waltz: root, then the fifth
          synth.bass(ctx, out, t, note, beat * 0.9);
        }
        const slot = this.song.strum[s];
        if (mix.guitar && slot) synth.strum(ctx, out, t, current.midi, slot, current.strings);
        if (mix.melody) {
          for (const note of bar.melody) {
            const offset = note.start * 2 - s; // in steps from this one; sixteenths land half-way
            if (note.midi !== null && offset >= 0 && offset < 1)
              synth.lead(ctx, out, t + offset * thisStep, note.midi, note.beats * beat);
          }
        }
        if (mix.click && onBeat) synth.click(ctx, out, t, s === 0);
      }

      const nextBar = this.list[this.barIndex + 1] ?? (this.opts.getLoop() != null ? this.list[0] : null);
      const info: StepInfo = {
        countIn,
        step: s,
        beat: Math.floor(s / 2),
        section: bar?.section,
        bar: bar?.bar,
        chord: current,
        nextChord:
          bar && s < steps / 2 && bar.names.length > 1
            ? this.chordFor(bar.names.at(-1)!)
            : nextBar
              ? this.chordFor(nextBar.names[0])
              : null
      };
      const delayMs = Math.max(0, (t - ctx.currentTime) * 1000);
      setTimeout(() => {
        if (!this.stopped) this.opts.onStep(info);
      }, delayMs);

      this.nextTime += thisStep;
      this.step = (s + 1) % steps;
      if (this.step === 0) {
        this.barIndex++;
        if (this.barIndex >= this.list.length) {
          if (this.opts.getLoop() != null) {
            this.list = this.bars();
            this.barIndex = 0;
          } else {
            clearInterval(this.timer);
            setTimeout(
              () => {
                this.stop();
                this.opts.onEnd();
              },
              delayMs + thisStep * 1000
            );
            return;
          }
        }
      }
    }
  }
}
