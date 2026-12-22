import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react';

import type { Step } from '@/domain/profile';
import { prefersLessMotion } from '@/lib/motion';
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
  const [dragged, setDragged] = useState<number | null>(null);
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
    if (dragged === null) {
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
    setDragged(offsetAt(event));
  }

  function release(event: PointerEvent) {
    if (!event.isPrimary) return;
    if (start.current && dragged !== null && event.type === 'pointerup') {
      const offset = offsetAt(event);
      if (isPastMiddle(offset)) setIsRemoving(true);
      else onReveal(-offset > DELETE_PX / 2);
    }
    start.current = null;
    setDragged(null);
  }

  const offset = dragged ?? resting;
  const willDelete = !isRemoving && dragged !== null && isPastMiddle(dragged);

  return (
    <li
      ref={row}
      id={`step-${step.id}`}
      className={`swipe ${dragged === null ? '' : 'swipe-dragging'} ${offset < 0 || isRemoving ? 'swipe-uncovered' : ''}`}
      inert={isRemoving}
    >
      <button className="step-delete" aria-label={`Delete ${label}`} onClick={() => setIsRemoving(true)}>
        {/* The word joins the step's edge once letting go would delete. */}
        <span style={{ width: DELETE_PX, translate: willDelete ? `${offset + DELETE_PX}px` : undefined }}>Delete</span>
      </button>
      <div
        className="swipe-cover"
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
