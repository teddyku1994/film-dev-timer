import { useId, useRef, useState } from 'react';
import { numberFrom, type Range } from '../domain/profile';

/** Keeps what is being typed, such as "37.", apart from the saved number. An invalid entry is put back on leaving. */
export function useNumberField(value: number | null, range: Range, onChange: (value: number | null) => void) {
  const [draft, setDraft] = useState<string | null>(null);
  const before = useRef(value);
  const hintId = useId();
  const invalid = !!draft?.trim() && numberFrom(draft, range) === undefined;

  return {
    hint: invalid && { id: hintId, text: `Use ${range.min} to ${range.max}, with at most one decimal` },
    input: {
      className: 'field',
      inputMode: 'decimal' as const,
      autoComplete: 'off',
      enterKeyHint: 'done' as const,
      maxLength: 5,
      'aria-invalid': invalid,
      'aria-describedby': invalid ? hintId : undefined,
      value: draft ?? value ?? '',
      onFocus: () => {
        before.current = value;
      },
      onChange: ({ target }: { target: { value: string } }) => {
        setDraft(target.value);
        const typed = numberFrom(target.value, range);
        if (typed !== undefined || !target.value.trim()) onChange(typed ?? null);
      },
      onBlur: () => {
        if (invalid) onChange(before.current);
        setDraft(null);
      },
    },
  };
}
