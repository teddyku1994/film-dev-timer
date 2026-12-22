import { useState, type CSSProperties, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import {
  EXAMPLE_ID,
  formatTime,
  newId,
  stepCount,
  stepLabel,
  totalSeconds,
  type Profile,
  type Step,
} from '../domain/profile';
import { ConfirmDialog } from './ConfirmDialog';
import { DurationInput } from './DurationInput';
import { timesNote } from './FilmList';
import { liquidOf } from './colours';

interface Props {
  profile: Profile;
  onChange: (profile: Profile) => void;
  onDelete: () => void;
  onBack: () => void;
}

export function FilmEditor({ profile, onChange, onDelete, onBack }: Props) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const [moved, setMoved] = useState('');
  const [confirming, setConfirming] = useState(false);
  const { steps } = profile;

  const setSteps = (next: Step[]) => onChange({ ...profile, steps: next });
  const editStep = (index: number, change: Partial<Step>) =>
    setSteps(steps.map((step, position) => (position === index ? { ...step, ...change } : step)));

  function addStep() {
    const step: Step = { id: newId(), name: '', seconds: 60, start: 'auto' };
    setAddedId(step.id);
    setSteps([...steps, step]);
  }

  function move(event: MouseEvent<HTMLButtonElement>, from: number, to: number) {
    if (to < 0 || to >= steps.length) return;
    const button = event.currentTarget;
    const next = steps.toSpliced(from, 1);
    next.splice(to, 0, steps[from]);
    flushSync(() => {
      setSteps(next);
      setMoved(`${stepLabel(profile, from)} is now step ${to + 1} of ${steps.length}`);
    });
    button.focus();
  }

  return (
    <main className="page">
      <button className="button button-quiet" onClick={onBack}>
        Films
      </button>
      <label className="stacked">
        Film name
        <input
          className="field"
          value={profile.name}
          maxLength={60}
          autoComplete="off"
          autoFocus={profile.name === '' && steps.length === 0}
          onChange={(event) => onChange({ ...profile, name: event.target.value })}
        />
      </label>

      {steps.length > 0 && (
        <div className="steps-head" aria-hidden="true">
          <span>Step</span>
          <span>Min:sec</span>
        </div>
      )}
      <ol className="steps">
        {steps.map((step, index) => {
          const label = stepLabel(profile, index);
          return (
            <li key={step.id} style={{ '--liquid': liquidOf(index) } as CSSProperties}>
              <div className="step-fields">
                <input
                  className="field"
                  aria-label={`Name of step ${index + 1}`}
                  placeholder={`Step ${index + 1}`}
                  value={step.name}
                  maxLength={40}
                  autoComplete="off"
                  autoFocus={step.id === addedId}
                  onChange={(event) => editStep(index, { name: event.target.value })}
                />
                <DurationInput
                  label={`Time for ${label}`}
                  seconds={step.seconds}
                  onChange={(seconds) => editStep(index, { seconds })}
                />
              </div>
              <div className="step-controls">
                {index === 0 ? (
                  <p>Starts when you tap Start</p>
                ) : (
                  <label className="switch">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={step.start === 'tap'}
                      onChange={(event) => editStep(index, { start: event.target.checked ? 'tap' : 'auto' })}
                    />
                    Wait for my tap
                  </label>
                )}
                <button
                  className="icon-button"
                  aria-label={`Move ${label} up`}
                  aria-disabled={index === 0}
                  onClick={(event) => move(event, index, index - 1)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 20V5M5 12l7-7 7 7" />
                  </svg>
                </button>
                <button
                  className="icon-button"
                  aria-label={`Move ${label} down`}
                  aria-disabled={index === steps.length - 1}
                  onClick={(event) => move(event, index, index + 1)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 4v15M5 12l7 7 7-7" />
                  </svg>
                </button>
                <button
                  className="icon-button"
                  aria-label={`Delete ${label}`}
                  onClick={() => setSteps(steps.toSpliced(index, 1))}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="visually-hidden" role="status">
        {moved}
      </p>

      <button className="button button-wide" onClick={addStep}>
        Add step
      </button>
      {steps.length > 0 && (
        <p className="note numerals">
          {stepCount(steps)}, {formatTime(totalSeconds(steps))} in total. {timesNote(profile.id === EXAMPLE_ID)}
        </p>
      )}
      <button className="button button-quiet button-delete" onClick={() => setConfirming(true)}>
        Delete film
      </button>

      {confirming && (
        <ConfirmDialog
          title="Delete this film?"
          body="Its steps and times will be gone for good."
          confirm="Delete film"
          cancel="Keep film"
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </main>
  );
}
