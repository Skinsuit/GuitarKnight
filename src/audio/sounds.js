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

// Strummed chord. dir: D = down (low→high), U = up (top strings, softer),
// M = palm-muted down (low strings, short), X = chuck (percussive muted slap).
export function strum(ctx, out, t, midiNotes, dir = 'D', strings = null) {
  if (dir === 'B' || /^[1-6]$/.test(dir)) {
    const m = dir === 'B' ? midiNotes[0] : strings?.[6 - Number(dir)];
    if (m == null) return;
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = env(ctx, t, 0.16, 1.3);
    o.type = 'sawtooth'; o.frequency.value = midiToHz(m);
    lp.type = 'lowpass'; lp.frequency.value = 1800;
    o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + 1.35);
    return;
  }
  if (dir === 'X') {
    const n = noise(ctx), bp = ctx.createBiquadFilter(), g = env(ctx, t, 0.35, 0.06);
    bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8;
    n.connect(bp).connect(g).connect(out); n.start(t); n.stop(t + 0.08);
    return;
  }
  const muted = dir === 'M';
  const notes = dir === 'U' ? [...midiNotes].reverse().slice(0, 4) : muted ? midiNotes.slice(0, 3) : midiNotes;
  const vol = dir === 'U' ? 0.065 : muted ? 0.13 : 0.1;
  const decay = muted ? 0.13 : 1.0;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = muted ? 900 : 2400; lp.connect(out);
  notes.forEach((m, i) => {
    const st = t + i * (muted ? 0.006 : 0.012);
    const o = ctx.createOscillator(), g = env(ctx, st, vol, decay);
    o.type = 'sawtooth'; o.frequency.value = midiToHz(m);
    o.connect(g).connect(lp); o.start(st); o.stop(st + decay + 0.05);
  });
}

export function click(ctx, out, t, accent) {
  const o = ctx.createOscillator(), g = env(ctx, t, 0.5, 0.05);
  o.frequency.value = accent ? 1500 : 1000;
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.06);
}

// Melody voice: soft flute-like tone with a little vibrato, sitting above the band.
export function lead(ctx, out, t, midi, dur) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
  const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
  o.type = 'triangle'; o2.type = 'sine';
  o.frequency.value = midiToHz(midi); o2.frequency.value = midiToHz(midi + 12);
  lfo.frequency.value = 5.5; lfoGain.gain.value = 3;
  lfo.connect(lfoGain); lfoGain.connect(o.frequency);
  const end = t + Math.max(0.08, dur * 0.92);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.26, t + 0.02);
  g.gain.setValueAtTime(0.22, end - 0.04);
  g.gain.linearRampToValueAtTime(0, end);
  const g2 = ctx.createGain(); g2.gain.value = 0.15;
  o.connect(g); o2.connect(g2).connect(g); g.connect(out);
  [o, o2, lfo].forEach((x) => { x.start(t); x.stop(end + 0.02); });
}

// Applause: lots of little hand-claps, swelling and fading over a few seconds.
export function applause(ctx, out, t, secs = 3.5) {
  const n = Math.round(secs * 38);
  for (let i = 0; i < n; i++) {
    const at = t + Math.random() * secs;
    const swell = Math.sin(Math.PI * Math.min(1, (at - t) / secs));
    const src = noise(ctx), bp = ctx.createBiquadFilter(), g = env(ctx, at, 0.05 + 0.2 * swell * Math.random(), 0.05 + Math.random() * 0.04);
    bp.type = 'bandpass'; bp.frequency.value = 900 + Math.random() * 1600; bp.Q.value = 1.2;
    src.connect(bp).connect(g).connect(out); src.start(at); src.stop(at + 0.12);
  }
}
