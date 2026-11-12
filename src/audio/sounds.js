import { midiToHz } from './chords.js';

let noiseBuf;
function noise(ctx) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; return s;
}

function env(ctx, t, peak, decay) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.001, t + decay);
  return g;
}

export function kick(ctx, out, t) {
  const o = ctx.createOscillator(), g = env(ctx, t, 0.9, 0.35);
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.4);
}

export function snare(ctx, out, t) {
  const n = noise(ctx), hp = ctx.createBiquadFilter(), g = env(ctx, t, 0.4, 0.18);
  hp.type = 'highpass'; hp.frequency.value = 1500;
  n.connect(hp).connect(g).connect(out); n.start(t); n.stop(t + 0.2);
}

export function hat(ctx, out, t, open = false) {
  const n = noise(ctx), hp = ctx.createBiquadFilter(), g = env(ctx, t, 0.12, open ? 0.2 : 0.05);
  hp.type = 'highpass'; hp.frequency.value = 7000;
  n.connect(hp).connect(g).connect(out); n.start(t); n.stop(t + 0.25);
}

export function bass(ctx, out, t, midi, dur) {
  const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = env(ctx, t, 0.35, dur);
  o.type = 'sawtooth'; o.frequency.value = midiToHz(midi);
  lp.type = 'lowpass'; lp.frequency.value = 500;
  o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
}

// Strummed chord: downstrokes low→high, upstrokes hit the top strings high→low, softer.
export function strum(ctx, out, t, midiNotes, dir = 'D') {
  const notes = dir === 'D' ? midiNotes : [...midiNotes].reverse().slice(0, 4);
  const vol = dir === 'D' ? 0.1 : 0.065;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(out);
  notes.forEach((m, i) => {
    const st = t + i * 0.012;
    const o = ctx.createOscillator(), g = env(ctx, st, vol, 1.0);
    o.type = 'sawtooth'; o.frequency.value = midiToHz(m);
    o.connect(g).connect(lp); o.start(st); o.stop(st + 1.05);
  });
}

export function click(ctx, out, t, accent) {
  const o = ctx.createOscillator(), g = env(ctx, t, 0.5, 0.05);
  o.frequency.value = accent ? 1500 : 1000;
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.06);
}
