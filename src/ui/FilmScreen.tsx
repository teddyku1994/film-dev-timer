import { useEffect, useState } from 'react';
import { EXAMPLE_ID } from '../domain/presets';
import { filmLabel, formatTime, GAP_RANGE, newId, stepLabel, type Profile, type Step } from '../domain/profile';
import { totalSeconds } from '../domain/timeline';
import type { Session } from '../session';
import { AddStepsSheet } from './AddStepsSheet';
import { ConfirmSheet } from './ConfirmSheet';
import { DetailsSheet } from './DetailsSheet';
import { timesNote } from './FilmList';
import { Icon } from './Icon';
import { prefersLessMotion } from './motion';
import { SoundsSheet } from './SoundsSheet';
import { StepList } from './StepList';
import { StepSheet } from './StepSheet';
import { TimeField } from './TimeField';

type OpenSheet =
  | { kind: 'details'; isNew: boolean }
  | { kind: 'add' | 'sounds' | 'delete' }
  | { kind: 'step'; id: string; isNew: boolean };

interface Props {
  session: Session;
  profile: Profile;
  /** Some film's timer is going, and testing sounds would silence it. */
  isRunning: boolean;
  onChange: (profile: Profile) => void;
  onDelete: () => void;
  onStart: () => void;
  onBack: () => void;
}

/** One film in full: what to mix, what will happen, and Start. Tapping a part edits that part. */
export function FilmScreen({ session, profile, isRunning, onChange, onDelete, onStart, onBack }: Props) {
  const { steps } = profile;
  const isEmpty = steps.length === 0;
  const [sheet, setSheet] = useState<OpenSheet | null>(() =>
    isEmpty && !profile.name.trim() ? { kind: 'details', isNew: true } : null,
  );
  const [isReordering, setIsReordering] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const close = () => setSheet(null);

  useEffect(() => session.endSoundTest, [session]);
  useEffect(() => {
    document
      .getElementById(`step-${addedId}`)
      ?.scrollIntoView({ block: 'nearest', behavior: prefersLessMotion() ? 'auto' : 'smooth' });
  }, [addedId]);

  const setSteps = (next: Step[]) => onChange({ ...profile, steps: next });

  function add(step: Omit<Step, 'id'>) {
    const id = newId();
    setAddedId(id);
    setSteps([...steps, { id, ...step }]);
    return id;
  }

  const editing = sheet?.kind === 'step' ? steps.findIndex((step) => step.id === sheet.id) : -1;

  return (
    <main className="screen">
      <header className="top-bar">
        <button className="icon-button" aria-label="Back to films" onClick={onBack}>
          <Icon name="back" />
        </button>
        <button className="text-button" onClick={() => setSheet({ kind: 'details', isNew: false })}>
          Edit details
        </button>
      </header>
      <h1>{filmLabel(profile)}</h1>
      {!isEmpty && <p className="film-total">{formatTime(totalSeconds(profile))} in total with pouring</p>}
      {profile.notes?.trim() && <p className="film-notes">{profile.notes.trim()}</p>}

      {isEmpty ? (
        <p className="empty">Add the steps this film goes through, starting with the first one you time.</p>
      ) : (
        <>
          <StepList
            profile={profile}
            isReordering={isReordering}
            onOpen={(id) => setSheet({ kind: 'step', id, isNew: false })}
            onChange={setSteps}
          />
          <p className="note">
            {isReordering ? 'Drag the handles to move steps.' : 'Tap a step to set its time, chemistry or agitation. Swipe it left to delete it.'}
          </p>
        </>
      )}

      <div className="step-actions">
        {!isReordering && (
          <button className={isEmpty ? 'button button-main' : 'text-button'} onClick={() => setSheet({ kind: 'add' })}>
            <Icon name="plus" />
            Add steps
          </button>
        )}
        {steps.length > 1 && (
          <button className="text-button" onClick={() => setIsReordering(!isReordering)}>
            <Icon name={isReordering ? 'check' : 'order'} />
            {isReordering ? 'Done moving' : 'Reorder'}
          </button>
        )}
      </div>

      {steps.length > 1 && (
        <div className="time-row pour-row">
          <span aria-hidden="true">Time to pour between steps</span>
          <TimeField
            label="Time to pour between steps"
            seconds={profile.gapSeconds}
            range={GAP_RANGE}
            by={5}
            onChange={(gapSeconds) => onChange({ ...profile, gapSeconds })}
          />
        </div>
      )}
      {!isEmpty && <p className="note">{timesNote(profile.id === EXAMPLE_ID)}</p>}

      {!isEmpty && (
        <div className="dock dock-start">
          {!isRunning && (
            <button className="button sounds-button" onClick={() => setSheet({ kind: 'sounds' })}>
              <Icon name="sound" />
              Test sounds
            </button>
          )}
          <button className="button button-main" onClick={onStart}>
            Start
          </button>
        </div>
      )}

      {sheet?.kind === 'details' && (
        <DetailsSheet
          profile={profile}
          isNew={sheet.isNew}
          onChange={(change) => onChange({ ...profile, ...change })}
          onDelete={() => setSheet({ kind: 'delete' })}
          onClose={close}
        />
      )}
      {sheet?.kind === 'delete' && (
        <ConfirmSheet
          title="Delete this film?"
          body="Its steps, times and notes will be gone for good."
          confirm="Delete film"
          cancel="Keep film"
          onConfirm={onDelete}
          onCancel={close}
        />
      )}
      {sheet?.kind === 'add' && (
        <AddStepsSheet
          onAdd={add}
          onAddCustom={(step) => setSheet({ kind: 'step', id: add(step), isNew: true })}
          onClose={close}
        />
      )}
      {sheet?.kind === 'sounds' && <SoundsSheet onPlay={session.testSounds} onClose={close} />}
      {sheet?.kind === 'step' && editing >= 0 && (
        <StepSheet
          key={sheet.id}
          step={steps[editing]}
          label={stepLabel(profile, editing)}
          isNew={sheet.isNew}
          onChange={(change) =>
            setSteps(steps.map((step, index) => (index === editing ? { ...step, ...change } : step)))
          }
          onDelete={() => {
            close();
            setSteps(steps.toSpliced(editing, 1));
          }}
          onClose={close}
        />
      )}
    </main>
  );
}
