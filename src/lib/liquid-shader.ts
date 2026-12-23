/** Greys from 0 to 255. Text sits on everything up to `bright`. Only the thin lit edge goes to `rim`. */
export const GREYS = { deep: 0x38, base: 0x5e, bright: 0x6e, rim: 0xd0 };

const TURN = 2 * Math.PI;
/** One slosh from side to side and back. */
const SLOSH_SECONDS = 1.5;
/** The far side of the surface moves a little behind the near side. */
const FAR_SECONDS = 0.22;
/** Bubble patterns repeat after this many cells, so their scroll can wrap without a jump. */
const CELLS = 64;

/**
 * How large one of the shader's pixels is drawn, in CSS pixels. The waves, bubbles and light are tuned
 * for a whole phone screen, so a bar is drawn as a larger tank seen from further away.
 */
const UNITS = { tank: 1, bar: 1 / 3 };
export type LiquidSize = keyof typeof UNITS;

export interface LiquidState {
  /** From 0 to 1. */
  level: number;
  /** Seconds the liquid has been moving. */
  seconds: number;
  /** How stirred it is, from 0 to 1. */
  strength: number;
  /** How far the old chemical has run off the glass, from 0 to 1. */
  runoff: number;
  /** The stream covers the heights between these, as parts of the tank from the top. */
  streamTop: number;
  streamBottom: number;
  /** How disturbed the surface is where the stream lands, from 0 to 1. */
  impact: number;
  /** How far the foam has gathered, from 0 to 1. */
  foam: number;
}

const grey = (value: number) => (value / 255).toFixed(4);

