import { useSortable } from '@dnd-kit/sortable';
import type { ReactNode } from 'react';

import { agitationBrief } from '@/domain/agitation';
import { chemistryLine, formatTime, type Step } from '@/domain/profile';
import { prefersLessMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/atoms/button';
import { Icon } from '@/ui/atoms/icon';

interface Props {
  step: Step;
  label: string;
}

const ROW = 'flex min-h-17 w-full items-center gap-3.5 border-b px-row-inset py-3.5';
/** A drag that starts here moves the step. Anywhere else on the row it scrolls the page. */
const HANDLE = '-mr-2.5 grid size-13 cursor-grab touch-none place-items-center text-muted-foreground';

/** The children go under the name. */
const StepContent = ({ step, label, children }: Props & { children?: ReactNode }) => (
  <>
    <span className="grid min-w-0 flex-1 gap-0.5">
      <span className="text-action leading-[1.15] font-heading wrap-anywhere">{label}</span>
      {children}
    </span>
    <span className="text-step-time font-title tracking-[-0.02em]">{formatTime(step.seconds)}</span>
  </>
);

export function StepBand({ step, label, onOpen }: Props & { onOpen: () => void }) {
  const chemistry = chemistryLine(step);
  return (
    <Button
      variant="ghost"
      size={null}
      className={cn(ROW, 'touch-pan-y text-start font-medium focus-visible:-outline-offset-3 active:bg-card')}
      onClick={onOpen}
    >
      <StepContent step={step} label={label}>
        {chemistry && <span className="leading-[1.3] wrap-anywhere">{chemistry}</span>}
        {step.agitation && (
          <span className="text-note leading-[1.3] text-muted-foreground">{agitationBrief(step, step.agitation)}</span>
        )}
      </StepContent>
    </Button>
  );
}

export function MovableStep({ step, label }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
    transition: prefersLessMotion() ? null : undefined,
  });

  return (
    <li
      ref={setNodeRef}
      className={cn(ROW, isDragging && '*:opacity-0')}
      style={{
        transform: transform ? `translateY(${transform.y}px)` : undefined,
        transition,
      }}
    >
      <StepContent step={step} label={label} />
      <Button
        ref={setActivatorNodeRef}
        variant="ghost"
        size={null}
        className={cn(HANDLE, 'active:bg-transparent')}
        {...attributes}
        {...listeners}
        aria-label={`Move ${label}`}
      >
        <Icon name="grip" />
      </Button>
    </li>
  );
}

/** What travels under the finger, while the row itself marks where the step will land. */
export const LiftedStep = ({ step, label }: Props) => (
  <div className={cn(ROW, 'rounded-lifted border-transparent bg-secondary shadow-lifted')} aria-hidden="true">
    <StepContent step={step} label={label} />
    <span className={HANDLE}>
      <Icon name="grip" />
    </span>
  </div>
);
