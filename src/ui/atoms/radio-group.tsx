import { Radio, RadioGroup as RadioGroupPrimitive } from '@ui-sdk/react/radio';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export const RadioGroup = ({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive>) => (
  <RadioGroupPrimitive className={cn('flex flex-wrap gap-2', className)} {...props} />
);

/** A radio that looks like a button and fills when it is chosen. */
export const RadioChip = ({ className, ...props }: ComponentProps<typeof Radio>) => (
  <Radio
    className={cn(
      'grid min-h-12 place-items-center rounded-button bg-secondary px-4.5 font-label text-secondary-foreground data-checked:bg-foreground data-checked:text-background',
      className,
    )}
    {...props}
  />
);