const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`;

/** Works in pixels of the size in UNITS from the top left. Distances are positive inside the liquid. */
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uScale;
uniform float uLevel;
uniform float uStrength;
uniform vec3 uSwing;
uniform vec3 uFarSwing;
uniform vec2 uRipple;
uniform float uFlow;
uniform vec2 uScroll;
uniform float uRunoff;
uniform vec2 uStream;
uniform float uImpact;
uniform float uDrops;
uniform float uFoam;
uniform float uLine;
out vec4 colour;

const float PI = 3.14159265;
const float TURN = 6.28318531;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float join(float a, float b, float reach) {
  float h = max(reach - abs(a - b), 0.0) / reach;
  return max(a, b) + h * h * reach * 0.25;
}

/* The inside of a rounded shape: steep at its edge and level in its middle, so light wraps around it. */
float bead(float size, float away) {
  size = max(size, 0.01);
  return (size * size - away * away) / (2.0 * size);
}

/* Shaken water swings between the walls in several ways at once, and low ripples run across. */
float wave(float x, vec3 swing) {
  float turn = PI * x / uSize.x;
  float slosh = clamp(uSize.x * 0.036, 12.0, 20.0);
  return uStrength * (
    slosh * (cos(turn) * swing.x + 0.35 * cos(2.0 * turn) * swing.y + 0.22 * cos(3.0 * turn) * swing.z)
    + 3.0 * sin(TURN * x / 380.0 - uRipple.x) + 1.2 * sin(TURN * x / 210.0 + uRipple.y));
}

/* A poured stream leaves a jug beyond the right edge and curves down as it speeds up. */
float streamBend() { return 0.4 * uSize.x / sqrt(uSize.y); }
float streamX(float y) { return uSize.x * 1.04 - streamBend() * sqrt(max(y, 0.0)); }

float stream(vec2 p) {
  float y = max(p.y, 1.0);
  float lean = streamBend() / (2.0 * sqrt(y));
  float across = (p.x - streamX(y)) / sqrt(1.0 + lean * lean);
  /* Faster liquid is thinner. */
  float thick = 15.0 * pow(1.0 + y / 60.0, -0.25);
  float fall = min(1.0, y / 300.0);
  thick += fall * (1.3 * sin(y * 0.045 - 5.0 * uFlow) + 0.8 * sin(y * 0.083 - 8.0 * uFlow));
  across += fall * 1.6 * sin(y * 0.021 - 3.0 * uFlow);
  float ends = min(p.y - uStream.x, uStream.y - p.y);
  thick *= sqrt(clamp(ends / 60.0, 0.0, 1.0));
  return ends <= 0.0 ? -100.0 : bead(thick, across);
}

float splash(vec2 p, vec2 hit) {
  float nearest = -100.0;
  for (int i = 0; i < 6; i++) {
    float id = float(i);
    float turn = uDrops + id / 6.0;
    float t = fract(turn);
    vec2 seed = vec2(id, floor(turn));
    float side = (hash(seed) - 0.5) * 2.0;
    float up = mix(90.0, 190.0, hash(seed + 7.0));
    vec2 at = hit + vec2(side * 75.0 * t, -up * t * (1.0 - t) * 1.6 + 6.0);
    nearest = max(nearest, bead(mix(1.4, 3.6, hash(seed + 3.0)) * uImpact, distance(p, at)));
  }
  return nearest;
}

/* What is left of the old chemical runs down the glass, each run with a heavy head and a thin tail. */
float runs(vec2 p, float cell, float seed) {
  float id = floor(p.x / cell);
  float a = hash(vec2(id, seed));
  float b = hash(vec2(id, seed + 5.0));
  float c = hash(vec2(id, seed + 9.0));
  float tail = mix(0.35, 0.8, b) * uSize.y;
  float t = clamp((uRunoff - 0.35 * a) / 0.65, 0.0, 1.0);
  float head = pow(t, 1.1) * (uSize.y + tail + 20.0) - 10.0;
  float behind = head - p.y;
  float middle = (id + 0.5) * cell + cell * 0.13 * (sin(p.y * 0.017 + TURN * c) + 0.5 * sin(p.y * 0.041 + TURN * a));
  float size = mix(0.09, 0.2, c) * cell;
  if (t <= 0.0) return -100.0;
  float across = p.x - middle;
  float body = bead(size * 0.75 * sqrt(clamp(1.0 - behind / tail, 0.0, 1.0)), length(vec2(across, min(behind, 0.0))));
  float bulb = bead(size, length(vec2(across, behind * 0.55)));
  return join(body, bulb, 6.0);
}

float bubbles(vec2 p, float cell, float scroll, float amount) {
  vec2 q = vec2(p.x / cell, p.y / cell + scroll);
  vec2 id = vec2(floor(q.x), mod(floor(q.y), ${CELLS}.0));
  float a = hash(id + cell);
  float b = hash(id + cell + 17.0);
  float size = mix(0.05, 0.13, b);
  vec2 middle = vec2(0.5 + 0.28 * sin(TURN * a + uFlow * 2.0), mix(0.25, 0.75, b));
  float away = length(fract(q) - middle);
  float edge = 1.5 / cell;
  float ring = smoothstep(size + edge, size, away) * mix(0.35, 1.0, smoothstep(size * 0.4, size, away));
  return ring * smoothstep(1.0 - amount, 1.15 - amount, a);
}

/*
 * Suds along the waterline. They keep their place across the tank and only follow the surface, so they
 * hold still at rest. Gives how far inside the nearest bubble this is, and how lit it is there.
 */
vec2 foam(vec2 p, float below, float grain, float growth) {
  float sway = 5.0 * uStrength * uSwing.x * sin(PI * p.x / uSize.x);
  /* The top row floats half out of the liquid. */
  vec2 q = vec2(p.x + sway, below) / grain + vec2(0.0, 0.6);
  vec2 corner = floor(q);
  float first = -100.0;
  float second = -100.0;
  vec2 toward = vec2(0.0);
  for (int i = 0; i < 9; i++) {
    vec2 id = corner + vec2(float(i % 3 - 1), float(i / 3 - 1));
    if (id.y < 0.0) continue;
    float a = hash(id);
    float b = hash(id + 41.0);
    vec2 middle = id + vec2(mix(0.25, 0.75, a), mix(0.25, 0.75, b));
    middle += 0.1 * uStrength * vec2(sin(3.0 * uFlow + TURN * b), sin(4.0 * uFlow + TURN * a));
    /* The band is one to three bubbles thick. */
    float rows = 1.9 + 0.7 * sin(id.x * 0.23 + 1.0) + 0.45 * sin(id.x * 0.61 + 4.0);
    float size = growth * mix(0.45, 0.8, hash(id + 83.0)) * smoothstep(-0.3, 0.6, rows - id.y - b);
    if (size < 0.06) continue;
    float within = size - distance(q, middle);
    if (within > first) {
      second = first;
      first = within;
      toward = (q - middle) / size;
    } else {
      second = max(second, within);
    }
  }
  /* Bubbles that touch share a flat wall. */
  float wall = exp(-max(min(first, first - second), 0.0) / 0.12);
  float facing = dot(toward, vec2(-0.55, -0.85));
  float shine = smoothstep(0.35, 0.6, facing) * (1.0 - smoothstep(0.65, 0.9, facing));
  return vec2(first * grain, clamp(wall * (0.9 + 0.2 * facing) + 0.35 * shine, 0.0, 1.0));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  float top = (1.0 - uLevel) * uSize.y;

  vec2 hit = vec2(streamX(top), top);
  float aside = abs(p.x - hit.x);
  float rings = uImpact * 5.0 * exp(-aside / 110.0) * sin(aside * 0.085 - 6.0 * uFlow);
  /* An empty tank has no surface to see. */
  float present = smoothstep(0.0, 14.0, uSize.y - top + uStrength * 14.0);
  float near = p.y - top + wave(p.x, uSwing) + rings;
  float far = p.y - top + wave(p.x, uFarSwing) + rings * 0.5 + 7.0 * present;

  float inside = near;
  if (uStream.y > uStream.x) inside = join(inside, stream(p), 26.0);
  if (uImpact > 0.01) inside = join(inside, splash(p, hit), 5.0);
  if (uRunoff > 0.0 && uRunoff < 1.0) {
    inside = join(inside, join(runs(p, 58.0, 1.0), runs(p + vec2(23.0, 0.0), 37.0, 2.0), 8.0), 16.0);
  }

  /* Bubbles shrink less than the rest of a small bar, or they would be too fine to see. */
  float grain = 5.0 * sqrt(uLine);
  vec2 suds = vec2(-100.0, 0.0);
  if (uFoam > 0.0 && near > -2.0 * grain && near < 4.0 * grain) {
    suds = foam(p, near, grain, uFoam * present);
    inside = max(inside, suds.x);
  }

  /* Light comes from above and to the left. */
  vec2 slope = vec2(dFdx(inside), -dFdy(inside)) * uScale;
  float facing = dot(slope / max(length(slope), 1.0), normalize(vec2(0.55, 0.85)));
  float lit = smoothstep(-0.1, 1.0, facing);

  float depth = max(near, 0.0);
  float shade = mix(${grey(GREYS.deep)}, ${grey(GREYS.base)}, exp(-depth / (uSize.y * 0.55)));
  /* Slow folds of light, stronger while it moves. */
  vec2 q = p * 0.011;
  q += 0.9 * vec2(sin(q.y * 1.3 + uFlow), sin(q.x * 1.1 - uFlow));
  q += 0.6 * vec2(sin(q.y * 2.1 - 2.0 * uFlow), sin(q.x * 1.9 + uFlow));
  float folds = pow(0.5 + 0.5 * sin(q.x + q.y), 3.0);
  shade += (0.025 + 0.055 * uStrength) * folds * smoothstep(0.0, 60.0, depth);
  shade += 0.06 * exp(-max(inside, 0.0) / 18.0) * lit;

  float plume = uImpact * exp(-pow(aside / 60.0, 2.0) - depth / 170.0);
  float amount = clamp(0.4 * uStrength + 0.75 * plume, 0.0, 0.9);
  if (amount > 0.01 && depth > 0.0) {
    float air = bubbles(p, 30.0, uScroll.x, amount) + bubbles(p + 11.0, 52.0, uScroll.y, amount * 0.7);
    shade += 0.13 * air * smoothstep(2.0, 14.0, depth);
  }
  if (suds.x > 0.0) {
    /* Hardly any light can be added under the text, so the bubbles show by their darker middles. */
    float film = mix(${grey(GREYS.deep)}, ${grey(GREYS.base)}, 0.8);
    float strength = smoothstep(0.0, 0.1 * grain, suds.x) * mix(1.0, 0.6, smoothstep(0.0, 3.0 * grain, near));
    shade = mix(shade, mix(film, ${grey(GREYS.bright)}, suds.y), strength);
  }
  shade = min(shade, ${grey(GREYS.bright)});

  float rim = exp(-max(inside, 0.0) / (1.3 * uLine)) * lit;
  shade = mix(shade, ${grey(GREYS.rim)}, rim * 0.85);

  float pixel = 0.6 / uScale;
  float cover = smoothstep(-pixel, pixel, inside);
  /* The surface seen from slightly above, between its far and near edge. */
  float back = smoothstep(-pixel, pixel, far) * 0.62 * present;
  float backShade = mix(${grey(GREYS.base)}, ${grey(GREYS.bright)}, 0.7);
  float alpha = cover + back * (1.0 - cover);
  float light = shade * cover + backShade * back * (1.0 - cover);
  /* Hides the bands an 8 bit screen shows in a slow dark gradient. */
  light += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * alpha;
  colour = vec4(vec3(clamp(light, 0.0, alpha)), alpha);
}`;

