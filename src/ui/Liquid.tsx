import { useEffect, useRef, type CSSProperties } from 'react';
import { prefersLessMotion } from './motion';
import { nextStrength, WAVE_REACH, waveHeight } from './waves';

interface Props {
  /** From 0 to 1. */
  level: number;
  motion: 'still' | 'fill' | 'slide';
  isShaking: boolean;
}

const POINTS = 200;
/** The far side of the surface moves a little behind the near side. */
const FAR_SECONDS = 0.22;
const FLAT = `M0 ${WAVE_REACH}H${POINTS}V${2 * WAVE_REACH}H0Z`;

function surface(seconds: number, width: number, strength: number) {
  let path = '';
  for (let point = 0; point <= POINTS; point++) {
    const height = strength * waveHeight((point / POINTS) * width, seconds, width);
    path += `${point ? 'L' : 'M'}${point} ${(WAVE_REACH - height).toFixed(2)}`;
  }
  return `${path}V${2 * WAVE_REACH}H0Z`;
}

export function Liquid({ level, motion, isShaking }: Props) {
  const near = useRef<SVGPathElement>(null);
  const far = useRef<SVGPathElement>(null);
  const water = useRef({ seconds: 0, strength: 0 });
  const isStill = motion === 'still';

  useEffect(() => {
    if (isStill || prefersLessMotion()) return;
    let last: number | undefined;
    let frame = requestAnimationFrame(function draw(now) {
      const state = water.current;
      // A page that was in the background resumes where it was.
      const passed = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      state.seconds += passed;
      state.strength = nextStrength(state.strength, isShaking, passed);
      const isFlat = !isShaking && state.strength < 0.01;
      if (isFlat) state.strength = 0;
      const width = near.current!.ownerSVGElement!.clientWidth;
      near.current!.setAttribute('d', isFlat ? FLAT : surface(state.seconds, width, state.strength));
      far.current!.setAttribute('d', isFlat ? FLAT : surface(state.seconds - FAR_SECONDS, width, state.strength));
      if (!isFlat) frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [isShaking, isStill]);

  return (
    <div
      className={`liquid liquid-${motion}`}
      style={{ transform: `translateY(${(1 - level) * 100}%)`, '--reach': `${WAVE_REACH}px` } as CSSProperties}
    >
      <svg className="surface" viewBox={`0 0 ${POINTS} ${2 * WAVE_REACH}`} preserveAspectRatio="none" aria-hidden="true">
        <path ref={far} className="surface-far" d={FLAT} />
        <path ref={near} d={FLAT} />
      </svg>
    </div>
  );
}
