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
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useRef, useState } from 'react';
import { stepLabel, type Profile, type Step } from '../domain/profile';
import { prefersLessMotion } from './motion';
import { LiftedStep, StepRow } from './StepRow';

const upAndDownOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const INSTRUCTIONS =
  'To move this step, press space. Then use the up and down arrow keys, and press space again to drop it. Press escape to put it back.';

interface Props {
  profile: Profile;
  addedId: string | null;
  onChange: (steps: Step[]) => void;
}

export function StepList({ profile, addedId, onChange }: Props) {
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
        <ol className="steps">
          {steps.map((step, index) => (
            <StepRow
              key={step.id}
              step={step}
              index={index}
              label={stepLabel(profile, index)}
              focusName={step.id === addedId && step.name === ''}
              onChange={(change) =>
                onChange(steps.map((other) => (other.id === step.id ? { ...step, ...change } : other)))
              }
              onDelete={() => onChange(steps.toSpliced(index, 1))}
            />
          ))}
        </ol>
      </SortableContext>
      <DragOverlay dropAnimation={prefersLessMotion() ? null : undefined}>
        {lifted >= 0 && <LiftedStep step={steps[lifted]} index={lifted} label={stepLabel(profile, lifted)} />}
      </DragOverlay>
    </DndContext>
  );
}
