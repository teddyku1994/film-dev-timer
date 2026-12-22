import { CUSTOM_STEP, PRESETS } from '../domain/presets';
import { formatTime, type Step } from '../domain/profile';

interface Props {
  /** A film without steps shows every preset. Later they share a shelf at the bottom of the screen. */
  isEmpty: boolean;
  onAdd: (step: Omit<Step, 'id'>) => void;
}

export function PresetShelf({ isEmpty, onAdd }: Props) {
  return (
    <section className={isEmpty ? 'presets presets-all' : 'presets presets-shelf'} aria-labelledby="presets-title">
      <h2 id="presets-title">Add a step</h2>
      {isEmpty && (
        <p className="note">
          These times are only starting points. Check each one against your chemistry's own instructions.
        </p>
      )}
      <div className="preset-buttons">
        {PRESETS.map((preset) => (
          <button className="button preset" key={preset.name} onClick={() => onAdd(preset)}>
            {preset.name} <span className="numerals">{formatTime(preset.seconds)}</span>
          </button>
        ))}
        <button className="button preset" onClick={() => onAdd(CUSTOM_STEP)}>
          Custom step
        </button>
      </div>
    </section>
  );
}
