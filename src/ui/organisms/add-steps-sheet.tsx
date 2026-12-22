import { useState } from 'react';

import { CUSTOM_STEP, PRESETS } from '@/domain/presets';
import { formatTime, type Step } from '@/domain/profile';
import { CountBadge } from '@/ui/atoms/count-badge';
import { Note } from '@/ui/atoms/note';
import { ListRow } from '@/ui/molecules/list-row';
import { Sheet } from '@/ui/molecules/sheet';

interface Props {
  onAdd: (step: Omit<Step, 'id'>) => void;
  onAddCustom: (step: Omit<Step, 'id'>) => void;
  onClose: () => void;
}

/** Stays open after each tap, so a whole process goes in at once. */
export function AddStepsSheet({ onAdd, onAddCustom, onClose }: Props) {
  const [added, setAdded] = useState<string[]>([]);

  return (
    <Sheet title="Add steps" onClose={onClose}>
      <Note>Tap them in order. The times are only starting points.</Note>
      <ul className="divide-y">
        {PRESETS.map((preset) => (
          <li key={preset.name}>
            <ListRow
              label={preset.name}
              onClick={() => {
                setAdded([...added, preset.name]);
                onAdd(preset);
              }}
            >
              <span className="text-muted-foreground">{formatTime(preset.seconds)}</span>
              <CountBadge count={added.filter((name) => name === preset.name).length} />
            </ListRow>
          </li>
        ))}
        <li>
          <ListRow label="Custom step" onClick={() => onAddCustom(CUSTOM_STEP)}>
            <CountBadge count={0} />
          </ListRow>
        </li>
      </ul>
      <p className="sr-only" role="status">
        {added.length > 0 && `Added ${added.at(-1)}. ${added.length} added.`}
      </p>
    </Sheet>
  );
}
