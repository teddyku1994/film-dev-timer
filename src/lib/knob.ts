// The shapes are from Aaron Iker's Fluid Switch, https://codepen.io/aaroniker/pen/LYGLoBE.
// Each is a start point and four curves in a 36 by 18 box: right, bottom, left, top, and back to the right.
type Shape = readonly number[];

const shape = (path: string): Shape => path.split(' ').map(Number);

const flip = (from: Shape): Shape =>
  Array.from({ length: 13 }, (_, point) => {
    // Counting back from the left end keeps every point beside its partner, so a turn halfway doesn't twist.
    const partner = ((18 - point) % 12) * 2;
    return [36 - from[partner], from[partner + 1]];
  }).flat();

const grow = (from: Shape, by: number, x: number, y: number): Shape =>
  from.map((value, index) => (index % 2 ? y + (value - y) * by : x + (value - x) * by));

const LEFT = shape(
  '18 9 18 13.9706 13.9706 18 9 18 4.02944 18 0 13.9706 0 9 0 4.02944 4.02944 0 9 0 13.9706 0 18 4.02944 18 9',
);
const STRETCHED = shape(
  '36 9 36 15.9706 13.9706 18 9 18 4.02944 18 0 13.9706 0 9 0 4.02944 4.02944 0 9 0 13.9706 0 36 2.02944 36 9',
);
const GATHERED = shape(
  '35.9954 9 35.9954 13.9706 31.9659 18 26.9954 18 22.0248 18 23.9954 12.9706 23.9954 9 23.9954 5.02944 22.0248 0 26.9954 0 31.9659 0 35.9954 4.02944 35.9954 9',
);

// Dark on white looks smaller than light on black, so the knob grows a little to look the same size.
const RIGHT = grow(flip(LEFT), 1.1, 27, 9);

const easeOut = (t: number) => 1 - (1 - t) ** 2;
const spring = (t: number) => 1 - 2 ** (-10 * t) * Math.cos((t * 2 * Math.PI) / 0.8);

const STRETCH_MS = 150;
const GATHER_MS = 150;
const SETTLE_MS = 500;

export const KNOB_MS = STRETCH_MS + GATHER_MS + SETTLE_MS;

export const restingKnob = (checked: boolean) => (checked ? RIGHT : LEFT);

const mix = (from: Shape, to: Shape, amount: number): Shape =>
  from.map((value, index) => value + (to[index] - value) * amount);

/** The knob `ms` after the switch changed, having set off from the shape `from`. */
export const movingKnob = (from: Shape, checked: boolean, ms: number): Shape => {
  const stretched = checked ? STRETCHED : flip(STRETCHED);
  const gathered = checked ? GATHERED : flip(GATHERED);
  if (ms >= KNOB_MS) return restingKnob(checked);
  if (ms < STRETCH_MS) return mix(from, stretched, easeOut(ms / STRETCH_MS));
  if (ms < STRETCH_MS + GATHER_MS) return mix(stretched, gathered, easeOut((ms - STRETCH_MS) / GATHER_MS));
  return mix(gathered, restingKnob(checked), spring((ms - STRETCH_MS - GATHER_MS) / SETTLE_MS));
};

export const knobPath = ([x, y, ...curves]: Shape) => `M${x} ${y}C${curves.join(' ')}Z`;
