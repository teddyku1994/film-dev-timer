import { useEffect, useState } from 'react';

import { EXAMPLE_ID } from '@/domain/presets';
import { filmLabel, formatTime, newId, stepLabel, type Profile, type Step, timesNote } from '@/domain/profile';
import { developedAt, stopsLabel, stopsOf } from '@/domain/pushPull';
import { pourOutOf, totalSeconds } from '@/domain/timeline';
import { prefersLessMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { Session } from '@/session';
import { Button } from '@/ui/atoms/button';
import { EmptyMessage } from '@/ui/atoms/empty-message';
import { Icon } from '@/ui/atoms/icon';
import { Note } from '@/ui/atoms/note';
import { StopPicker } from '@/ui/molecules/stop-picker';
import { AddStepsSheet } from '@/ui/organisms/add-steps-sheet';
import { ConfirmSheet } from '@/ui/organisms/confirm-sheet';
import { DetailsSheet } from '@/ui/organisms/details-sheet';
import { PourSettings } from '@/ui/organisms/pour-settings';
import { PushPullSheet } from '@/ui/organisms/push-pull-sheet';
import { SoundsSheet } from '@/ui/organisms/sounds-sheet';
import { StepList } from '@/ui/organisms/step-list';
import { StepSheet } from '@/ui/organisms/step-sheet';
import { Dock, Screen, ScreenTitle, TopBar } from '@/ui/templates/screen';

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
    <Screen>
      <TopBar>
        <Button variant="ghost" size="icon" aria-label="Back to films" onClick={onBack}>
          <Icon name="back" />
        </Button>
        <div className="flex gap-2">
          {!isEmpty && (
            <Button variant="ghost" size="compact" onClick={() => setSheet({ kind: 'pushPull' })}>
              Push / pull
            </Button>
          )}
          <Button variant="ghost" size="compact" onClick={() => setSheet({ kind: 'details', isNew: false })}>
            Edit details
          </Button>
        </div>
      </TopBar>
      <ScreenTitle>{filmLabel(profile)}</ScreenTitle>
      {!isEmpty && (
        <p className="px-1 pt-1.5">
          {formatTime(totalSeconds(film))} in total{profile.gapSeconds > 0 && ' with pouring'}
        </p>
      )}
      {profile.notes?.trim() && (
        <p className="max-w-[60ch] px-1 pt-2.5 wrap-anywhere whitespace-pre-line text-muted-foreground">
          {profile.notes.trim()}
        </p>
      )}

      {choices.length > 1 && <StopPicker choices={choices} stops={stops} onChange={setChosenStops} />}

      {isEmpty ? (
        <EmptyMessage>Add the steps this film goes through, starting with the first one you time.</EmptyMessage>
      ) : (
        <>
          <StepList
            profile={film}
            isReordering={isReordering}
            onOpen={(id) => setSheet({ kind: 'step', id, isNew: false })}
            onChange={(next) => setSteps(next.map(({ id }) => steps.find((step) => step.id === id)!))}
          />
          {isReordering && <Note className="mt-2">Drag the handles to move steps.</Note>}
        </>
      )}

      <div className={cn('flex justify-between gap-2.5', !isEmpty && '-mx-2')}>
        {!isReordering && (
          <Button
            variant={isEmpty ? 'primary' : 'ghost'}
            size={isEmpty ? 'lg' : 'compact'}
            onClick={() => setSheet({ kind: 'add' })}
          >
            <Icon name="plus" />
            Add steps
          </Button>
        )}
        {steps.length > 1 && (
          <Button variant="ghost" size="compact" onClick={() => setIsReordering(!isReordering)}>
            <Icon name={isReordering ? 'check' : 'order'} />
            {isReordering ? 'Done moving' : 'Reorder'}
          </Button>
        )}
      </div>

      {steps.length > 1 && (
        <PourSettings profile={profile} onChange={(change) => onChange({ ...profile, ...change })} />
      )}
      {!isEmpty && <Note>{timesNote(profile.id === EXAMPLE_ID)}</Note>}

      {!isEmpty && (
        <Dock className="flex-row">
          {!isRunning && (
            <Button
              variant="plain"
              className="min-h-16 basis-33 justify-start pr-3 pl-1 text-start"
              onClick={() => setSheet({ kind: 'sounds' })}
            >
              <Icon name="sound" />
              Test sounds
            </Button>
          )}
          <Button variant="primary" size="lg" className="flex-1" onClick={() => onStart(film)}>
            {stops === 0 ? 'Start' : `Start ${stopsLabel(stops).toLowerCase()}`}
          </Button>
        </Dock>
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
          isDestructive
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
    </Screen>
  );
}
