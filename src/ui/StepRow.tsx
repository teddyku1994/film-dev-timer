import { useSortable } from '@dnd-kit/sortable';
import type { CSSProperties } from 'react';
import { formatTime, STEP_RANGE, type Step } from '../domain/profile';
import { AgitationFields } from './AgitationFields';
import { liquidOf } from './colours';
import { DurationInput } from './DurationInput';
import { prefersLessMotion } from './motion';

const Grip = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 8h14M5 12h14M5 16h14" />
  </svg>
);

interface Props {
  step: Step;
  index: number;
  label: string;
  focusName: boolean;
  onChange: (change: Partial<Step>) => void;
  onDelete: () => void;
}

export function StepRow({ step, index, label, focusName, onChange, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: step.id, transition: prefersLessMotion() ? null : undefined });

  return (
    <li
      ref={setNodeRef}
      id={`step-${step.id}`}
      className={isDragging ? 'step step-landing' : 'step'}
      style={
        {
          '--liquid': liquidOf(index),
          transform: transform ? `translateY(${transform.y}px)` : undefined,
          transition,
        } as CSSProperties
      }
    >
      <button
        ref={setActivatorNodeRef}
        className="step-handle"
        {...attributes}
        {...listeners}
        aria-label={`Move ${label}`}
      >
        <Grip />
      </button>
      <div className="step-fields">
        <input
          className="field"
          aria-label={`Name of step ${index + 1}`}
          placeholder={`Step ${index + 1}`}
          value={step.name}
          maxLength={40}
          autoComplete="off"
          autoFocus={focusName}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <DurationInput
          label={`Time for ${label}`}
          seconds={step.seconds}
          range={STEP_RANGE}
          onChange={(seconds) => onChange({ seconds })}
        />
        <AgitationFields step={step} label={label} onChange={(agitation) => onChange({ agitation })}>
          <button className="icon-button" aria-label={`Delete ${label}`} onClick={onDelete}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </AgitationFields>
      </div>
    </li>
  );
}

/** What travels under the finger, while the row itself marks where the step will land. */
export const LiftedStep = ({ step, index, label }: Pick<Props, 'step' | 'index' | 'label'>) => (
  <div className="step step-lifted" aria-hidden="true" style={{ '--liquid': liquidOf(index) } as CSSProperties}>
    <span className="step-handle">
      <Grip />
    </span>
    <span className="lifted-name">{label}</span>
    <span className="numerals">{formatTime(step.seconds)}</span>
  </div>
);
