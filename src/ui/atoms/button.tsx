import { Button as ButtonPrimitive } from '@ui-sdk/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** Buttons give way under the finger, as there is no hover on a phone. */
const buttonVariants = cva('font-label', {
  variants: {
    variant: {
      primary: 'bg-primary text-primary-foreground',
      inverse: 'bg-foreground text-background',
      secondary: 'bg-secondary text-secondary-foreground',
      destructive: 'bg-destructive text-destructive-foreground',
      plain: '',
      ghost: 'active:bg-foreground/12',
      subtle: 'text-muted-foreground active:bg-secondary disabled:cursor-default disabled:opacity-40',
    },
    size: {
      default:
        'flex min-h-14 w-full items-center justify-center gap-2 rounded-button px-4.5 py-2 leading-[1.15] text-balance',
      lg: 'flex min-h-16 w-full items-center justify-center gap-2 rounded-button px-4.5 py-2 text-action leading-[1.15] font-heading text-balance',
      compact: 'flex min-h-12 min-w-12 items-center gap-2 rounded-button px-3',
      icon: 'grid size-12 flex-none place-items-center rounded-button',
    },
  },
  compoundVariants: [
    {
      variant: ['primary', 'inverse', 'secondary', 'destructive', 'plain', 'subtle'],
      class: 'transition-[scale] duration-180 ease-slide active:scale-97',
    },
  ],
  defaultVariants: { variant: 'secondary', size: 'default' },
});

type Props = ComponentProps<typeof ButtonPrimitive> & VariantProps<typeof buttonVariants>;

export const Button = ({ className, variant, size, ...props }: Props) => (
  <ButtonPrimitive className={cn(buttonVariants({ variant, size }), className)} {...props} />
);
