import { chord } from './chords.js';
import { parseMelody } from '../songs/format.js';
import * as snd from './sounds.js';

// Plays a song: 2 eighth-note steps per beat, 3 or 4 beats per bar.
// A bar can hold one chord or several (split evenly across the bar).
// Calls onStep({ countIn, step, beat, section, bar, chord, nextChord }) in time with the audio.
export class SongPlayer {
  constructor(song, opts) {
    this.song = song;
    this.opts = opts; // { getTempo, getMix, getLoop, getBarre?, onStep, onEnd }
    this.steps = song.timeSig * 2;
    this.cache = {};
  }

  ch(name) {
    const stage = this.opts.getBarre?.() ?? 1;
    return (this.cache[`${name}@${stage}`] ??= chord(name, stage));
  }

  bars() {
    const loop = this.opts.getLoop();
    const idx = loop == null ? this.song.sections.map((_, i) => i) : [loop];
    const out = [];
    idx.forEach((si) => {
      const s = this.song.sections[si];
      const mel = s.melody ? parseMelody(s.melody, this.song.timeSig, s.name, s.bars.length).bars : [];
      for (let r = 0; r < s.repeat; r++)
        s.bars.forEach((names, b) => out.push({ section: si, bar: b, names, melody: mel[b] ?? [] }));
    });
    return out;
  }

  chordAt(bar, step) {
    return this.ch(bar.names[Math.floor((step * bar.names.length) / this.steps)]); // looked up live, so the barre switch works mid-song
  }

  start() {
    this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    this.ctx.resume();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.8;
    this.master.connect(this.ctx.destination);
    this.list = this.bars();
    this.barIdx = -1; // count-in bar
    this.step = 0;
    this.next = this.ctx.currentTime + 0.15;
    this.stopped = false;
    this.timer = setInterval(() => this.tick(), 25);
  }

  stop() {
    this.stopped = true;
    clearInterval(this.timer);
    try { this.master?.disconnect(); } catch {}
  }

  tick() {
    const { ctx, steps } = this;
    const beat = 60 / this.opts.getTempo();
    const durOf = (st) => (this.song.swing ? (st % 2 === 0 ? beat * 2 / 3 : beat / 3) : beat / 2);
    let stepDur = durOf(this.step);
    const three = this.song.timeSig === 3;
    while (this.next < ctx.currentTime + 0.12) {
      const t = this.next, s = this.step, countIn = this.barIdx < 0;
      stepDur = durOf(s);
      const mix = this.opts.getMix();
      const bar = countIn ? null : this.list[this.barIdx];
      const onBeat = s % 2 === 0;
      const c = bar && this.chordAt(bar, s);

      if (countIn) {
        if (onBeat) snd.click(ctx, this.master, t, s === 0);
      } else {
        if (mix.drums) {
          if (s === 0 || (!three && s === 4)) snd.kick(ctx, this.master, t);
          if (three ? s === 2 || s === 4 : s === 2 || s === 6) snd.snare(ctx, this.master, t);
          snd.hat(ctx, this.master, t, s === steps - 1);
        }
        if (mix.bass && onBeat) {
          const note = three && s !== 0 ? c.bass + 7 : c.bass; // waltz: root, then fifth
          snd.bass(ctx, this.master, t, note, beat * 0.9);
        }
        const dir = this.song.strum[s];
        if (mix.guitar && dir) snd.strum(ctx, this.master, t, c.midi, dir, c.strings);
        if (mix.melody)
          bar.melody.forEach((n) => {
            const at = n.start * 2 - s; // in steps from this step; sixteenths land half-way
            if (n.midi !== null && at >= 0 && at < 1) snd.lead(ctx, this.master, t + at * stepDur, n.midi, n.beats * beat);
          });
        if (mix.click && onBeat) snd.click(ctx, this.master, t, s === 0);
      }

      const nextBar = this.list[this.barIdx + 1] ?? (this.opts.getLoop() != null ? this.list[0] : null);
      const info = {
        countIn, step: s, beat: Math.floor(s / 2),
        section: bar?.section, bar: bar?.bar, chord: c,
        nextChord: bar && s < steps / 2 && bar.names.length > 1 ? this.ch(bar.names.at(-1)) : nextBar ? this.ch(nextBar.names[0]) : null
      };
      const delay = Math.max(0, (t - ctx.currentTime) * 1000);
      setTimeout(() => { if (!this.stopped) this.opts.onStep(info); }, delay);

      this.next += stepDur;
      this.step = (s + 1) % steps;
      if (this.step === 0) {
        this.barIdx++;
        if (this.barIdx >= this.list.length) {
          if (this.opts.getLoop() != null) { this.list = this.bars(); this.barIdx = 0; }
          else {
            clearInterval(this.timer);
            setTimeout(() => { this.stop(); this.opts.onEnd(); }, delay + stepDur * 1000);
            return;
          }
        }
      }
    }
  }
}
