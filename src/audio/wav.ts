import { CUE_NOTES, cueEnd, type Cue } from './cues';

export const SAMPLE_RATE = 8000;
const HEADER_BYTES = 44;
/** Silence after the last cue, so an output that stops early does not cut it. */
const TAIL_SECONDS = 0.5;
const BLOCK_SAMPLES = 10 * SAMPLE_RATE;
const ATTACK_SECONDS = 0.005;
const RELEASE_SECONDS = 0.02;

function headerFor(sampleCount: number) {
  const view = new DataView(new ArrayBuffer(HEADER_BYTES));
  const ascii = (offset: number, text: string) =>
    [...text].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  const dataBytes = sampleCount * 2;
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  ascii(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, dataBytes, true);
  return view;
}

/** Adds the part of a cue that falls inside a block, which starts `blockStart` samples into the track. */
function addCue(block: Int16Array, blockStart: number, cue: Cue) {
  for (const { at, seconds, hz, level } of CUE_NOTES[cue.kind]) {
    const start = Math.round((cue.at + at) * SAMPLE_RATE) - blockStart;
    const count = Math.round(seconds * SAMPLE_RATE);
    for (let index = Math.max(0, -start); index < count && start + index < block.length; index++) {
      const time = index / SAMPLE_RATE;
      const envelope =
        Math.min(1, time / ATTACK_SECONDS, (seconds - time) / RELEASE_SECONDS) *
        Math.exp((-2.5 * time) / seconds);
      const phase = 2 * Math.PI * hz * time;
      const wave = (Math.sin(phase) + 0.3 * Math.sin(2 * phase)) / 1.3;
      block[start + index] += Math.round(level * envelope * wave * 32767);
    }
  }
}

/**
 * Renders a mono 16-bit WAV with every cue at its exact sample. Blocks without a cue all share one
 * piece of noise, because a track of hours would otherwise take more memory than a phone may give.
 */
export function renderWav(cues: Cue[]): Blob {
  const sampleCount = Math.ceil((cueEnd(cues[cues.length - 1]) + TAIL_SECONDS) * SAMPLE_RATE);
  // Faint noise keeps Bluetooth earphones awake, so the first tick after a long silence is whole.
  const noise = Int16Array.from({ length: BLOCK_SAMPLES }, () => Math.floor(Math.random() * 3) - 1);
  const quiet = new Blob([noise]);
  const loud = new Map<number, Int16Array<ArrayBuffer>>();
  for (const cue of cues) {
    const last = Math.floor((cueEnd(cue) * SAMPLE_RATE) / BLOCK_SAMPLES);
    for (let index = Math.floor((cue.at * SAMPLE_RATE) / BLOCK_SAMPLES); index <= last; index++) {
      const block = loud.get(index) ?? noise.slice();
      addCue(block, index * BLOCK_SAMPLES, cue);
      loud.set(index, block);
    }
  }
  const blocks = Array.from({ length: Math.ceil(sampleCount / BLOCK_SAMPLES) }, (_, index) => loud.get(index) ?? quiet);
  return new Blob([headerFor(sampleCount), new Blob(blocks).slice(0, sampleCount * 2)], { type: 'audio/wav' });
}
