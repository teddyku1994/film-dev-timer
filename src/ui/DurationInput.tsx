import { useId, useState } from 'react';
import { formatTime, isStepSeconds, MAX_STEP_SECONDS, secondsFromDigits } from '../domain/profile';

interface Props {
  label: string;
  seconds: number;
  onChange: (seconds: number) => void;
}

/**
 * Digits fill in from the right, because phone number pads have no colon. The field empties on
 * focus, with the current time as its placeholder, because Safari ignores a select() on focus.
 */
export function DurationInput({ label, seconds, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const hintId = useId();
  const invalid = !!draft && !isStepSeconds(secondsFromDigits(draft));

  function type(text: string) {
    const digits = text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 5);
    setDraft(digits && `${digits.slice(0, -2) || '0'}:${digits.slice(-2).padStart(2, '0')}`);
    const typed = secondsFromDigits(digits);
    if (isStepSeconds(typed)) onChange(typed);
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
        onFocus={() => setDraft('')}
        onChange={(event) => type(event.target.value)}
        onBlur={() => setDraft(null)}
      />
      {invalid && (
        <p className="field-hint" id={hintId}>
          Use 0:01 to {formatTime(MAX_STEP_SECONDS)}
        </p>
      )}
    </div>
  );
}
