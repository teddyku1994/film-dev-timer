import { useId, useRef, useState } from 'react';
import { formatTime, isWithin, secondsFromDigits, type SecondsRange } from '../domain/profile';

interface Props {
  label: string;
  seconds: number;
  range: SecondsRange;
  onChange: (seconds: number) => void;
}

/**
 * Digits fill in from the right, because phone number pads have no colon. The field empties on
 * focus, with the current time as its placeholder, because Safari ignores a select() on focus.
 */
export function DurationInput({ label, seconds, range, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const before = useRef(seconds);
  const hintId = useId();
  const invalid = !!draft && !isWithin(range, secondsFromDigits(draft));

  function type(text: string) {
    const digits = text.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 5);
    setDraft(digits && `${digits.slice(0, -2) || '0'}:${digits.slice(-2).padStart(2, '0')}`);
    const typed = secondsFromDigits(digits);
    if (digits && isWithin(range, typed)) onChange(typed);
  }

  return (
    <div className="duration">
      <input
        className="field numerals"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        aria-invalid={invalid}
        aria-describedby={invalid ? hintId : undefined}
        value={draft ?? formatTime(seconds)}
        placeholder={formatTime(seconds)}
        onFocus={() => {
          before.current = seconds;
          setDraft('');
        }}
        onChange={(event) => type(event.target.value)}
        onBlur={() => {
          if (invalid) onChange(before.current);
          setDraft(null);
        }}
      />
      {invalid && (
        <p className="field-hint" id={hintId}>
          Use {formatTime(range.min)} to {formatTime(range.max)}
        </p>
      )}
    </div>
  );
}
