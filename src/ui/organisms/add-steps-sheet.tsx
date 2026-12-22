import { useState } from 'react';

import { CUSTOM_STEP, PRESETS } from '@/domain/presets';
import { formatTime, type Step } from '@/domain/profile';
import { Icon } from '@/ui/atoms/icon';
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
      <p className="note">Tap them in order. The times are only starting points.</p>
      <ul className="rows">
        {PRESETS.map((preset) => {
          const times = added.filter((name) => name === preset.name).length;
          return (
            <li key={preset.name}>
              <button
                className="row"
                onClick={() => {
                  setAdded([...added, preset.name]);
                  onAdd(preset);
                }}
              >
                <span>{preset.name}</span>
                <span className="row-value">{formatTime(preset.seconds)}</span>
                <span className={times > 0 ? 'badge badge-added' : 'badge'}>
                  {times > 1 ? times : <Icon name={times === 1 ? 'check' : 'plus'} />}
                </span>
              </button>
            </li>
          );
        })}
        <li>
          <button className="row" onClick={() => onAddCustom(CUSTOM_STEP)}>
            <span>Custom step</span>
            <span className="badge">
              <Icon name="plus" />
            </span>
          </button>
        </li>
      </ul>
      <p className="visually-hidden" role="status">
        {added.length > 0 && `Added ${added.at(-1)}. ${added.length} added.`}
      </p>
    </Sheet>
  );
}
