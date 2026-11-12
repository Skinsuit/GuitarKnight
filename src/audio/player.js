import { chord } from './chords.js';
import * as snd from './sounds.js';

// Plays a song chart: 8 eighth-note steps per 4/4 bar.
// Calls onStep({ section, bar, step, chord, countIn }) in time with the audio.
export class SongPlayer {
  constructor(song, opts) {
    this.song = song;
    this.opts = opts; // { getTempo, getMix, getLoop, onStep, onEnd }
    this.ctx = null;
  }

  // Flatten the song (or one looped section) into a list of bars.
  bars() {
    const loop = this.opts.getLoop();
    const sections = loop == null ? this.song.sections : [this.song.sections[loop]];
    const out = [];
    sections.forEach((s) => {
      const si = this.song.sections.indexOf(s);
      for (let r = 0; r < (s.repeat ?? 1); r++)
        s.bars.forEach((c, b) => out.push({ section: si, bar: b, chord: chord(c) }));
    });
    return out;
  }

  start() {
    this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    this.ctx.resume();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.8;
    this.master.connect(this.ctx.destination);
    this.list = this.bars();
    this.barIdx = -1;          // -1 = count-in bar
    this.step = 0;
    this.next = this.ctx.currentTime + 0.15;
    this.timer = setInterval(() => this.tick(), 25);
  }

  stop() {
    clearInterval(this.timer);
    try { this.master?.disconnect(); } catch {}
  }

  tick() {
    const { ctx } = this;
    const stepDur = 60 / this.opts.getTempo() / 2;
    while (this.next < ctx.currentTime + 0.12) {
      const t = this.next, s = this.step, countIn = this.barIdx < 0;
      const mix = this.opts.getMix();
      const bar = countIn ? null : this.list[this.barIdx];
      const beatStart = s % 2 === 0;

      if (countIn) {
        if (beatStart) snd.click(ctx, this.master, t, s === 0);
      } else {
        if (mix.drums) {
          if (s === 0 || s === 4) snd.kick(ctx, this.master, t);
          if (s === 2 || s === 6) snd.snare(ctx, this.master, t);
          snd.hat(ctx, this.master, t, s === 7);
        }
        if (mix.bass && beatStart) snd.bass(ctx, this.master, t, bar.chord.bass, stepDur * 1.8);
        const dir = this.song.strum[s];
        if (mix.guitar && dir) snd.strum(ctx, this.master, t, bar.chord.midi, dir);
        if (mix.click && beatStart) snd.click(ctx, this.master, t, s === 0);
      }

      const info = { countIn, step: s, beat: Math.floor(s / 2),
        section: bar?.section, bar: bar?.bar, chord: bar?.chord,
        nextChord: this.list[this.barIdx + 1]?.chord ?? (this.opts.getLoop() != null ? this.list[0].chord : null) };
      const delay = Math.max(0, (t - ctx.currentTime) * 1000);
      setTimeout(() => this.opts.onStep(info), delay);

      this.next += stepDur;
      this.step = (s + 1) % 8;
      if (this.step === 0) {
        this.barIdx++;
        if (this.barIdx >= this.list.length) {
          if (this.opts.getLoop() != null) { this.list = this.bars(); this.barIdx = 0; }
          else { setTimeout(() => this.opts.onEnd(), delay + stepDur * 1000); this.stop(); return; }
        }
      }
    }
  }
}
