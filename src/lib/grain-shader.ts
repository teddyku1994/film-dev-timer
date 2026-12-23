/** The lightest grey a grain can take, from 0 to 255. Text sits on it, and most of the screen stays far darker. */
export const GRAIN_BRIGHT = 0x4c;

const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`;

/**
 * Works in CSS pixels from the top left, so a phone hiding its address bar does not move the grain.
 * Only uProgress changes over time, and more of it only ever adds light, so nothing can flicker.
 */
const FRAGMENT = `#version 300 es
precision highp float;
uniform float uHeight;
uniform float uScale;
uniform float uProgress;
out vec4 colour;

vec3 hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.xxy + q.yzz) * q.zyx);
}

float noise(vec2 p) {
  vec2 id = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(id).x, hash(id + vec2(1.0, 0.0)).x, f.x),
    mix(hash(id + vec2(0.0, 1.0)).x, hash(id + vec2(1.0, 1.0)).x, f.x),
    f.y);
}

/* Large soft shapes, bent by a second noise so they look like out of focus shadows and not like clouds. */
float tone(vec2 p) {
  vec2 q = p / 210.0 + 40.0;
  q += 1.1 * vec2(noise(q * 0.8 + 11.0), noise(q * 0.8 + 47.0));
  float soft = 0.65 * noise(q) + 0.25 * noise(q * 2.1 + 5.0) + 0.1 * noise(q * 4.3 + 9.0);
  return smoothstep(0.34, 0.76, soft);
}

/* Round grains of uneven size, scattered off their grid. Each comes up once the silver around it is dense enough. */
float grains(vec2 p, float cell, float seed, float density) {
  vec2 q = p / cell;
  vec2 id = floor(q);
  float blur = 0.45 / cell;
  float light = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 at = id + vec2(float(x), float(y));
      vec3 place = hash(at + seed);
      vec3 kind = hash(at + seed + 71.0);
      float up = smoothstep(kind.x, kind.x + 0.25, density);
      float size = mix(0.22, 0.6, kind.y) * mix(0.6, 1.0, up);
      float cover = 1.0 - smoothstep(size - blur, size + blur, distance(q, at + place.xy));
      light = max(light, cover * up * mix(0.35, 1.0, kind.z));
    }
  }
  return light;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uScale;

  /* The densest areas come up first, and the developer reaches some places later than others. */
  float dense = tone(p);
  float wait = 0.3 * (1.0 - dense) + 0.25 * noise(p / 130.0 + 80.0);
  /* Quick at first and slower towards the end, or the screen stays black for a second. */
  float time = uProgress * (2.0 - uProgress);
  float developed = smoothstep(0.0, 1.0, (time - wait) / (1.0 - wait));

  /* Silver gathers in clumps a few grains wide. */
  float clump = 0.6 * noise(p / 5.0 + 20.0) + 0.4 * noise(p / 11.0 + 60.0);
  float density = developed * (0.04 + 0.96 * dense) * mix(0.25, 1.25, clump);

  /* Real grains are ragged, so the round ones are pushed out of shape. */
  vec2 ragged = p + 1.4 * (vec2(noise(p / 1.3 + 100.0), noise(p / 1.3 + 150.0)) - 0.5);
  float light = max(0.8 * grains(ragged, 1.2, 3.0, density), grains(ragged, 2.1, 200.0, density * 0.7));
  /* Grains too small to see, which give the shapes some body. */
  light = 0.8 * light + 0.18 * density;
  /* Hides the bands an 8 bit screen shows in a slow dark gradient. */
  light += developed * hash(gl_FragCoord.xy).x / 80.0;
  /* Laid over the page's own black, so it can never get lighter than the grey it is made of. */
  float alpha = clamp(light, 0.0, 1.0);
  colour = vec4(vec3(${(GRAIN_BRIGHT / 255).toFixed(4)} * alpha), alpha);
}`;

export type GrainPainter = (progress: number) => void;

/** Returns null where the shader cannot run. The painter fits the canvas to its size on the page. */
export function createGrainPainter(canvas: HTMLCanvasElement): GrainPainter | null {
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
    if (!gl.isContextLost()) console.error('The grain shader failed', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const heightAt = gl.getUniformLocation(program, 'uHeight');
  const scaleAt = gl.getUniformLocation(program, 'uScale');
  const progressAt = gl.getUniformLocation(program, 'uProgress');

  return (progress) => {
    const scale = Math.min(2, devicePixelRatio);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform1f(heightAt, height);
    gl.uniform1f(scaleAt, scale);
    gl.uniform1f(progressAt, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
