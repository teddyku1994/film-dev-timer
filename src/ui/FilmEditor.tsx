import { useEffect, useState } from 'react';
import { EXAMPLE_ID } from '../domain/presets';
import { formatTime, GAP_RANGE, newId, stepCount, stepLabel, type Profile, type Step } from '../domain/profile';
import { totalSeconds } from '../domain/timeline';
import { ConfirmDialog } from './ConfirmDialog';
import { DurationInput } from './DurationInput';
import { timesNote } from './FilmList';
import { prefersLessMotion } from './motion';
import { PresetShelf } from './PresetShelf';
import { StepList } from './StepList';

interface Props {
  profile: Profile;
  onChange: (profile: Profile) => void;
  onDelete: () => void;
  onBack: () => void;
}

export function FilmEditor({ profile, onChange, onDelete, onBack }: Props) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const { steps } = profile;
  const isEmpty = steps.length === 0;
  const added = steps.findIndex((step) => step.id === addedId);

  const setSteps = (next: Step[]) => onChange({ ...profile, steps: next });

  function add(step: Omit<Step, 'id'>) {
    const id = newId();
    setAddedId(id);
    setSteps([...steps, { id, ...step }]);
  }

  useEffect(() => {
    document
      .getElementById(`step-${addedId}`)
      ?.scrollIntoView({ block: 'nearest', behavior: prefersLessMotion() ? 'auto' : 'smooth' });
  }, [addedId]);

  return (
    <main className="page editor">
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
          onChange={(event) => onChange({ ...profile, name: event.target.value })}
        />
      </label>

      {!isEmpty && (
        <>
          <div className="gap-field">
            <span aria-hidden="true">Time to pour between steps</span>
            <DurationInput
              label="Time to pour between steps"
              seconds={profile.gapSeconds}
              range={GAP_RANGE}
              onChange={(gapSeconds) => onChange({ ...profile, gapSeconds })}
            />
          </div>
          <StepList profile={profile} addedId={addedId} onChange={setSteps} />
          <p className="note numerals">
            {stepCount(steps)}, {formatTime(totalSeconds(profile))} in total with pouring.{' '}
            {timesNote(profile.id === EXAMPLE_ID)}
          </p>
        </>
      )}
      <p className="visually-hidden" role="status">
        {added >= 0 && `${stepLabel(profile, added)} is step ${added + 1} of ${steps.length}`}
      </p>
      {isEmpty && <PresetShelf isEmpty onAdd={add} />}
      <button className="button button-quiet button-delete" onClick={() => setConfirming(true)}>
        Delete film
      </button>
      {!isEmpty && <PresetShelf isEmpty={false} onAdd={add} />}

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
