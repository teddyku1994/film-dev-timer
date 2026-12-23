import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { createLiquidPainter, type LiquidPainter, type LiquidSize, type LiquidState } from '@/lib/liquid-shader';
import { prefersLessMotion } from '@/lib/motion';
import { nextStrength, type Pour } from '@/lib/pour';
import { cn } from '@/lib/utils';

interface Props {
  /** From 0 to 1. */
  level: number;
  motion: 'still' | 'fill' | 'slide';
  isShaking: boolean;
  pour?: Pour;
  /** How long the old chemical takes to run out, before the level starts to rise. */
  pourOutSeconds: number;
  /** Fine bubbles along the waterline, as a wetting agent leaves. */
  hasFoam?: boolean;
  /** `bar` shrinks the waves and light to suit a strip as low as a button. */
  size?: LiquidSize;
}

/** A stream needs this long to fall the height of the tank. */
const FALL_SECONDS = 0.6;
/** At rest the level creeps, so it is only drawn again once it has moved this far, in pixels. */
const CREEP = 0.25;

const FLAT_SLIDES = {
  still: '',
  fill: 'transition-transform duration-450 ease-[cubic-bezier(0.2,0.7,0.2,1)]',
  slide: 'transition-transform duration-1000 ease-linear',
};

const SLIDES = {
  still: { ms: 0, ease: (part: number) => part },
  fill: { ms: 450, ease: (part: number) => 1 - (1 - part) ** 3 },
  slide: { ms: 1000, ease: (part: number) => part },
};

function restingState({ level, pour, hasFoam }: Props): LiquidState {
  const isPouringIn = pour === 'in';
  return {
    level,
    seconds: 0,
    strength: 0,
    runoff: pour === 'out' ? 0 : 1,
    streamTop: 0,
    streamBottom: isPouringIn ? 2 : 0,
    impact: isPouringIn ? 1 : 0,
    foam: hasFoam ? 1 : 0,
  };
}

/** Moves everything but the level on by `passed` seconds. Returns whether anything is still moving. */
function stir(
  state: LiquidState,
  { isShaking, pour, pourOutSeconds, hasFoam }: Pick<Props, 'isShaking' | 'pour' | 'pourOutSeconds' | 'hasFoam'>,
  passed: number,
) {
  state.seconds += passed;
  const target = isShaking ? 1 : pour ? 0.35 : 0;
  state.strength = nextStrength(state.strength, target, passed);
  if (!target && state.strength < 0.01) state.strength = 0;

  // A run that is cut short clears the glass quickly.
  const runoffSeconds = Math.max(0.1, pourOutSeconds) / (pour === 'out' ? 1 : 4);
  state.runoff = Math.min(1, state.runoff + passed / runoffSeconds);

  // Falling speeds up: the height grows with the square of the time.
  const fall = (height: number) => (Math.sqrt(height) + passed / FALL_SECONDS) ** 2;
  if (pour === 'in') state.streamBottom = Math.min(2, fall(state.streamBottom));
  else if (state.streamBottom > 0) {
    state.streamTop = fall(state.streamTop);
    state.streamBottom = fall(state.streamBottom);
    if (state.streamTop > 1.2) state.streamTop = state.streamBottom = 0;
  }
  const surface = 1 - state.level;
  const isLanding = state.streamBottom > surface && state.streamTop < surface;
  state.impact = nextStrength(state.impact, isLanding ? 1 : 0, passed);
  if (!isLanding && state.impact < 0.01) state.impact = 0;

  const foam = hasFoam ? 1 : 0;
  state.foam = nextStrength(state.foam, foam, passed);
  if (Math.abs(foam - state.foam) < 0.01) state.foam = foam;

  return state.strength > 0 || state.runoff < 1 || state.streamBottom > 0 || state.impact > 0 || state.foam !== foam;
}

/** Drawn by a shader, or as a flat level for reduced motion and for browsers that cannot run it. */
export function Liquid(props: Props) {
  const [isFlat, setIsFlat] = useState(prefersLessMotion);
  if (isFlat) {
    return (
      <div
        className={cn('absolute inset-0 -z-1 bg-liquid', FLAT_SLIDES[props.motion])}
        style={{ transform: `translateY(${(1 - props.level) * 100}%)` }}
      />
    );
  }
  return <ShadedLiquid {...props} onFail={() => setIsFlat(true)} />;
}

function ShadedLiquid({ onFail, ...props }: Props & { onFail: () => void }) {
  const { level, motion, isShaking, pour, pourOutSeconds, hasFoam, size } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const painter = useRef<LiquidPainter>(null);
  const state = useRef(restingState(props));
  const slide = useRef({ from: level, to: level, began: 0, ...SLIDES.still });

  const fail = useEffectEvent(onFail);
  useEffect(() => {
    const element = canvas.current!;
    const start = () => {
      painter.current = createLiquidPainter(element, size);
      if (painter.current) painter.current(state.current);
      else fail();
    };
    // Phones drop the context of an app in the background.
    const lose = (event: Event) => {
      event.preventDefault();
      painter.current = null;
    };
    start();
    const resized = new ResizeObserver(() => painter.current?.(state.current));
    resized.observe(element);
    element.addEventListener('webglcontextlost', lose);
    element.addEventListener('webglcontextrestored', start);
    return () => {
      resized.disconnect();
      element.removeEventListener('webglcontextlost', lose);
      element.removeEventListener('webglcontextrestored', start);
      // Browsers allow few contexts at once and free them late. StrictMode cleans up a canvas that stays.
      setTimeout(() => {
        if (!element.isConnected) element.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
      });
    };
  }, [size]);

  /** Only for a new pour, so going on after a pause does not start the run-off again. */
  const startRunoff = useEffectEvent(() => {
    if (motion !== 'still') state.current.runoff = 0;
  });
  useEffect(() => {
    if (pour === 'out') startRunoff();
  }, [pour]);

  useEffect(() => {
    slide.current = { from: state.current.level, to: level, began: performance.now(), ...SLIDES[motion] };
    if (motion !== 'still') return;
    state.current.level = level;
    painter.current?.(state.current);
  }, [level, motion]);

  /** A step that is skipped while paused shows the foam of the next one at once, like its level. */
  const jumpFoam = useEffectEvent((foam: number) => {
    if (motion !== 'still') return;
    state.current.foam = foam;
    painter.current?.(state.current);
  });
  useEffect(() => jumpFoam(hasFoam ? 1 : 0), [hasFoam]);

  const stirOn = useEffectEvent((passed: number) =>
    stir(state.current, { isShaking, pour, pourOutSeconds, hasFoam }, passed),
  );
  const isStill = motion === 'still';
  useEffect(() => {
    if (isStill) return;
    let last: number | undefined;
    let drawn = -1;
    let frame = requestAnimationFrame(function draw(now) {
      frame = requestAnimationFrame(draw);
      // A page that was in the background resumes where it was.
      const passed = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      const { from, to, began, ms, ease } = slide.current;
      const part = ms ? Math.min(1, Math.max(0, (now - began) / ms)) : 1;
      state.current.level = from + (to - from) * ease(part);
      const isMoving = stirOn(passed);
      if (!isMoving && Math.abs(state.current.level - drawn) * canvas.current!.clientHeight < CREEP) return;
      // The last moving frame may have left a trace, so the first calm one is always drawn.
      drawn = isMoving ? -1 : state.current.level;
      painter.current?.(state.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [isStill]);

  return <canvas ref={canvas} className="absolute inset-0 -z-1 size-full" aria-hidden="true" />;
}
