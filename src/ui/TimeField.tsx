import type { ComponentProps } from 'react';
import { DurationInput } from './DurationInput';
import { Icon } from './Icon';

interface Props extends ComponentProps<typeof DurationInput> {
  /** Seconds per tap. The buttons land on multiples of it. */
  by: number;
}

/** A time to type, with buttons beside it for small changes. */
export function TimeField({ by, ...field }: Props) {
  const { label, seconds, range, onChange } = field;
  const less = Math.max(range.min, (Math.ceil(seconds / by) - 1) * by);
  const more = Math.min(range.max, (Math.floor(seconds / by) + 1) * by);

  return (
    <div className="time-field">
      <button
        className="round-button"
        aria-label={`Less, ${label}`}
        disabled={seconds <= range.min}
        onClick={() => onChange(less)}
      >
        <Icon name="minus" />
      </button>
      <DurationInput {...field} />
      <button
        className="round-button"
        aria-label={`More, ${label}`}
        disabled={seconds >= range.max}
        onClick={() => onChange(more)}
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}
