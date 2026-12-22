import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type Modifier,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useEffect, useRef, useState, type ComponentProps } from 'react';

import { stepLabel, type Profile, type Step } from '@/domain/profile';
import { prefersLessMotion } from '@/lib/motion';
import { LiftedStep, MovableStep } from '@/ui/molecules/step-row';
import { SwipeStep } from '@/ui/organisms/swipe-step';

const upAndDownOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const INSTRUCTIONS =
  'To move this step, press space. Then use the up and down arrow keys, and press space again to drop it. Press escape to put it back.';

interface Props {
  profile: Profile;
  isReordering: boolean;
  onOpen: (id: string) => void;
  onChange: (steps: Step[]) => void;
}

const Steps = (props: ComponentProps<'ol'>) => <ol className="-mx-gutter mt-5.5 mb-1.5 border-t" {...props} />;

/** A tap opens a step and a swipe deletes it, unless the steps are being moved. */
export const StepList = ({ profile, isReordering, onOpen, onChange }: Props) =>
  isReordering ? (
    <MovableSteps profile={profile} onChange={onChange} />
  ) : (
    <SwipeableSteps profile={profile} onOpen={onOpen} onChange={onChange} />
  );

function SwipeableSteps({ profile, onOpen, onChange }: Omit<Props, 'isReordering'>) {
  const { steps } = profile;
  const list = useRef<HTMLOListElement>(null);
  const [revealedId, setRevealedId] = useState<string | null>(null);

  useEffect(() => {
    if (revealedId === null) return;
    const coverUp = (event: PointerEvent) => {
      if (!list.current?.contains(event.target as Node)) setRevealedId(null);
    };
    document.addEventListener('pointerdown', coverUp);
    return () => document.removeEventListener('pointerdown', coverUp);
  }, [revealedId]);

  return (
    <Steps ref={list}>
      {steps.map((step, index) => (
        <SwipeStep
          key={step.id}
          step={step}
          label={stepLabel(profile, index)}
          isRevealed={revealedId === step.id}
          onReveal={(isRevealed) => setRevealedId(isRevealed ? step.id : null)}
          // While a Delete button is showing, a tap on any step only puts it away.
          onOpen={() => (revealedId === null ? onOpen(step.id) : setRevealedId(null))}
          onDelete={() => {
            setRevealedId(null);
            onChange(steps.filter(({ id }) => id !== step.id));
          }}
        />
      ))}
    </Steps>
  );
}

function MovableSteps({ profile, onChange }: Pick<Props, 'profile' | 'onChange'>) {
  const { steps } = profile;
  const [liftedId, setLiftedId] = useState<string | null>(null);
  const hasMoved = useRef(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      scrollBehavior: prefersLessMotion() ? 'auto' : 'smooth',
    }),
  );

  const indexOf = (id: unknown) => steps.findIndex((step) => step.id === id);
  const labelOf = (id: unknown) => stepLabel(profile, indexOf(id));
  const place = (id: unknown) => `${indexOf(id) + 1} of ${steps.length}`;
  const announcements: Announcements = {
    onDragStart({ active }) {
      hasMoved.current = false;
      return `Picked up ${labelOf(active.id)}, step ${place(active.id)}.`;
    },
    onDragOver({ active, over }) {
      // dnd-kit first reports the step as being over itself, which would cut off "Picked up".
      hasMoved.current ||= over?.id !== active.id;
      return over && hasMoved.current ? `${labelOf(active.id)} would be step ${place(over.id)}.` : undefined;
    },
    onDragEnd: ({ active, over }) => `${labelOf(active.id)} is now step ${place((over ?? active).id)}.`,
    onDragCancel: ({ active }) => `${labelOf(active.id)} is back at step ${place(active.id)}.`,
  };
  const lifted = indexOf(liftedId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[upAndDownOnly]}
      accessibility={{ announcements, screenReaderInstructions: { draggable: INSTRUCTIONS } }}
      onDragStart={({ active }) => setLiftedId(String(active.id))}
      onDragCancel={() => setLiftedId(null)}
      onDragEnd={({ active, over }) => {
        setLiftedId(null);
        if (over && over.id !== active.id) onChange(arrayMove(steps, indexOf(active.id), indexOf(over.id)));
      }}
    >
      <SortableContext items={steps} strategy={verticalListSortingStrategy}>
        <Steps>
          {steps.map((step, index) => (
            <MovableStep key={step.id} step={step} label={stepLabel(profile, index)} />
          ))}
        </Steps>
      </SortableContext>
      <DragOverlay dropAnimation={prefersLessMotion() ? null : undefined}>
        {lifted >= 0 && <LiftedStep step={steps[lifted]} label={stepLabel(profile, lifted)} />}
      </DragOverlay>
    </DndContext>
  );
}
