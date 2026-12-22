import { expect, it } from 'vitest';
import { timelineOf } from '../domain/timeline';
import { cueEnd, cuesFor } from './cues';
import { renderWav, SAMPLE_RATE } from './wav';

const cues = cuesFor(
  timelineOf({
    gapSeconds: 6,
    steps: [
      { seconds: 12, agitation: { initialSeconds: 2, restSeconds: 3, agitateSeconds: 2 } },
      { seconds: 4, agitation: null },
    ],
  }),
);
const wav = await renderWav(cues).arrayBuffer();
const samples = new Int16Array(wav, 44);

it('writes a header for mono 16-bit 8 kHz PCM that matches the data', () => {
  const view = new DataView(wav);
  const ascii = (offset: number, length: number) =>
    String.fromCharCode(...new Uint8Array(wav, offset, length));
  expect([ascii(0, 4), ascii(8, 4), ascii(36, 4)]).toEqual(['RIFF', 'WAVE', 'data']);
  expect(view.getUint32(4, true)).toBe(wav.byteLength - 8);
  expect(view.getUint16(20, true)).toBe(1);
  expect(view.getUint16(22, true)).toBe(1);
  expect(view.getUint32(24, true)).toBe(8000);
  expect(view.getUint32(28, true)).toBe(16000);
  expect(view.getUint16(34, true)).toBe(16);
  expect(view.getUint32(40, true)).toBe(wav.byteLength - 44);
});

it('is silent apart from faint noise until each cue, then sounds within 5 ms', () => {
  const loud = (from: number, to: number) => samples.slice(from, to).some((value) => Math.abs(value) > 1);
  let previousEnd = 0;
  for (const cue of cues) {
    const onset = cue.at * SAMPLE_RATE;
    expect(loud(Math.ceil(previousEnd * SAMPLE_RATE), onset)).toBe(false);
    expect(loud(onset, onset + 40)).toBe(true);
    previousEnd = cueEnd(cue);
  }
  expect(samples.slice(2 * SAMPLE_RATE, 3 * SAMPLE_RATE).some((value) => value !== 0)).toBe(true);
});

it('leaves room for the end cue after the last step', () => {
  expect(samples.length / SAMPLE_RATE).toBeGreaterThan(22 + 2.4);
});

it('does not clip and does not click', () => {
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  expect(peak).toBeLessThan(32767 * 0.95);
  for (const cue of cues) {
    expect(Math.abs(samples[cue.at * SAMPLE_RATE])).toBeLessThan(330);
    expect(Math.abs(samples[Math.round(cueEnd(cue) * SAMPLE_RATE) - 1])).toBeLessThan(330);
  }
});

it('puts a cue that crosses two blocks of ten seconds in both, without a break', async () => {
  const alone = new Int16Array(await renderWav([{ kind: 'next', at: 5 }]).arrayBuffer(), 44);
  const across = new Int16Array(await renderWav([{ kind: 'next', at: 9.5 }]).arrayBuffer(), 44);
  const length = cueEnd({ kind: 'next', at: 0 }) * SAMPLE_RATE;
  let largest = 0;
  for (let index = 0; index < length; index++) {
    largest = Math.max(largest, Math.abs(alone[5 * SAMPLE_RATE + index] - across[9.5 * SAMPLE_RATE + index]));
  }
  // The noise under the two is random, between -1 and 1.
  expect(largest).toBeLessThanOrEqual(2);
});

it('is as long as its cues, not rounded up to a block', () => {
  expect(renderWav([{ kind: 'tick', at: 100 }]).size).toBe(44 + Math.ceil((100 + 0.09 + 0.5) * SAMPLE_RATE) * 2);
});
