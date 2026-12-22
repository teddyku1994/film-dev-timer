import { Input as InputPrimitive } from '@ui-sdk/react/input';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export const inputVariants = cva(
  'w-full min-w-0 rounded-field p-0 text-field font-semibold text-foreground placeholder:font-medium placeholder:text-placeholder placeholder:opacity-100 focus:outline-none aria-invalid:outline-dashed',
  {
    variants: {
      variant: {
        /** Sits on a line, which brightens instead of the field. */
        line: 'h-12 bg-transparent',
        /** A short number in a box of its own. */
        filled:
          'h-12 bg-input text-center focus:outline-2 focus:outline-offset-0 focus:outline-primary focus:outline-solid aria-invalid:focus:outline-dashed',
      },
    },
    defaultVariants: { variant: 'line' },
  },
);

type Props = ComponentProps<typeof InputPrimitive> & VariantProps<typeof inputVariants>;

export const Input = ({ className, variant, ...props }: Props) => (
  <InputPrimitive
    className={cn(inputVariants({ variant }), className)}
    // "Done" on the phone's keyboard puts the keyboard away.
    onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
    {...props}
  />
);
