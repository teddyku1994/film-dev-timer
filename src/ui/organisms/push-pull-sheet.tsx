import { useState } from 'react';
import { flushSync } from 'react-dom';

import { STEP_RANGE, stepLabel, type Profile, type Step } from '@/domain/profile';
import {
  addStops,
  developingSteps,
  MAX_STOPS,
  removeStops,
  setStopsTime,
  stopsLabel,
  stopsOf,
} from '@/domain/pushPull';
import { prefersLessMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/atoms/button';
import { Note } from '@/ui/atoms/note';
import { SettingRow } from '@/ui/molecules/setting-row';
import { Sheet } from '@/ui/molecules/sheet';
import { TimeField } from '@/ui/molecules/time-field';

/** How many stops each row shows before "More". */
const USUAL_STOPS = 3;

const addId = (stops: number) => `add-stops-${stops}`;
const timesId = (stops: number) => `stops-${stops}`;

interface AddRowProps {
  name: 'Push' | 'Pull';
  added: number[];
  onAdd: (stops: number) => void;
}

function AddRow({ name, added, onAdd }: AddRowProps) {
  const direction = name === 'Push' ? 1 : -1;
  const [isExpanded, setIsExpanded] = useState(() => added.some((stops) => stops * direction > USUAL_STOPS));

  function expand() {
    flushSync(() => setIsExpanded(true));
    document.getElementById(addId((USUAL_STOPS + 1) * direction))?.focus();
  }

  return (
    <SettingRow className="grid-cols-[40px_minmax(0,1fr)] items-start py-2">
      <span className="leading-12" aria-hidden="true">
        {name}
      </span>
      <div className="grid grid-cols-[repeat(3,minmax(48px,64px))_minmax(56px,64px)] justify-end gap-2">
        {Array.from({ length: isExpanded ? MAX_STOPS : USUAL_STOPS }, (_, index) => {
          const stops = (index + 1) * direction;
          const isAdded = added.includes(stops);
          return (
            <Button
              key={stops}
              id={addId(stops)}
              className={cn('min-h-12 p-0', isAdded && 'cursor-default opacity-40 active:scale-none')}
              aria-label={`Add ${stopsLabel(stops).toLowerCase()}`}
              // Not disabled, so it can take the focus when its times are removed.
              aria-disabled={isAdded}
              onClick={() => !isAdded && onAdd(stops)}
            >
              {direction > 0 ? '+' : '−'}
              {index + 1}
            </Button>
          );
        })}
        {!isExpanded && (
          <Button className="min-h-12 p-0" aria-label={`More ${name.toLowerCase()} stops`} onClick={expand}>
            More
          </Button>
        )}
      </div>
    </SettingRow>
  );
}

function explain(canAdd: boolean, hasTimes: boolean) {
  if (!canAdd) return 'To add a push or pull, first name the step that develops the film "Developer".';
  if (hasTimes) return "A new time starts as a copy of the normal time. Set it from your chemistry's own instructions.";
  return 'Pick a push or pull to add. You then choose it on the film before you start.';
}

interface Props {
  profile: Profile;
  onChange: (steps: Step[]) => void;
  onClose: () => void;
}

/** The film's other developing times, for when it is pushed or pulled. Changes are saved as they are made. */
export function PushPullSheet({ profile, onChange, onClose }: Props) {
  const { steps } = profile;
  const canAdd = developingSteps(steps).length > 0;
  const added = stopsOf(profile).filter((stops) => stops !== 0);

  function add(stops: number) {
    // The new times have to be on the page before they can be scrolled to.
    flushSync(() => onChange(addStops(steps, stops)));
    document
      .getElementById(timesId(stops))
      ?.scrollIntoView({ block: 'nearest', behavior: prefersLessMotion() ? 'auto' : 'smooth' });
  }

  function remove(stops: number) {
    document.getElementById(addId(stops))?.focus();
    onChange(removeStops(steps, stops));
  }

  return (
    <Sheet title="Push and pull" onClose={onClose}>
      {canAdd && (
        <>
          <AddRow name="Push" added={added} onAdd={add} />
          <AddRow name="Pull" added={added} onAdd={add} />
        </>
      )}
      <Note className="px-0 pt-1.5">{explain(canAdd, added.length > 0)}</Note>
      {added.map((stops) => (
        <section
          className="mt-4 scroll-mb-[calc(20px+env(safe-area-inset-bottom))] border-t pt-2"
          id={timesId(stops)}
          key={stops}
        >
          <SettingRow>
            <h3 className="text-heading font-heading">{stopsLabel(stops)}</h3>
            <Button
              variant="destructive"
              size="compact"
              className="justify-center px-4.5"
              aria-label={`Remove ${stopsLabel(stops).toLowerCase()}`}
              onClick={() => remove(stops)}
            >
              Remove
            </Button>
          </SettingRow>
          {steps.map((step, index) => {
            const time = step.pushPull?.find((other) => other.stops === stops);
            return (
              time && (
                <SettingRow key={step.id}>
                  <span aria-hidden="true">{stepLabel(profile, index)}</span>
                  <TimeField
                    label={`${stepLabel(profile, index)}, ${stopsLabel(stops).toLowerCase()}`}
                    seconds={time.seconds}
                    range={STEP_RANGE}
                    by={15}
                    onChange={(seconds) => onChange(setStopsTime(steps, step.id, { stops, seconds }))}
                  />
                </SettingRow>
              )
            );
          })}
        </section>
      ))}
    </Sheet>
  );
}
