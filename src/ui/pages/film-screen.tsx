import { useEffect, useState } from 'react';

import { EXAMPLE_ID } from '@/domain/presets';
import { filmLabel, formatTime, newId, stepLabel, type Profile, type Step } from '@/domain/profile';
import { developedAt, stopsLabel, stopsOf } from '@/domain/pushPull';
import { pourOutOf, totalSeconds } from '@/domain/timeline';
import { prefersLessMotion } from '@/lib/motion';
import type { Session } from '@/session';
import { Icon } from '@/ui/atoms/icon';
import { AddStepsSheet } from '@/ui/organisms/add-steps-sheet';
import { ConfirmSheet } from '@/ui/organisms/confirm-sheet';
import { DetailsSheet } from '@/ui/organisms/details-sheet';
import { PourSettings } from '@/ui/organisms/pour-settings';
import { PushPullSheet } from '@/ui/organisms/push-pull-sheet';
import { SoundsSheet } from '@/ui/organisms/sounds-sheet';
import { StepList } from '@/ui/organisms/step-list';
import { StepSheet } from '@/ui/organisms/step-sheet';
import { timesNote } from '@/ui/pages/film-list';

type OpenSheet =
  | { kind: 'details'; isNew: boolean }
  | { kind: 'pushPull' | 'add' | 'sounds' | 'delete' }
  | { kind: 'step'; id: string; isNew: boolean };

interface Props {
  session: Session;
  profile: Profile;
  /** Some film's timer is going, and testing sounds would silence it. */
  isRunning: boolean;
  onChange: (profile: Profile) => void;
  onDelete: () => void;
  /** Gets the film with the chosen push or pull in place. */
  onStart: (film: Profile) => void;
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
  const [chosenStops, setChosenStops] = useState(0);
  const choices = stopsOf(profile);
  // The time for a choice can be removed while it is chosen.
  const stops = choices.includes(chosenStops) ? chosenStops : 0;
  const film = developedAt(profile, stops);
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
        <div className="top-bar-actions">
          {!isEmpty && (
            <button className="text-button" onClick={() => setSheet({ kind: 'pushPull' })}>
              Push / pull
            </button>
          )}
          <button className="text-button" onClick={() => setSheet({ kind: 'details', isNew: false })}>
            Edit details
          </button>
        </div>
      </header>
      <h1>{filmLabel(profile)}</h1>
      {!isEmpty && (
        <p className="film-total">
          {formatTime(totalSeconds(film))} in total{profile.gapSeconds > 0 && ' with pouring'}
        </p>
      )}
      {profile.notes?.trim() && <p className="film-notes">{profile.notes.trim()}</p>}

      {choices.length > 1 && (
        <fieldset className="stops">
          <legend className="visually-hidden">Push or pull</legend>
          {choices.map((choice) => (
            <label key={choice}>
              <input type="radio" name="stops" checked={choice === stops} onChange={() => setChosenStops(choice)} />
              {stopsLabel(choice)}
            </label>
          ))}
        </fieldset>
      )}

      {isEmpty ? (
        <p className="empty">Add the steps this film goes through, starting with the first one you time.</p>
      ) : (
        <>
          <StepList
            profile={film}
            isReordering={isReordering}
            onOpen={(id) => setSheet({ kind: 'step', id, isNew: false })}
            onChange={(next) => setSteps(next.map(({ id }) => steps.find((step) => step.id === id)!))}
          />
          {isReordering && <p className="note reorder-note">Drag the handles to move steps.</p>}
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
        <PourSettings profile={profile} onChange={(change) => onChange({ ...profile, ...change })} />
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
          <button className="button button-main" onClick={() => onStart(film)}>
            {stops === 0 ? 'Start' : `Start ${stopsLabel(stops).toLowerCase()}`}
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
      {sheet?.kind === 'pushPull' && <PushPullSheet profile={profile} onChange={setSteps} onClose={close} />}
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
          pourOutSeconds={pourOutOf(profile, editing)}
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
