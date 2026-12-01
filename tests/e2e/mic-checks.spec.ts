// End-to-end: the steady-beat microphone check, with a pretend microphone that "strums" on every beat
// (noise bursts lined up with the metronome, arriving a little late, as a real mic does).
import { expect, test } from '@playwright/test';
import { startAs, tap, watchErrors } from './helpers';

/** Replaces the microphone with strums every `beat` seconds, `delay` seconds after the metronome's grid. */
function fakeStrummer({ delay, beat }: { delay: number; beat: number }) {
  AudioContext.prototype.createMediaStreamSource = function (this: AudioContext) {
    const ctx = this;
    const out = ctx.createGain();
    const first = ctx.currentTime + 0.1 + delay; // the metronome starts 0.1 s after the mic is ready
    for (let k = 0; k < 40; k++) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++)
        data[i] = (Math.random() * 2 - 1) * 0.5 * Math.exp(-i / (ctx.sampleRate * 0.08));
      const burst = ctx.createBufferSource();
      burst.buffer = buffer;
      burst.connect(out);
      burst.start(first + k * beat);
    }
    return out as unknown as MediaStreamAudioSourceNode;
  };
  navigator.mediaDevices.getUserMedia = async () => new MediaStream();
}

test('a steady strummer scores 100% on the steady-beat check', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(fakeStrummer, { delay: 0.06, beat: 0.3 }); // 200 BPM
  await startAs(page);
  await tap(page, /Rhythm/);
  await page.locator('input[type=range]').fill('200');
  await tap(page, /Check my timing/);
  await expect(page.locator('.check .live')).toBeVisible();
  await expect(page.locator('.check .res')).toContainText('100% steady', { timeout: 15_000 });
  await expect(page.locator('.check .res')).toContainText('16 of 16 beats in time');
  expect(errors).toEqual([]);
});