const UNIFORMS = [
  'uSize',
  'uScale',
  'uLevel',
  'uStrength',
  'uSwing',
  'uFarSwing',
  'uRipple',
  'uFlow',
  'uScroll',
  'uRunoff',
  'uStream',
  'uImpact',
  'uDrops',
  'uFoam',
  'uLine',
] as const;

export type LiquidPainter = (state: LiquidState) => void;

/** Returns null where the shader cannot run. The painter fits the canvas to its size on the page. */
export function createLiquidPainter(canvas: HTMLCanvasElement, size: LiquidSize = 'tank'): LiquidPainter | null {
  const unit = UNITS[size];
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.error('The liquid shader failed', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const at = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<
    (typeof UNIFORMS)[number],
    WebGLUniformLocation | null
  >;

  // Phases wrap here, in double precision, so a long run stays smooth on the GPU.
  const swings = (seconds: number) =>
    [
      [1, 0],
      [2, 1.3],
      [3, 2.1],
    ].map(([count, shift]) => Math.sin((TURN * seconds * Math.sqrt(count)) / SLOSH_SECONDS + shift));

  return ({ level, seconds, strength, runoff, streamTop, streamBottom, impact, foam }) => {
    const { clientWidth, clientHeight } = canvas;
    const scale = Math.min(2, devicePixelRatio);
    const width = Math.round(clientWidth * scale);
    const height = Math.round(clientHeight * scale);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(at.uSize, clientWidth / unit, clientHeight / unit);
    gl.uniform1f(at.uScale, scale * unit);
    gl.uniform1f(at.uLevel, level);
    gl.uniform1f(at.uStrength, strength);
    gl.uniform3fv(at.uSwing, swings(seconds));
    gl.uniform3fv(at.uFarSwing, swings(seconds - FAR_SECONDS));
    gl.uniform2f(at.uRipple, (TURN * seconds * (210 / 380)) % TURN, (TURN * seconds * (140 / 210)) % TURN);
    gl.uniform1f(at.uFlow, (seconds * 1.6) % TURN);
    gl.uniform2f(at.uScroll, (seconds * 2.6) % CELLS, (seconds * 2) % CELLS);
    gl.uniform1f(at.uRunoff, runoff);
    gl.uniform2f(at.uStream, (streamTop * clientHeight) / unit, (streamBottom * clientHeight) / unit);
    gl.uniform1f(at.uImpact, impact);
    gl.uniform1f(at.uDrops, (seconds * 1.5) % 1024);
    gl.uniform1f(at.uFoam, foam);
    // Keeps the lit edge as thick as on the tank.
    gl.uniform1f(at.uLine, 1 / unit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
