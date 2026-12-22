import { Switch as SwitchPrimitive, SwitchThumb } from '@ui-sdk/react/switch';
import { type ComponentProps, useLayoutEffect, useRef } from 'react';

import { KNOB_MS, knobPath, movingKnob, restingKnob } from '@/lib/knob';
import { prefersLessMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

const Knob = ({ checked }: { checked: boolean }) => {
  const path = useRef<SVGPathElement>(null);
  const shape = useRef(restingKnob(checked));

  useLayoutEffect(() => {
    const from = shape.current;
    if (from === restingKnob(checked)) return;

    const draw = (ms: number) => {
      shape.current = movingKnob(from, checked, ms);
      path.current?.setAttribute('d', knobPath(shape.current));
    };
    if (prefersLessMotion()) return draw(KNOB_MS);

    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const ms = Math.max(0, now - start);
      draw(ms);
      if (ms < KNOB_MS) frame = requestAnimationFrame(step);
    };
    step(start);
    return () => cancelAnimationFrame(frame);
  }, [checked]);

  return (
    <svg viewBox="0 0 36 18" aria-hidden="true" className="block size-full overflow-visible fill-current">
      <path ref={path} d={knobPath(restingKnob(checked))} />
    </svg>
  );
};

type Props = ComponentProps<typeof SwitchPrimitive> & { checked: boolean };

export const Switch = ({ className, checked, ...props }: Props) => (
  <SwitchPrimitive
    checked={checked}
    // The colours change at once. A fade would hide the knob against the track while it stretches.
    className={cn(
      'relative block h-8.5 w-14 flex-none rounded-full border-2 border-control-border bg-background data-checked:border-primary data-checked:bg-primary',
      className,
    )}
    {...props}
  >
    <SwitchThumb className="pointer-events-none absolute top-1 left-1 block h-5.5 w-11 text-foreground data-checked:text-primary-foreground">
      <Knob checked={checked} />
    </SwitchThumb>
  </SwitchPrimitive>
);
