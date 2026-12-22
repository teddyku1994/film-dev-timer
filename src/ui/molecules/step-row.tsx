import { useSortable } from '@dnd-kit/sortable';

import { agitationBrief } from '@/domain/agitation';
import { chemistryLine, formatTime, type Step } from '@/domain/profile';
import { prefersLessMotion } from '@/lib/motion';
import { Icon } from '@/ui/atoms/icon';

interface Props {
  step: Step;
  label: string;
}

export function StepBand({ step, label, onOpen }: Props & { onOpen: () => void }) {
  const chemistry = chemistryLine(step);
  return (
    <button className="step" onClick={onOpen}>
      <span className="step-text">
        <span className="step-name">{label}</span>
        {chemistry && <span className="step-chemistry">{chemistry}</span>}
        {step.agitation && <span className="step-agitation">{agitationBrief(step, step.agitation)}</span>}
      </span>
      <span className="step-time">{formatTime(step.seconds)}</span>
    </button>
  );
}

const MovableContent = ({ step, label }: Props) => (
  <>
    <span className="step-text">
      <span className="step-name">{label}</span>
    </span>
    <span className="step-time">{formatTime(step.seconds)}</span>
  </>
);

export function MovableStep({ step, label }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
    transition: prefersLessMotion() ? null : undefined,
  });

  return (
    <li
      ref={setNodeRef}
      className={isDragging ? 'step step-landing' : 'step'}
      style={{
        transform: transform ? `translateY(${transform.y}px)` : undefined,
        transition,
      }}
    >
      <MovableContent step={step} label={label} />
      <button
        ref={setActivatorNodeRef}
        className="step-handle"
        {...attributes}
        {...listeners}
        aria-label={`Move ${label}`}
      >
        <Icon name="grip" />
      </button>
    </li>
  );
}

/** What travels under the finger, while the row itself marks where the step will land. */
export const LiftedStep = ({ step, label }: Props) => (
  <div className="step step-lifted" aria-hidden="true">
    <MovableContent step={step} label={label} />
    <span className="step-handle">
      <Icon name="grip" />
    </span>
  </div>
);
