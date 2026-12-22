import { CUE_NOTES, cueEnd, type Cue } from './cues';

export const SAMPLE_RATE = 8000;
const HEADER_BYTES = 44;
/** Silence after the last cue, so an output that stops early does not cut it. */
const TAIL_SECONDS = 0.5;
const ATTACK_SECONDS = 0.005;
const RELEASE_SECONDS = 0.02;

function writeHeader(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  const ascii = (offset: number, text: string) =>
    [...text].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  const dataBytes = buffer.byteLength - HEADER_BYTES;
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
}

/** Faint noise keeps Bluetooth earphones awake, so the first tick after a long silence is whole. */
function fillWithNoise(samples: Int16Array) {
  const noise = Int16Array.from({ length: 8191 }, () => Math.floor(Math.random() * 3) - 1);
  for (let offset = 0; offset < samples.length; offset += noise.length) {
    samples.set(noise.subarray(0, samples.length - offset), offset);
  }
}

function addCue(samples: Int16Array, cue: Cue) {
  for (const { at, seconds, hz, level } of CUE_NOTES[cue.kind]) {
    const start = Math.round((cue.at + at) * SAMPLE_RATE);
    const count = Math.round(seconds * SAMPLE_RATE);
    for (let index = 0; index < count; index++) {
      const time = index / SAMPLE_RATE;
      const envelope =
        Math.min(1, time / ATTACK_SECONDS, (seconds - time) / RELEASE_SECONDS) *
        Math.exp((-2.5 * time) / seconds);
      const phase = 2 * Math.PI * hz * time;
      const wave = (Math.sin(phase) + 0.3 * Math.sin(2 * phase)) / 1.3;
      samples[start + index] += Math.round(level * envelope * wave * 32767);
    }
  }
}

/** Renders a mono 16-bit WAV with every cue at its exact sample. */
export function renderWav(cues: Cue[]): ArrayBuffer {
  const seconds = Math.max(...cues.map(cueEnd)) + TAIL_SECONDS;
  const buffer = new ArrayBuffer(HEADER_BYTES + Math.ceil(seconds * SAMPLE_RATE) * 2);
  writeHeader(buffer);
  const samples = new Int16Array(buffer, HEADER_BYTES);
  fillWithNoise(samples);
  for (const cue of cues) addCue(samples, cue);
  return buffer;
}
