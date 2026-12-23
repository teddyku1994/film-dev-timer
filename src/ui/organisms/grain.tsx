import { useEffect, useRef, useState } from 'react';

import { createGrainPainter, type GrainPainter } from '@/lib/grain-shader';
import { prefersLessMotion } from '@/lib/motion';

const BLOOM_SECONDS = 3;

/** Silver grain that comes up out of the black like a print in its tray, then stays still. Only decoration. */
export function Grain() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let painter: GrainPainter | null = null;
    let progress = prefersLessMotion() ? 1 : 0;
    const start = () => {
      painter = createGrainPainter(element);
      if (painter) painter(progress);
      else setHasFailed(true);
    };
    // Phones drop the context of an app in the background.
    const lose = (event: Event) => {
      event.preventDefault();
      painter = null;
    };
    start();
    const resized = new ResizeObserver(() => painter?.(progress));
    resized.observe(element);
    element.addEventListener('webglcontextlost', lose);
    element.addEventListener('webglcontextrestored', start);

    let last: number | undefined;
    let frame = 0;
    const bloom = (now: number) => {
      // A page that was in the background resumes where it was.
      const passed = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      progress = Math.min(1, progress + passed / BLOOM_SECONDS);
      painter?.(progress);
      if (progress < 1) frame = requestAnimationFrame(bloom);
    };
    if (progress < 1) frame = requestAnimationFrame(bloom);

    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      element.removeEventListener('webglcontextlost', lose);
      element.removeEventListener('webglcontextrestored', start);
      // Browsers allow only a few contexts at once. Strict mode mounts the same canvas again, so that one keeps its own.
      setTimeout(() => {
        if (!element.isConnected) element.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
      });
    };
  }, []);

  if (hasFailed) return null;
  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 -z-1 size-full" aria-hidden="true" />;
}
