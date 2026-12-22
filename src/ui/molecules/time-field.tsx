import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';
import { Button } from '@/ui/atoms/button';
import { Icon } from '@/ui/atoms/icon';
import { DurationInput } from '@/ui/molecules/duration-input';

interface Props extends ComponentProps<typeof DurationInput> {
  /** Seconds per tap. The buttons land on multiples of it. */
  by: number;
}

/** A time to type, with buttons beside it for small changes. */
export function TimeField({ by, ...field }: Props) {
  const { label, seconds, range, size, onChange } = field;
  const stepper = size === 'lg' ? 'size-13' : undefined;
  const less = Math.max(range.min, (Math.ceil(seconds / by) - 1) * by);
  const more = Math.min(range.max, (Math.floor(seconds / by) + 1) * by);

  return (
    <div
      className={cn(
        'grid items-center gap-x-0.5 gap-y-1',
        size === 'lg'
          ? 'grid-cols-[52px_100px_52px] min-[375px]:gap-x-2'
          : 'grid-cols-[48px_72px_48px] min-[360px]:gap-x-2',
      )}
    >
      <Button
        variant="subtle"
        size="icon"
        className={stepper}
        aria-label={`Less, ${label}`}
        disabled={seconds <= range.min}
        onClick={() => onChange(less)}
      >
        <Icon name="minus" />
      </Button>
      <DurationInput {...field} />
      <Button
        variant="subtle"
        size="icon"
        className={stepper}
        aria-label={`More, ${label}`}
        disabled={seconds >= range.max}
        onClick={() => onChange(more)}
      >
        <Icon name="plus" />
      </Button>
    </div>
  );
}
