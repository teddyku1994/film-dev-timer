import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react';

import type { Step } from '@/domain/profile';
import { prefersLessMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/atoms/button';
import { StepBand } from '@/ui/molecules/step-row';

interface Props {
  step: Step;
  label: string;
  /** Whether the Delete button beside the step is showing. */
  isRevealed: boolean;
  onReveal: (isRevealed: boolean) => void;
  onOpen: () => void;
  onDelete: () => void;
}

const DELETE_PX = 96;
/** Less than this is still a tap, or the start of a scroll. */
const SLOP_PX = 8;
const REMOVING_MS = 180;

/**
 * Swiping left uncovers Delete, and swiping past the middle deletes at once. The button is hidden
 * until then, so keyboards and screen readers delete from the step's sheet instead.
 */
export function SwipeStep({ step, label, isRevealed, onReveal, onOpen, onDelete }: Props) {
  const row = useRef<HTMLLIElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const hasSwiped = useRef(false);
  const [drag, setDrag] = useState<{ offset: number; willDelete: boolean } | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  // Reads the newest steps, as another one may be deleted while this one is still closing.
  const remove = useEffectEvent(onDelete);
  useEffect(() => {
    if (!isRemoving) return;
    const element = row.current!;
    const closing = element.animate([{ height: `${element.offsetHeight}px` }, { height: '0px' }], {
      duration: prefersLessMotion() ? 0 : REMOVING_MS,
      easing: 'ease-out',
      fill: 'forwards',
    });
    closing.onfinish = () => remove();
    return () => closing.cancel();
  }, [isRemoving]);

  const resting = isRevealed ? -DELETE_PX : 0;
  const offsetAt = (event: PointerEvent) => Math.min(0, resting + event.clientX - start.current!.x);
  const isPastMiddle = (offset: number) => -offset > row.current!.offsetWidth / 2;

  function move(event: PointerEvent) {
    if (!start.current || !event.isPrimary) return;
    if (!drag) {
      const across = Math.abs(event.clientX - start.current.x);
      const along = Math.abs(event.clientY - start.current.y);
      if (Math.max(across, along) < SLOP_PX) return;
      if (along >= across) {
        start.current = null;
        return;
      }
      hasSwiped.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      // Counting from here, the step does not jump when it starts to move.
      start.current.x = event.clientX;
    }
    const offset = offsetAt(event);
    setDrag({ offset, willDelete: isPastMiddle(offset) });
  }

  function release(event: PointerEvent) {
    if (!event.isPrimary) return;
    if (start.current && drag && event.type === 'pointerup') {
      const offset = offsetAt(event);
      if (isPastMiddle(offset)) setIsRemoving(true);
      else onReveal(-offset > DELETE_PX / 2);
    }
    start.current = null;
    setDrag(null);
  }

  const offset = drag?.offset ?? resting;

  return (
    <li ref={row} id={`step-${step.id}`} className="relative overflow-hidden" inert={isRemoving}>
      <Button
        variant="destructive"
        size={null}
        // Stays visible until the step has slid back over it.
        className={cn(
          'invisible absolute inset-0 flex items-center justify-end font-bold transition-[visibility] delay-250 duration-0 focus-visible:-outline-offset-3 active:scale-none',
          (offset < 0 || isRemoving) && 'visible delay-0',
        )}
        aria-label={`Delete ${label}`}
        onClick={() => setIsRemoving(true)}
      >
        {/* The word joins the step's edge once letting go would delete. */}
        <span
          className="text-center transition-[translate] duration-180 ease-slide"
          style={{ width: DELETE_PX, translate: drag?.willDelete ? `${offset + DELETE_PX}px` : undefined }}
        >
          Delete
        </span>
      </Button>
      <div
        className={cn(
          'relative touch-pan-y bg-background transition-[translate] duration-250 ease-slide',
          drag && 'transition-none',
        )}
        style={{ translate: isRemoving ? '-100%' : `${offset}px` }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          hasSwiped.current = false;
          start.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(event) => {
          // A mouse also clicks at the end of a swipe. A click by keyboard has no detail.
          if (hasSwiped.current && event.detail > 0) event.stopPropagation();
        }}
      >
        <StepBand step={step} label={label} onOpen={onOpen} />
      </div>
    </li>
  );
}
